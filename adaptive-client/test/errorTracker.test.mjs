import test from "node:test";
import assert from "node:assert/strict";

import { createErrorTracker }
  from "../src/telemetry/errorTracker.mjs";

function setup(options = {}) {
  let now = 0;

  const tracker = createErrorTracker({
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

test("initial error counters are zero", () => {
  const { tracker } = setup();

  assert.equal(tracker.getState().totalErrors, 0);
});

test("validation errors are recorded", () => {
  const { tracker } = setup();

  tracker.recordValidationError();

  assert.equal(tracker.getState().inputErrors, 1);
});

test("failed clicks are recorded", () => {
  const { tracker } = setup();

  tracker.recordFailedClick();

  assert.equal(tracker.getState().failedClicks, 1);
});

test("successful clicks are recorded", () => {
  const { tracker } = setup();

  tracker.recordSuccessfulClick();

  assert.equal(tracker.getState().successfulClicks, 1);
});

test("valid inputs are recorded", () => {
  const { tracker } = setup();

  tracker.recordValidInput();

  assert.equal(tracker.getState().validInputs, 1);
});

test("click error rate is calculated correctly", () => {
  const { tracker } = setup();

  tracker.recordFailedClick();
  tracker.recordSuccessfulClick();
  tracker.recordSuccessfulClick();
  tracker.recordSuccessfulClick();

  assert.equal(tracker.getState().clickErrorRate, 0.25);
});

test("input error rate is calculated correctly", () => {
  const { tracker } = setup();

  tracker.recordValidationError();
  tracker.recordValidInput();

  assert.equal(tracker.getState().inputErrorRate, 0.5);
});

test("empty observations avoid division by zero", () => {
  const { tracker } = setup();

  assert.equal(tracker.getState().clickErrorRate, 0);
  assert.equal(tracker.getState().inputErrorRate, 0);
});

test("combined errors trigger high friction", () => {
  const { tracker } = setup();

  tracker.recordValidationError();
  tracker.recordFailedClick();
  tracker.recordValidationError();

  assert.equal(tracker.getState().highFriction, true);
});

test("low error counts do not trigger high friction", () => {
  const { tracker } = setup();

  tracker.recordValidationError();

  assert.equal(tracker.getState().highFriction, false);
});

test("expired errors are removed", () => {
  const { tracker, advance } = setup();

  tracker.recordValidationError();

  advance(31000);

  assert.equal(tracker.getState().inputErrors, 0);
});

test("recent errors remain in observation window", () => {
  const { tracker, advance } = setup();

  tracker.recordValidationError();

  advance(20000);

  tracker.recordValidationError();

  advance(15000);

  assert.equal(tracker.getState().inputErrors, 1);
});

test("custom error threshold is supported", () => {
  const { tracker } = setup({
    errorThreshold: 1
  });

  tracker.recordFailedClick();

  assert.equal(tracker.getState().highFriction, true);
});

test("reset clears all observations", () => {
  const { tracker } = setup();

  tracker.recordValidationError();
  tracker.recordFailedClick();

  tracker.reset();

  assert.equal(tracker.getState().totalErrors, 0);
});

test("invalid observation window is rejected", () => {
  assert.throws(
    () => createErrorTracker({ windowMs: -1 }),
    RangeError
  );
});

test("invalid error threshold is rejected", () => {
  assert.throws(
    () => createErrorTracker({ errorThreshold: 0 }),
    RangeError
  );
});

test("tracker instances remain independent", () => {
  const first = setup();
  const second = setup();

  first.tracker.recordValidationError();

  assert.equal(second.tracker.getState().inputErrors, 0);
});

test("event storage remains bounded", () => {
  const { tracker } = setup();

  for (let i = 0; i < 1100; i++) {
    tracker.recordFailedClick();
  }

  assert.equal(tracker.getState().failedClicks, 1000);
});
