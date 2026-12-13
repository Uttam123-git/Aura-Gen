const API_BASE = import.meta.env.VITE_API_BASE || "";

export class ApiError extends Error {
  constructor(
    message,
    { status = 0, code = "NETWORK_ERROR", payload = null, durationMs = 0 } = {}
  ) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.payload = payload;
    this.durationMs = durationMs;
  }
}

export function describeHttpError(status, payload) {
  const serverMessage = payload?.message || payload?.error;
  switch (status) {
    case 400:
      return serverMessage || "Invalid request payload (HTTP 400).";
    case 404:
      return serverMessage || "Requested API endpoint was not found (HTTP 404).";
    case 405:
      return serverMessage || "HTTP method not allowed for this route (HTTP 405).";
    case 413:
      return serverMessage || "Request body exceeded the 16 KB backend limit (HTTP 413).";
    case 415:
      return serverMessage || "Content-Type must be application/json (HTTP 415).";
    case 422:
      return (
        serverMessage ||
        "Generated JSX failed static validation after maximum repair attempts (HTTP 422)."
      );
    case 502:
      return (
        serverMessage ||
        "Generation provider unavailable or returned an invalid response (HTTP 502)."
      );
    case 504:
      return serverMessage || "AI provider request timed out (HTTP 504).";
    default:
      return serverMessage || `Unexpected backend error (HTTP ${status || "network"}).`;
  }
}

async function requestJson(path, options = {}) {
  const startedAt = performance.now();
  let response;

  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { "content-type": "application/json" } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new ApiError(
      "Unable to reach the AuraGen backend at http://127.0.0.1:8000. Ensure the backend server is running.",
      {
        status: 0,
        code: "BACKEND_UNREACHABLE",
        durationMs: Math.round(performance.now() - startedAt),
      }
    );
  }

  const durationMs = Math.round(performance.now() - startedAt);
  let payload = null;
  const text = await response.text();

  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { rawText: text };
    }
  }

  if (!response.ok) {
    throw new ApiError(describeHttpError(response.status, payload), {
      status: response.status,
      code: payload?.error || `HTTP_${response.status}`,
      payload,
      durationMs,
    });
  }

  return { data: payload, status: response.status, durationMs };
}

export async function fetchHealth() {
  return requestJson("/api/health", { method: "GET" });
}

export async function fetchMeta() {
  return requestJson("/api/meta", { method: "GET" });
}

export async function fetchDesignSystem() {
  return requestJson("/api/design-system", { method: "GET" });
}

export async function analyzePrompt(request) {
  return requestJson("/api/analyze", {
    method: "POST",
    body: JSON.stringify({ request }),
  });
}

export async function generateUI(request) {
  return requestJson("/api/generate", {
    method: "POST",
    body: JSON.stringify({ request }),
  });
}

export async function evaluatePromptIntelligence(request) {
  return requestJson("/api/prompt-intelligence", {
    method: "POST",
    body: JSON.stringify({ request }),
  });
}

export async function runRepairDemo(request) {
  return requestJson("/api/repair-demo", {
    method: "POST",
    body: JSON.stringify({ request }),
  });
}

export async function sendRawApiRequest({
  method = "GET",
  path = "/api/health",
  contentType = "application/json",
  rawBody = "",
}) {
  const startedAt = performance.now();
  const headers = {};
  if (method !== "GET" && method !== "HEAD" && contentType) {
    headers["content-type"] = contentType;
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: method === "GET" || method === "HEAD" ? undefined : rawBody,
    });

    const durationMs = Math.round(performance.now() - startedAt);
    const responseText = await response.text();
    let parsedBody = null;
    try {
      parsedBody = responseText ? JSON.parse(responseText) : null;
    } catch {
      parsedBody = null;
    }

    const responseHeaders = {};
    response.headers.forEach((value, key) => {
      responseHeaders[key] = value;
    });

    return {
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
      durationMs,
      headers: responseHeaders,
      rawText: responseText,
      parsedBody,
      networkError: null,
    };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      statusText: "NETWORK_ERROR",
      durationMs: Math.round(performance.now() - startedAt),
      headers: {},
      rawText: "",
      parsedBody: null,
      networkError:
        err instanceof Error ? err.message : "Failed to reach backend server",
    };
  }
}
