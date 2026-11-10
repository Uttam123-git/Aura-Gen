import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { WebSocket } from "ws";

import { createIntegratedApp }
  from "../src/server/integratedApp.js";

import { createLLMAdapter }
  from "../src/server/index.js";

const HIGH = {
  rageClicks: 5,
  hesitationMs: 15000,
  erraticMovements: 10,
  inputErrors: 5
};

async function setup(t, generate = createLLMAdapter({ mock: true })) {
  const { server, gateway } = createIntegratedApp({
    generate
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

  return {
    gateway,
    httpUrl: `http://127.0.0.1:${port}`,
    wsUrl: `ws://127.0.0.1:${port}/ws/telemetry`
  };
}

async function connect(url) {
  const socket = new WebSocket(url);
  const [raw] = await once(socket, "message");

  return {
    socket,
    welcome: JSON.parse(raw.toString())
  };
}

async function send(socket, message) {
  const pending = once(socket, "message");

  socket.send(JSON.stringify(message));

  const [raw] = await pending;

  return JSON.parse(raw.toString());
}

test("HTTP and WebSocket share the same server", {
  timeout: 5000
}, async t => {
  const app = await setup(t);

  const response = await fetch(
    `${app.httpUrl}/api/health`
  );

  assert.equal(response.status, 200);

  const health = await response.json();
  assert.equal(health.status, "ok");

  const { welcome } = await connect(app.wsUrl);

  assert.equal(welcome.type, "connected");
});

test("low friction does not invoke generation", {
  timeout: 5000
}, async t => {
  let calls = 0;

  const app = await setup(t, async () => {
    calls++;
    throw new Error("Unexpected generation");
  });

  const { socket } = await connect(app.wsUrl);

  const result = await send(socket, {
    type: "telemetry",
    metrics: { rageClicks: 1 }
  });

  assert.equal(result.status, "monitoring");
  assert.equal(calls, 0);
});

test("high friction invokes validated generation", {
  timeout: 5000
}, async t => {
  const app = await setup(t);
  const { socket } = await connect(app.wsUrl);

  const result = await send(socket, {
    type: "telemetry",
    metrics: HIGH
  });

  assert.equal(result.score, 100);
  assert.equal(result.status, "adapted");
  assert.equal(result.generation.valid, true);
  assert.equal(
    typeof result.generation.output.code,
    "string"
  );
});

test("cooldown prevents repeated generation", {
  timeout: 5000
}, async t => {
  const app = await setup(t);
  const { socket } = await connect(app.wsUrl);

  const message = {
    type: "telemetry",
    metrics: HIGH
  };

  await send(socket, message);

  const result = await send(socket, message);

  assert.equal(result.status, "cooldown");
  assert.equal(result.triggered, false);
});

test("provider failures do not crash the server", {
  timeout: 5000
}, async t => {
  const app = await setup(t, async () => {
    throw new Error("Provider unavailable");
  });

  const { socket } = await connect(app.wsUrl);

  const result = await send(socket, {
    type: "telemetry",
    metrics: HIGH
  });

  assert.equal(result.status, "generation-failed");

  const response = await fetch(
    `${app.httpUrl}/api/health`
  );

  assert.equal(response.status, 200);
});

test("invalid telemetry does not terminate the session", {
  timeout: 5000
}, async t => {
  const app = await setup(t);
  const { socket } = await connect(app.wsUrl);

  const invalid = await send(socket, {
    type: "telemetry",
    metrics: { rageClicks: -10 }
  });

  assert.equal(invalid.type, "error");

  const valid = await send(socket, {
    type: "telemetry",
    metrics: { rageClicks: 0 }
  });

  assert.equal(valid.status, "monitoring");
});
