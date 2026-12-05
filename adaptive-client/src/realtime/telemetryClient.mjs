import { serializeTelemetryContext } from "./contextProtocol.mjs";

const METRICS = [
  "rageClicks",
  "hesitationMs",
  "erraticMovements",
  "inputErrors"
];

export function createTelemetryClient({
  url = "ws://127.0.0.1:8000/ws/telemetry",
  onMessage = () => {},
  onStatus = () => {},
  WebSocketImpl = globalThis.WebSocket,
  reconnectMs = 1000,
  maxRetries = 5
} = {}) {
  if (typeof WebSocketImpl !== "function") {
    throw new TypeError("WebSocket implementation required");
  }

  if (!Number.isFinite(reconnectMs) || reconnectMs <= 0) {
    throw new RangeError("Invalid reconnect delay");
  }

  if (!Number.isInteger(maxRetries) || maxRetries < 0) {
    throw new RangeError("Invalid retry limit");
  }

  let socket = null;
  let timer = null;
  let stopped = true;
  let attempts = 0;
  let status = "disconnected";

  function updateStatus(value) {
    status = value;
    onStatus(value);
  }

  function scheduleReconnect() {
    if (stopped || timer !== null) return;

    if (attempts >= maxRetries) {
      updateStatus("retry-exhausted");
      return;
    }

    const delay = Math.min(
      reconnectMs * 2 ** attempts,
      30000
    );

    attempts++;
    updateStatus("reconnecting");

    timer = setTimeout(() => {
      timer = null;
      open();
    }, delay);
  }

  function open() {
    if (stopped) return;

    if (socket && [0, 1].includes(socket.readyState)) {
      return;
    }

    updateStatus("connecting");

    let current;

    try {
      current = new WebSocketImpl(url);
    } catch {
      scheduleReconnect();
      return;
    }

    socket = current;

    current.onopen = () => {
      if (socket !== current || stopped) return;

      attempts = 0;
      updateStatus("connected");
    };

    current.onmessage = event => {
      if (socket !== current || stopped) return;

      let message;

      try {
        message = JSON.parse(event.data);
      } catch {
        return;
      }

      if (!message || typeof message !== "object") {
        return;
      }

      onMessage(message);
    };

    current.onerror = () => {
      if (socket !== current || stopped) return;

      updateStatus("error");
    };

    current.onclose = event => {
      if (socket !== current) return;

      socket = null;
      updateStatus("disconnected");

      if (event.code === 1008) {
        stopped = true;
        updateStatus("policy-rejected");
        return;
      }

      scheduleReconnect();
    };
  }

  function connect() {
    if (!stopped) return;

    stopped = false;
    attempts = 0;
    open();
  }

  function send(payload) {
    if (
      stopped ||
      !socket ||
      socket.readyState !== 1 ||
      socket.bufferedAmount > 65536
    ) {
      return false;
    }

    try {
      socket.send(JSON.stringify(payload));
      return true;
    } catch {
      return false;
    }
  }

  function sendTelemetry(metrics, context = null) {
    if (!metrics || typeof metrics !== "object") {
      return false;
    }

    const normalized = {};

    for (const key of METRICS) {
      const value = metrics[key] ?? 0;

      if (!Number.isFinite(value) || value < 0) {
        return false;
      }

      normalized[key] = value;
    }

    const safeContext = serializeTelemetryContext(context);

    return send({
      type: "telemetry",
      metrics: normalized,
      ...(safeContext ? { context: safeContext } : {})
    });
  }

  function ping() {
    return send({ type: "ping" });
  }

  function disconnect() {
    stopped = true;

    if (timer !== null) {
      clearTimeout(timer);
      timer = null;
    }

    const current = socket;
    socket = null;

    if (current && [0, 1].includes(current.readyState)) {
      current.close();
    }

    updateStatus("disconnected");
  }

  function getState() {
    return {
      status,
      attempts,
      connected: socket?.readyState === 1
    };
  }

  return {
    connect,
    disconnect,
    sendTelemetry,
    ping,
    getState
  };
}

