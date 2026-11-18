import test from "node:test";
import assert from "node:assert/strict";

import { createCursorTracker }
  from "../src/telemetry/cursorTracker.mjs";

test("initial movement establishes baseline", () => {
  const tracker = createCursorTracker();

  const result = tracker.record(0, 0, 0);

  assert.equal(result.velocity, 0);
  assert.equal(result.erratic, false);
});

test("cursor velocity is calculated correctly", () => {
  const tracker = createCursorTracker();

  tracker.record(0, 0, 0);

  const result = tracker.record(100, 0, 50);

  assert.equal(result.velocity, 2);
  assert.equal(result.distance, 100);
});

test("straight movement is not erratic", () => {
  const tracker = createCursorTracker();

  tracker.record(0, 0, 0);
  tracker.record(100, 0, 50);

  const result = tracker.record(200, 0, 100);

  assert.equal(result.erratic, false);
});

test("rapid direction reversal is detected", () => {
  const tracker = createCursorTracker();

  tracker.record(0, 0, 0);
  tracker.record(100, 0, 50);

  const result = tracker.record(0, 0, 100);

  assert.equal(result.erratic, true);
  assert.equal(result.directionChange, Math.PI);
});

test("slow direction changes are ignored", () => {
  const tracker = createCursorTracker();

  tracker.record(0, 0, 0);
  tracker.record(100, 0, 500);

  const result = tracker.record(0, 0, 1000);

  assert.equal(result.erratic, false);
});

test("minor cursor jitter is ignored", () => {
  const tracker = createCursorTracker();

  tracker.record(0, 0, 0);
  tracker.record(1, 1, 10);

  assert.equal(tracker.getState().totalMovements, 0);
});

test("stationary cursor is not erratic", () => {
  const tracker = createCursorTracker();

  tracker.record(100, 100, 0);

  const result = tracker.record(100, 100, 100);

  assert.equal(result.velocity, 0);
  assert.equal(result.erratic, false);
});

test("duplicate timestamps avoid division by zero", () => {
  const tracker = createCursorTracker();

  tracker.record(0, 0, 100);

  const result = tracker.record(100, 100, 100);

  assert.equal(result.velocity, 0);
});

test("long inactivity resets movement baseline", () => {
  const tracker = createCursorTracker();

  tracker.record(0, 0, 0);
  tracker.record(100, 0, 50);

  const result = tracker.record(0, 0, 5000);

  assert.equal(result.erratic, false);
  assert.equal(result.velocity, 0);
});

test("movement counters are updated", () => {
  const tracker = createCursorTracker();

  tracker.record(0, 0, 0);
  tracker.record(100, 0, 50);
  tracker.record(0, 0, 100);

  const state = tracker.getState();

  assert.equal(state.totalMovements, 2);
  assert.equal(state.erraticMovements, 1);
  assert.equal(state.erraticRatio, 0.5);
});

test("peak velocity is retained", () => {
  const tracker = createCursorTracker();

  tracker.record(0, 0, 0);
  tracker.record(100, 0, 20);
  tracker.record(200, 0, 120);

  assert.equal(tracker.getState().peakVelocity, 5);
});

test("total movement distance is recorded", () => {
  const tracker = createCursorTracker();

  tracker.record(0, 0, 0);
  tracker.record(100, 0, 50);
  tracker.record(200, 0, 100);

  assert.equal(tracker.getState().totalDistance, 200);
});

test("reset clears tracking state", () => {
  const tracker = createCursorTracker();

  tracker.record(0, 0, 0);
  tracker.record(100, 0, 50);

  tracker.reset();

  assert.equal(tracker.getState().totalMovements, 0);
  assert.equal(tracker.getState().peakVelocity, 0);
});

test("invalid coordinates are rejected", () => {
  const tracker = createCursorTracker();

  assert.throws(
    () => tracker.record(NaN, 0, 100),
    TypeError
  );
});

test("invalid configuration is rejected", () => {
  assert.throws(
    () => createCursorTracker({
      velocityThreshold: -1
    }),
    RangeError
  );
});

test("backward timestamps are rejected", () => {
  const tracker = createCursorTracker();

  tracker.record(0, 0, 100);

  assert.throws(
    () => tracker.record(10, 10, 50),
    RangeError
  );
});

test("tracker instances remain independent", () => {
  const first = createCursorTracker();
  const second = createCursorTracker();

  first.record(0, 0, 0);
  first.record(100, 0, 50);

  assert.equal(second.getState().totalMovements, 0);
});
