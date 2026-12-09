import { createHeartbeatMonitor } from "./heartbeatMonitor.js";

import { normalizeFrictionContext } from "../friction/contextAnalysis.js";

import {
  WebSocketServer,
  WebSocket
} from "ws";

import {
  randomUUID
} from "node:crypto";

import {
  createAdaptiveSession
} from "../friction/sessionController.js";

const METRIC_KEYS = [
  "rageClicks",
  "hesitationMs",
  "erraticMovements",
  "inputErrors"
];

function validateMessage(message) {
  if (
    !message ||
    typeof message !== "object" ||
    Array.isArray(message)
  ) {
    throw new TypeError("Invalid message");
  }

  if (message.type === "ping") {
    return { type: "ping" };
  }

  if (message.type !== "telemetry") {
    throw new TypeError(
      "Unsupported message type"
    );
  }

  const metrics = message.metrics;

  if (
    !metrics ||
    typeof metrics !== "object" ||
    Array.isArray(metrics)
  ) {
    throw new TypeError("Invalid metrics");
  }

  const normalized = {};

  for (const key of METRIC_KEYS) {
    const value = metrics[key] ?? 0;

    if (
      typeof value !== "number" ||
      !Number.isFinite(value) ||
      value < 0
    ) {
      throw new TypeError(
        `Invalid metric: ${key}`
      );
    }

    normalized[key] = value;
  }

  return {
    type: "telemetry",
    metrics: normalized,
    context: normalizeFrictionContext(message.context)
  };
}

export function createTelemetryGateway({
  server,
  generate,
  path = "/ws/telemetry",
  cooldownMs = 30000,
  maxConnections = 50,
  allowedOrigins = [
    "http://localhost:3000",
    "http://localhost:5173"
  ]
} = {}) {
  if (!server) {
    throw new TypeError(
      "HTTP server is required"
    );
  }

  if (typeof generate !== "function") {
    throw new TypeError(
      "Generation adapter is required"
    );
  }

  if (
    !Number.isFinite(cooldownMs) ||
    cooldownMs < 0
  ) {
    throw new RangeError(
      "Invalid cooldown duration"
    );
  }

  if (
    !Number.isInteger(maxConnections) ||
    maxConnections < 1
  ) {
    throw new RangeError(
      "Invalid connection limit"
    );
  }

  const sessions = new Map();

  const heartbeat = createHeartbeatMonitor({
    timeoutMs: 60000
  });

  const wss = new WebSocketServer({
    server,
    path,
    maxPayload: 8192,
    perMessageDeflate: false,

    verifyClient: ({ origin }) =>
      !origin || allowedOrigins.includes(origin)
  });

  function send(socket, payload) {
    if (socket.readyState !== WebSocket.OPEN) {
      return;
    }

    if (socket.bufferedAmount > 1048576) {
      socket.close(1013, "Client too slow");
      return;
    }

    socket.send(JSON.stringify(payload));
  }

  wss.on("connection", socket => {
    socket.on("error", () => {
      socket.terminate();
    });

    if (sessions.size >= maxConnections) {
      socket.close(1013, "Server busy");
      return;
    }

    const sessionId = randomUUID();

    const session = createAdaptiveSession({
      generate,
      cooldownMs,
      context: {
        interfaceType: "financial-form"
      }
    });

    sessions.set(sessionId, session);

    heartbeat.register(socket);

    socket.on("pong", () => {
      heartbeat.acknowledge(socket);
    });

    let windowStartedAt = Date.now();
    let messageCount = 0;

    send(socket, {
      type: "connected",
      sessionId,
      message: "AuraGen telemetry connected"
    });

    socket.on("message", async (raw, isBinary) => {
      const now = Date.now();

      if (now - windowStartedAt >= 1000) {
        windowStartedAt = now;
        messageCount = 0;
      }

      messageCount++;

      if (messageCount > 20) {
        socket.close(1008, "Rate limit exceeded");
        return;
      }

      try {
        if (isBinary) {
          throw new TypeError(
            "Binary messages are unsupported"
          );
        }

        const parsed = JSON.parse(
          raw.toString("utf8")
        );

        const message = validateMessage(parsed);

        if (message.type === "ping") {
          send(socket, {
            type: "pong",
            timestamp: Date.now()
          });

          return;
        }

        const result =
          await session.processTelemetry(
            message.metrics,
            message.context
          );

        send(socket, {
          type: "telemetry-result",
          sessionId,
          ...result
        });
      } catch {
        send(socket, {
          type: "error",
          code: "INVALID_TELEMETRY",
          message: "Unable to process telemetry"
        });
      }
    });

    socket.on("close", () => {
      session.close();
      sessions.delete(sessionId);
      heartbeat.remove(socket);
    });
  });

  const heartbeatTimer = setInterval(() => {
    for (const socket of heartbeat.expired()) {
      heartbeat.remove(socket);
      socket.terminate();
    }

    for (const socket of wss.clients) {
      if (socket.readyState === WebSocket.OPEN) {
        socket.ping();
      }
    }
  }, 15000);

  heartbeatTimer.unref();

  function getStats() {
    return {
      activeSessions: sessions.size,
      maxConnections
    };
  }

  function close() {
    clearInterval(heartbeatTimer);
    heartbeat.clear();
    for (const session of sessions.values()) {
      session.close();
    }

    sessions.clear();

    for (const socket of wss.clients) {
      socket.terminate();
    }

    return new Promise((resolve, reject) => {
      wss.close(error => {
        if (error) {
          reject(error);
        } else {
          resolve();
        }
      });
    });
  }

  return {
    wss,
    getStats,
    close
  };
}

