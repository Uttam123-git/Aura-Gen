import test from "node:test";
import assert from "node:assert/strict";

import {
  convertMessages,
  extractResponseText,
  createLangChainAdapter
} from "../src/server/langchainAdapter.js";

import {
  createLLMAdapter
} from "../src/server/index.js";

const messages = [
  { role: "system", content: "Return JSON" },
  { role: "user", content: "Generate a financial wizard" }
];

function setup(options = {}) {
  const calls = {
    options: null,
    binding: null,
    messages: null,
    invocations: 0
  };

  const generate = createLangChainAdapter({
    apiKey: "test-key",
    modelFactory(config) {
      calls.options = config;

      return {
        bind(binding) {
          calls.binding = binding;

          return {
            async invoke(input) {
              calls.messages = input;
              calls.invocations++;

              return {
                content: '{"componentName":"Wizard"}'
              };
            }
          };
        }
      };
    },
    ...options
  });

  return { generate, calls };
}

test("system and user messages are converted", () => {
  const converted = convertMessages(messages);

  assert.equal(converted.length, 2);
  assert.equal(converted[0].content, "Return JSON");
  assert.equal(converted[1].content, messages[1].content);
});

test("assistant messages are supported", () => {
  const converted = convertMessages([
    { role: "assistant", content: "Previous response" }
  ]);

  assert.equal(converted[0].content, "Previous response");
});

test("unsupported message roles are rejected", () => {
  assert.throws(() => convertMessages([
    { role: "unknown", content: "Invalid" }
  ]), TypeError);
});

test("empty message arrays are rejected", () => {
  assert.throws(() => convertMessages([]), TypeError);
});

test("non-text message content is rejected", () => {
  assert.throws(() => convertMessages([
    { role: "user", content: 42 }
  ]), TypeError);
});

test("plain response content is extracted", () => {
  assert.equal(
    extractResponseText({ content: "response" }),
    "response"
  );
});

test("structured text blocks are extracted", () => {
  assert.equal(extractResponseText({
    content: [
      { type: "text", text: "Hello " },
      { type: "text", text: "AuraGen" }
    ]
  }), "Hello AuraGen");
});

test("empty responses are rejected", () => {
  assert.throws(
    () => extractResponseText({ content: "" }),
    { code: "PROVIDER_INVALID_RESPONSE" }
  );
});

test("adapter returns provider response text", async () => {
  const { generate } = setup();

  assert.equal(
    await generate(messages),
    '{"componentName":"Wizard"}'
  );
});

test("JSON response mode is configured", async () => {
  const { generate, calls } = setup();

  await generate(messages);

  assert.deepEqual(calls.binding, {
    response_format: {
      type: "json_object"
    }
  });
});

test("custom model selection is preserved", async () => {
  const { generate, calls } = setup({
    model: "gpt-4o"
  });

  await generate(messages);

  assert.equal(calls.options.model, "gpt-4o");
});

test("provider retry configuration is preserved", async () => {
  const { generate, calls } = setup({
    maxRetries: 1
  });

  await generate(messages);

  assert.equal(calls.options.maxRetries, 1);
});

test("provider client is initialized lazily", () => {
  const { calls } = setup();

  assert.equal(calls.options, null);
});

test("provider client supports repeated invocations", async () => {
  const { generate, calls } = setup();

  await generate(messages);
  await generate(messages);

  assert.equal(calls.invocations, 2);
});

test("missing API key produces controlled error", async () => {
  const { generate } = setup({
    apiKey: ""
  });

  await assert.rejects(
    generate(messages),
    { code: "PROVIDER_NOT_CONFIGURED" }
  );
});

test("invalid timeout configuration is rejected", () => {
  assert.throws(
    () => createLangChainAdapter({ timeoutMs: 0 }),
    RangeError
  );
});

test("invalid retry configuration is rejected", () => {
  assert.throws(
    () => createLangChainAdapter({ maxRetries: 10 }),
    RangeError
  );
});

test("provider timeout is bounded", async () => {
  const { generate } = setup({
    timeoutMs: 20,
    modelFactory() {
      return {
        bind() {
          return {
            invoke() {
              return new Promise(() => {});
            }
          };
        }
      };
    }
  });

  await assert.rejects(
    generate(messages),
    { code: "PROVIDER_TIMEOUT" }
  );
});

test("provider HTTP errors are normalized", async () => {
  const { generate } = setup({
    modelFactory() {
      return {
        bind() {
          return {
            async invoke() {
              const error = new Error("Rate limited");
              error.status = 429;
              throw error;
            }
          };
        }
      };
    }
  });

  await assert.rejects(
    generate(messages),
    {
      code: "PROVIDER_HTTP_ERROR",
      status: 429
    }
  );
});

test("mock mode remains available without API key", async () => {
  const generate = createLLMAdapter({
    mock: true,
    apiKey: ""
  });

  const output = JSON.parse(
    await generate(messages)
  );

  assert.equal(output.componentName, "GeneratedUI");
  assert.ok(output.code);
});

test("unsupported provider selection is rejected", () => {
  assert.throws(
    () => createLLMAdapter({
      mock: false,
      provider: "unknown"
    }),
    RangeError
  );
});
