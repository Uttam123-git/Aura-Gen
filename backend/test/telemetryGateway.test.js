import test from "node:test";
import assert from "node:assert/strict";

import {
  createServer
} from "node:http";

import {
  once
} from "node:events";

import {
  WebSocket
} from "ws";

import {
  createTelemetryGateway
} from "../src/realtime/telemetryGateway.js";

const HIGH = {
  rageClicks: 5,
  hesitationMs: 15000,
  erraticMovements: 10,
  inputErrors: 5
};

const LOW = {
  rageClicks: 1
};

async function setup(t) {
  const server = createServer();

  const gateway = createTelemetryGateway({
    server,
    generate: async () => ({
      valid: true,
      output: {
        componentName: "AdaptiveWizard",
        code: "export default function AdaptiveWizard() { return <main />; }"
      }
    })
  });

  t.after(async () => {
    await gateway.close();

    await new Promise(resolve => {
      server.close(resolve);
    });
  });

  server.listen(0, "127.0.0.1");

  await once(server, "listening");

  const port = server.address().port;

  const url =
    `ws://127.0.0.1:${port}/ws/telemetry`;

  return { gateway, url };
}

async function connect(url) {
  const socket = new WebSocket(url);

  const pending = once(socket, "message");

  const [raw] = await pending;

  return {
    socket,
    welcome: JSON.parse(raw.toString())
  };
}

async function request(socket, payload) {
  const pending = once(socket, "message");

  socket.send(JSON.stringify(payload));

  const [raw] = await pending;

  return JSON.parse(raw.toString());
}

test("gateway establishes a connection", {
  timeout: 5000
}, async t => {
  const { url } = await setup(t);

  const { welcome } = await connect(url);

  assert.equal(welcome.type, "connected");
  assert.equal(typeof welcome.sessionId, "string");
});

test("gateway responds to ping", {
  timeout: 5000
}, async t => {
  const { url } = await setup(t);

  const { socket } = await connect(url);

  const result = await request(socket, {
    type: "ping"
  });

  assert.equal(result.type, "pong");
});

test("low friction continues monitoring", {
  timeout: 5000
}, async t => {
  const { url } = await setup(t);

  const { socket } = await connect(url);

  const result = await request(socket, {
    type: "telemetry",
    metrics: LOW
  });

  assert.equal(result.status, "monitoring");
  assert.equal(result.triggered, false);
});

test("high friction triggers generation", {
  timeout: 5000
}, async t => {
  const { url } = await setup(t);

  const { socket } = await connect(url);

  const result = await request(socket, {
    type: "telemetry",
    metrics: HIGH
  });

  assert.equal(result.status, "adapted");
  assert.equal(result.score, 100);
  assert.equal(result.triggered, true);

  assert.equal(
    result.generation.output.componentName,
    "AdaptiveWizard"
  );
});

test("cooldown prevents duplicate generation", {
  timeout: 5000
}, async t => {
  const { url } = await setup(t);

  const { socket } = await connect(url);

  const payload = {
    type: "telemetry",
    metrics: HIGH
  };

  await request(socket, payload);

  const result = await request(socket, payload);

  assert.equal(result.status, "cooldown");
  assert.equal(result.triggered, false);
});

test("invalid metrics are rejected", {
  timeout: 5000
}, async t => {
  const { url } = await setup(t);

  const { socket } = await connect(url);

  const result = await request(socket, {
    type: "telemetry",
    metrics: {
      rageClicks: -5
    }
  });

  assert.equal(result.type, "error");
  assert.equal(result.code, "INVALID_TELEMETRY");
});

test("unsupported messages are rejected", {
  timeout: 5000
}, async t => {
  const { url } = await setup(t);

  const { socket } = await connect(url);

  const result = await request(socket, {
    type: "unknown"
  });

  assert.equal(result.type, "error");
});

test("malformed JSON is rejected", {
  timeout: 5000
}, async t => {
  const { url } = await setup(t);

  const { socket } = await connect(url);

  const pending = once(socket, "message");

  socket.send("{invalid-json");

  const [raw] = await pending;

  const result = JSON.parse(raw.toString());

  assert.equal(result.type, "error");
});

test("connections receive unique session IDs", {
  timeout: 5000
}, async t => {
  const { url } = await setup(t);

  const first = await connect(url);
  const second = await connect(url);

  assert.notEqual(
    first.welcome.sessionId,
    second.welcome.sessionId
  );
});

test("sessions maintain independent cooldowns", {
  timeout: 5000
}, async t => {
  const { url } = await setup(t);

  const first = await connect(url);
  const second = await connect(url);

  const payload = {
    type: "telemetry",
    metrics: HIGH
  };

  await request(first.socket, payload);

  const result = await request(
    second.socket,
    payload
  );

  assert.equal(result.status, "adapted");
});

test("gateway tracks active sessions", {
  timeout: 5000
}, async t => {
  const { url, gateway } = await setup(t);

  await connect(url);
  await connect(url);

  assert.equal(
    gateway.getStats().activeSessions,
    2
  );
});

test("missing server is rejected", () => {
  assert.throws(
    () => createTelemetryGateway({
      generate: async () => ({ valid: true })
    }),
    TypeError
  );
});