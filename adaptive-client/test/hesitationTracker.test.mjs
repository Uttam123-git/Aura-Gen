import test from "node:test";
import assert from "node:assert/strict";

import { createHesitationTracker }
  from "../src/telemetry/hesitationTracker.mjs";

function setup(options = {}) {
  let now = 0;

  const tracker = createHesitationTracker({
    ...options,
    clock: () => now
  });

  return {
    tracker,
    advance(ms) {
      now += ms;
    }
  };
}

test("initial hesitation is zero", () => {
  const { tracker } = setup();

  assert.equal(tracker.getHesitation(), 0);
});

test("focus starts hesitation measurement", () => {
  const { tracker, advance } = setup();

  tracker.focus();
  advance(2000);

  assert.equal(tracker.getHesitation(), 2000);
});

test("hesitation threshold is detected", () => {
  const { tracker, advance } = setup();

  tracker.focus();
  advance(3000);

  assert.equal(
    tracker.getState().isHesitating,
    true
  );
});

test("short inactivity is not hesitation", () => {
  const { tracker, advance } = setup();

  tracker.focus();
  advance(1000);

  assert.equal(
    tracker.getState().isHesitating,
    false
  );
});

test("activity resets hesitation timer", () => {
  const { tracker, advance } = setup();

  tracker.focus();
  advance(5000);

  tracker.activity();

  assert.equal(tracker.getHesitation(), 0);
});

test("hesitation duration is capped", () => {
  const { tracker, advance } = setup();

  tracker.focus();
  advance(30000);

  assert.equal(tracker.getHesitation(), 15000);
});

test("blur stops hesitation measurement", () => {
  const { tracker, advance } = setup();

  tracker.focus();
  advance(5000);
  tracker.blur();

  advance(10000);

  assert.equal(tracker.getHesitation(), 0);
});

test("unfocused activity is ignored", () => {
  const { tracker } = setup();

  tracker.activity();

  assert.equal(
    tracker.getState().totalInteractions,
    0
  );
});

test("interaction counter is updated", () => {
  const { tracker } = setup();

  tracker.focus();
  tracker.activity();
  tracker.activity();

  assert.equal(
    tracker.getState().totalInteractions,
    2
  );
});

test("focus events are counted", () => {
  const { tracker } = setup();

  tracker.focus();
  tracker.blur();
  tracker.focus();

  assert.equal(
    tracker.getState().totalFocusEvents,
    2
  );
});

test("peak hesitation is preserved", () => {
  const { tracker, advance } = setup();

  tracker.focus();
  advance(7000);
  tracker.activity();

  assert.equal(
    tracker.getState().peakHesitationMs,
    7000
  );
});

test("paused tracker reports zero hesitation", () => {
  const { tracker, advance } = setup();

  tracker.focus();
  advance(1000);
  tracker.pause();

  advance(20000);

  assert.equal(tracker.getHesitation(), 0);
});

test("resume excludes paused duration", () => {
  const { tracker, advance } = setup();

  tracker.focus();
  tracker.pause();

  advance(20000);
  tracker.resume();

  advance(500);

  assert.equal(tracker.getHesitation(), 500);
});

test("custom threshold is supported", () => {
  const { tracker, advance } = setup({
    thresholdMs: 1000
  });

  tracker.focus();
  advance(1000);

  assert.equal(
    tracker.getState().isHesitating,
    true
  );
});

test("reset clears all interaction state", () => {
  const { tracker, advance } = setup();

  tracker.focus();
  advance(5000);
  tracker.activity();
  tracker.reset();

  const state = tracker.getState();

  assert.equal(state.totalInteractions, 0);
  assert.equal(state.totalFocusEvents, 0);
  assert.equal(state.peakHesitationMs, 0);
  assert.equal(state.focused, false);
});

test("invalid configuration is rejected", () => {
  assert.throws(
    () => createHesitationTracker({
      thresholdMs: 20000,
      maximumMs: 15000
    }),
    RangeError
  );
});

test("tracker instances are independent", () => {
  const first = setup();
  const second = setup();

  first.tracker.focus();
  first.advance(5000);

  assert.equal(
    second.tracker.getHesitation(),
    0
  );
});
