import test from "node:test";
import assert from "node:assert/strict";

import { createTelemetryClient }
  from "../src/realtime/telemetryClient.mjs";

function setup(options = {}) {
  const sockets = [];
  const messages = [];

  class FakeSocket {
    constructor(url) {
      this.url = url;
      this.readyState = 0;
      this.bufferedAmount = 0;
      this.sent = [];
      sockets.push(this);
    }

    open() {
      this.readyState = 1;
      this.onopen?.();
    }

    send(data) {
      this.sent.push(JSON.parse(data));
    }

    receive(data) {
      this.onmessage?.({ data });
    }

    close(code = 1000) {
      this.readyState = 3;
      this.onclose?.({ code });
    }
  }

  const client = createTelemetryClient({
    WebSocketImpl: FakeSocket,
    onMessage: message => messages.push(message),
    maxRetries: 0,
    ...options
  });

  return { client, sockets, messages };
}

test("client starts disconnected", () => {
  const { client } = setup();

  assert.equal(client.getState().connected, false);
});

test("connection lifecycle is tracked", () => {
  const { client, sockets } = setup();

  client.connect();

  assert.equal(client.getState().status, "connecting");

  sockets[0].open();

  assert.equal(client.getState().connected, true);

  client.disconnect();
});

test("duplicate connections are prevented", () => {
  const { client, sockets } = setup();

  client.connect();
  client.connect();

  assert.equal(sockets.length, 1);

  client.disconnect();
});

test("telemetry cannot be sent before connection", () => {
  const { client } = setup();

  assert.equal(
    client.sendTelemetry({ rageClicks: 1 }),
    false
  );
});

test("telemetry follows backend message protocol", () => {
  const { client, sockets } = setup();

  client.connect();
  sockets[0].open();

  assert.equal(
    client.sendTelemetry({ rageClicks: 2 }),
    true
  );

  assert.deepEqual(sockets[0].sent[0], {
    type: "telemetry",
    metrics: {
      rageClicks: 2,
      hesitationMs: 0,
      erraticMovements: 0,
      inputErrors: 0
    }
  });

  client.disconnect();
});

test("private and unknown fields are excluded", () => {
  const { client, sockets } = setup();

  client.connect();
  sockets[0].open();

  client.sendTelemetry({
    rageClicks: 2,
    password: "private",
    income: 50000
  });

  assert.equal(
    Object.keys(sockets[0].sent[0].metrics).length,
    4
  );

  client.disconnect();
});

test("negative metrics are rejected", () => {
  const { client, sockets } = setup();

  client.connect();
  sockets[0].open();

  assert.equal(
    client.sendTelemetry({ rageClicks: -1 }),
    false
  );

  client.disconnect();
});

test("invalid numeric metrics are rejected", () => {
  const { client, sockets } = setup();

  client.connect();
  sockets[0].open();

  assert.equal(
    client.sendTelemetry({ hesitationMs: Infinity }),
    false
  );

  client.disconnect();
});

test("server messages are parsed", () => {
  const { client, sockets, messages } = setup();

  client.connect();
  sockets[0].open();

  sockets[0].receive('{"type":"connected"}');

  assert.equal(messages[0].type, "connected");

  client.disconnect();
});

test("malformed messages are ignored", () => {
  const { client, sockets, messages } = setup();

  client.connect();
  sockets[0].open();
  sockets[0].receive("invalid JSON");

  assert.equal(messages.length, 0);

  client.disconnect();
});

test("backpressure prevents excessive buffering", () => {
  const { client, sockets } = setup();

  client.connect();
  sockets[0].open();

  sockets[0].bufferedAmount = 100000;

  assert.equal(
    client.sendTelemetry({ rageClicks: 1 }),
    false
  );

  client.disconnect();
});

test("ping uses the supported protocol", () => {
  const { client, sockets } = setup();

  client.connect();
  sockets[0].open();
  client.ping();

  assert.deepEqual(sockets[0].sent[0], {
    type: "ping"
  });

  client.disconnect();
});

test("manual disconnect closes connection", () => {
  const { client, sockets } = setup();

  client.connect();
  sockets[0].open();
  client.disconnect();

  assert.equal(sockets[0].readyState, 3);
  assert.equal(client.getState().connected, false);
});

test("retry exhaustion is reported", () => {
  const { client, sockets } = setup();

  client.connect();
  sockets[0].close(1006);

  assert.equal(
    client.getState().status,
    "retry-exhausted"
  );
});

test("policy rejection stops reconnection", () => {
  const { client, sockets } = setup();

  client.connect();
  sockets[0].close(1008);

  assert.equal(
    client.getState().status,
    "policy-rejected"
  );
});

test("automatic reconnection creates a new socket", async t => {
  const { client, sockets } = setup({
    maxRetries: 2,
    reconnectMs: 5
  });

  t.after(() => client.disconnect());

  client.connect();
  sockets[0].close(1006);

  await new Promise(resolve => setTimeout(resolve, 50));

  assert.equal(sockets.length, 2);
});
