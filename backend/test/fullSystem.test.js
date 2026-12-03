import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { WebSocket } from "ws";

import {
  createIntegratedApp
} from "../src/server/integratedApp.js";

import {
  createLLMAdapter
} from "../src/server/index.js";

import {
  validateComponentTree
} from "../../adaptive-client/src/renderer/treeValidator.mjs";

const HIGH = {
  rageClicks: 5,
  hesitationMs: 15000,
  erraticMovements: 10,
  inputErrors: 5
};

const LOW = {
  rageClicks: 0,
  hesitationMs: 0,
  erraticMovements: 0,
  inputErrors: 0
};

async function setup(t, generate) {
  const app = createIntegratedApp({
    generate: generate ?? createLLMAdapter({ mock: true })
  });

  const { server, gateway } = app;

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
    http: `http://127.0.0.1:${port}`,
    ws: `ws://127.0.0.1:${port}/ws/telemetry`
  };
}

async function connect(url) {
  const socket = new WebSocket(url);

  const [raw] = await once(socket, "message");

  const welcome = JSON.parse(raw.toString());

  assert.equal(welcome.type, "connected");
  assert.ok(welcome.sessionId);

  return socket;
}

async function send(socket, payload) {
  const response = once(socket, "message");

  socket.send(JSON.stringify(payload));

  const [raw] = await response;

  return JSON.parse(raw.toString());
}

function telemetry(metrics) {
  return {
    type: "telemetry",
    metrics
  };
}

const options = {
  timeout: 10000
};

test("E2E: mock provider generates financial guidance", options, async t => {
  const app = await setup(t);
  const socket = await connect(app.ws);

  const result = await send(socket, telemetry(HIGH));

  assert.equal(result.score, 100);
  assert.equal(result.status, "adapted");
  assert.equal(result.generation.valid, true);

  assert.equal(
    result.generation.output.componentName,
    "FinancialGuidance"
  );
});

test("E2E: generated component reaches frontend validator", options, async t => {
  const app = await setup(t);
  const socket = await connect(app.ws);

  const result = await send(socket, telemetry(HIGH));

  const compiled = result.generation.output.compiled;

  assert.ok(compiled);

  assert.equal(compiled.version, "1.0.0");

  assert.equal(
    validateComponentTree(compiled).valid,
    true
  );
});

test("E2E: low friction does not generate UI", options, async t => {
  let calls = 0;

  const app = await setup(t, async () => {
    calls++;
    throw new Error("Unexpected provider call");
  });

  const socket = await connect(app.ws);

  const result = await send(socket, telemetry(LOW));

  assert.equal(result.score, 0);
  assert.equal(result.status, "monitoring");
  assert.equal(calls, 0);
});

test("E2E: cooldown prevents duplicate generation", options, async t => {
  const app = await setup(t);
  const socket = await connect(app.ws);

  const first = await send(socket, telemetry(HIGH));
  const second = await send(socket, telemetry(HIGH));

  assert.equal(first.status, "adapted");
  assert.equal(second.status, "cooldown");
  assert.equal(second.triggered, false);
});

test("E2E: malicious generated source is rejected", options, async t => {
  const app = await setup(t, async () =>
    JSON.stringify({
      componentName: "UnsafeComponent",
      explanation: "Security regression test",
      code: `export default function UnsafeComponent() {
        return <main>{fetch("/test")}</main>;
      }`
    })
  );

  const socket = await connect(app.ws);

  const result = await send(socket, telemetry(HIGH));

  assert.equal(result.status, "validation-failed");
  assert.equal(result.generation.valid, false);
  assert.equal(result.generation.output, null);
});

test("E2E: provider outage preserves server availability", options, async t => {
  const app = await setup(t, async () => {
    throw new Error("Simulated provider outage");
  });

  const socket = await connect(app.ws);

  const result = await send(socket, telemetry(HIGH));

  assert.equal(result.status, "generation-failed");

  const response = await fetch(`${app.http}/api/health`);

  assert.equal(response.status, 200);

  const health = await response.json();

  assert.equal(health.status, "ok");
});

test("E2E: invalid metrics are rejected", options, async t => {
  const app = await setup(t);
  const socket = await connect(app.ws);

  const result = await send(socket, telemetry({
    rageClicks: -5
  }));

  assert.equal(result.type, "error");

  const recovery = await send(socket, telemetry(LOW));

  assert.equal(recovery.status, "monitoring");
});

test("E2E: unrelated financial values do not reach provider", options, async t => {
  const mock = createLLMAdapter({ mock: true });

  const captured = [];

  const app = await setup(t, async messages => {
    captured.push(...messages);
    return mock(messages);
  });

  const socket = await connect(app.ws);

  await send(socket, telemetry({
    ...HIGH,
    fullName: "PRIVATE_TEST_NAME_9182",
    monthlyIncome: "PRIVATE_TEST_INCOME_9182"
  }));

  assert.ok(captured.length > 0);

  const serialized = JSON.stringify(captured);

  assert.equal(
    serialized.includes("PRIVATE_TEST_NAME_9182"),
    false
  );

  assert.equal(
    serialized.includes("PRIVATE_TEST_INCOME_9182"),
    false
  );
});

test("E2E: separate sessions maintain independent cooldowns", options, async t => {
  const app = await setup(t);

  const first = await connect(app.ws);
  const second = await connect(app.ws);

  const a = await send(first, telemetry(HIGH));
  const b = await send(second, telemetry(HIGH));

  assert.equal(a.status, "adapted");
  assert.equal(b.status, "adapted");

  assert.notEqual(a.sessionId, b.sessionId);
});

test("E2E: heartbeat remains available", options, async t => {
  const app = await setup(t);
  const socket = await connect(app.ws);

  const result = await send(socket, {
    type: "ping"
  });

  assert.equal(result.type, "pong");
  assert.ok(Number.isFinite(result.timestamp));
});
