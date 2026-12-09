import test from "node:test";
import assert from "node:assert/strict";

import {
  createHeartbeatMonitor
} from "../src/realtime/heartbeatMonitor.js";

test("new connections are registered", () => {
  const monitor = createHeartbeatMonitor();

  monitor.register("client");

  assert.equal(monitor.size(), 1);
});

test("healthy connections do not expire", () => {
  let now = 0;

  const monitor = createHeartbeatMonitor({
    clock: () => now
  });

  monitor.register("client");

  now = 30000;

  assert.deepEqual(monitor.expired(), []);
});

test("inactive connections expire", () => {
  let now = 0;

  const monitor = createHeartbeatMonitor({
    clock: () => now
  });

  monitor.register("client");

  now = 60000;

  assert.deepEqual(
    monitor.expired(),
    ["client"]
  );
});

test("heartbeat acknowledgement renews connection", () => {
  let now = 0;

  const monitor = createHeartbeatMonitor({
    clock: () => now
  });

  monitor.register("client");

  now = 45000;
  monitor.acknowledge("client");

  now = 60000;

  assert.deepEqual(monitor.expired(), []);
});

test("unknown acknowledgement is ignored", () => {
  const monitor = createHeartbeatMonitor();

  assert.equal(
    monitor.acknowledge("unknown"),
    false
  );

  assert.equal(monitor.size(), 0);
});

test("removed connections are not retained", () => {
  const monitor = createHeartbeatMonitor();

  monitor.register("client");
  monitor.remove("client");

  assert.equal(monitor.size(), 0);
});

test("connections expire independently", () => {
  let now = 0;

  const monitor = createHeartbeatMonitor({
    timeoutMs: 1000,
    clock: () => now
  });

  monitor.register("first");

  now = 500;
  monitor.register("second");

  now = 1000;

  assert.deepEqual(
    monitor.expired(),
    ["first"]
  );
});

test("shutdown clears all connections", () => {
  const monitor = createHeartbeatMonitor();

  monitor.register("first");
  monitor.register("second");

  monitor.clear();

  assert.equal(monitor.size(), 0);
});

test("invalid heartbeat timeout is rejected", () => {
  assert.throws(() =>
    createHeartbeatMonitor({
      timeoutMs: 0
    })
  );
});
