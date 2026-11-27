import { ChatOpenAI } from "@langchain/openai";

import {
  SystemMessage,
  HumanMessage,
  AIMessage
} from "@langchain/core/messages";

import { ProviderError } from "./providerRetry.js";

export function convertMessages(messages) {
  if (!Array.isArray(messages) || messages.length === 0) {
    throw new TypeError("Messages must be a nonempty array");
  }

  return messages.map(message => {
    if (typeof message?.content !== "string") {
      throw new TypeError("Message content must be text");
    }

    switch (message.role) {
      case "system":
        return new SystemMessage(message.content);

      case "user":
        return new HumanMessage(message.content);

      case "assistant":
        return new AIMessage(message.content);

      default:
        throw new TypeError("Unsupported message role");
    }
  });
}

export function extractResponseText(response) {
  if (typeof response?.content === "string" &&
      response.content.trim()) {
    return response.content;
  }

  if (Array.isArray(response?.content)) {
    const text = response.content
      .filter(block =>
        block?.type === "text" &&
        typeof block.text === "string"
      )
      .map(block => block.text)
      .join("");

    if (text.trim()) return text;
  }

  throw new ProviderError(
    "Provider returned empty content",
    { code: "PROVIDER_INVALID_RESPONSE" }
  );
}

export function createLangChainAdapter({
  apiKey = process.env.OPENAI_API_KEY,
  model = process.env.AURAGEN_MODEL || "gpt-4o-mini",
  timeoutMs = 30000,
  maxRetries = 2,
  temperature = 0.2,
  modelFactory = options => new ChatOpenAI(options)
} = {}) {
  if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
    throw new RangeError("Invalid provider timeout");
  }

  if (!Number.isInteger(maxRetries) ||
      maxRetries < 0 ||
      maxRetries > 3) {
    throw new RangeError("Invalid provider retry limit");
  }

  if (typeof model !== "string" || !model.trim()) {
    throw new TypeError("Model name is required");
  }

  let client = null;

  return async function generate(messages) {
    const converted = convertMessages(messages);

    if (!apiKey) {
      throw new ProviderError(
        "OpenAI API key is not configured",
        { code: "PROVIDER_NOT_CONFIGURED" }
      );
    }

    const controller = new AbortController();
    let timer;

    try {
      if (!client) {
        client = modelFactory({
          apiKey,
          model,
          temperature,
          timeout: timeoutMs,
          maxRetries,
          maxTokens: 4096
        }).bind({
          response_format: {
            type: "json_object"
          }
        });
      }

      const deadline = new Promise((_, reject) => {
        timer = setTimeout(() => {
          reject(new ProviderError(
            "LangChain generation timed out",
            { code: "PROVIDER_TIMEOUT" }
          ));

          controller.abort();
        }, timeoutMs);
      });

      const response = await Promise.race([
        Promise.resolve().then(() =>
          client.invoke(converted, {
            signal: controller.signal
          })
        ),
        deadline
      ]);

      return extractResponseText(response);

    } catch (error) {
      if (error instanceof ProviderError) {
        throw error;
      }

      if (
        controller.signal.aborted ||
        error?.name === "TimeoutError" ||
        error?.name === "APIConnectionTimeoutError"
      ) {
        throw new ProviderError(
          "LangChain generation timed out",
          { code: "PROVIDER_TIMEOUT" }
        );
      }

      const status = Number.isInteger(error?.status)
        ? error.status
        : null;

      throw new ProviderError(
        "LangChain generation failed",
        {
          status,
          code: status
            ? "PROVIDER_HTTP_ERROR"
            : "PROVIDER_NETWORK_ERROR"
        }
      );
    } finally {
      clearTimeout(timer);
    }
  };
}
