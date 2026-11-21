import test from "node:test";
import assert from "node:assert/strict";

import { createTelemetryCollector }
  from "../src/telemetry/collector.mjs";

function setup(options = {}) {
  let now = 0;

  const collector = createTelemetryCollector({
    ...options,
    clock: () => now
  });

  return {
    collector,
    advance(ms) {
      now += ms;
    }
  };
}

test("initial telemetry contains zero metrics", () => {
  const { collector } = setup();

  assert.deepEqual(collector.snapshot(), {
    rageClicks: 0,
    hesitationMs: 0,
    erraticMovements: 0,
    inputErrors: 0
  });
});

test("rage clicks are aggregated", () => {
  const { collector, advance } = setup();

  collector.click(100, 100, "submit");
  advance(100);

  collector.click(100, 100, "submit");
  advance(100);

  collector.click(100, 100, "submit");

  assert.equal(collector.snapshot().rageClicks, 1);
});

test("erratic movements are aggregated", () => {
  const { collector, advance } = setup();

  collector.move(0, 0);
  advance(50);

  collector.move(100, 0);
  advance(50);

  collector.move(0, 0);

  assert.equal(
    collector.snapshot().erraticMovements,
    1
  );
});

test("hesitation duration is included", () => {
  const { collector, advance } = setup();

  collector.focus();
  advance(5000);

  assert.equal(
    collector.snapshot().hesitationMs,
    5000
  );
});

test("activity clears current hesitation", () => {
  const { collector, advance } = setup();

  collector.focus();
  advance(5000);
  collector.activity();

  assert.equal(
    collector.snapshot().hesitationMs,
    0
  );
});

test("validation errors are included", () => {
  const { collector } = setup();

  collector.validationError();
  collector.validationError();

  assert.equal(collector.snapshot().inputErrors, 2);
});

test("failed clicks contribute to error metrics", () => {
  const { collector } = setup();

  collector.validationError();
  collector.failedClick();

  assert.equal(collector.snapshot().inputErrors, 2);
});

test("successful interactions do not increase errors", () => {
  const { collector } = setup();

  collector.successfulClick();
  collector.validInput();

  assert.equal(collector.snapshot().inputErrors, 0);
});

test("all behavioral signals can coexist", () => {
  const { collector, advance } = setup();

  collector.click(100, 100, "submit");
  advance(100);

  collector.click(100, 100, "submit");
  advance(100);

  collector.click(100, 100, "submit");

  collector.move(0, 0);
  advance(50);

  collector.move(100, 0);
  advance(50);

  collector.move(0, 0);

  collector.validationError();
  collector.focus();

  advance(5000);

  assert.deepEqual(collector.snapshot(), {
    rageClicks: 1,
    hesitationMs: 5000,
    erraticMovements: 1,
    inputErrors: 1
  });
});

test("expired rage events are removed", () => {
  const { collector, advance } = setup();

  collector.click(100, 100, "submit");
  advance(100);

  collector.click(100, 100, "submit");
  advance(100);

  collector.click(100, 100, "submit");

  advance(31000);

  assert.equal(collector.snapshot().rageClicks, 0);
});

test("expired movement events are removed", () => {
  const { collector, advance } = setup();

  collector.move(0, 0);
  advance(50);

  collector.move(100, 0);
  advance(50);

  collector.move(0, 0);

  advance(31000);

  assert.equal(
    collector.snapshot().erraticMovements,
    0
  );
});

test("expired validation errors are removed", () => {
  const { collector, advance } = setup();

  collector.validationError();
  advance(31000);

  assert.equal(collector.snapshot().inputErrors, 0);
});

test("pause prevents new telemetry collection", () => {
  const { collector } = setup();

  collector.pause();
  collector.validationError();
  collector.failedClick();

  assert.equal(collector.snapshot().inputErrors, 0);
});

test("resume restores telemetry collection", () => {
  const { collector } = setup();

  collector.pause();
  collector.resume();
  collector.validationError();

  assert.equal(collector.snapshot().inputErrors, 1);
});

test("reset clears every behavioral signal", () => {
  const { collector, advance } = setup();

  collector.validationError();
  collector.focus();

  advance(5000);
  collector.reset();

  assert.deepEqual(collector.snapshot(), {
    rageClicks: 0,
    hesitationMs: 0,
    erraticMovements: 0,
    inputErrors: 0
  });
});

test("diagnostics expose tracker statistics", () => {
  const { collector } = setup();

  collector.failedClick();
  collector.successfulClick();

  const diagnostics = collector.getDiagnostics();

  assert.equal(
    diagnostics.errors.clickErrorRate,
    0.5
  );
});

test("snapshot contains only approved telemetry fields", () => {
  const { collector } = setup();

  assert.deepEqual(
    Object.keys(collector.snapshot()).sort(),
    [
      "rageClicks",
      "hesitationMs",
      "erraticMovements",
      "inputErrors"
    ].sort()
  );
});

test("collector instances are independent", () => {
  const first = setup();
  const second = setup();

  first.collector.validationError();

  assert.equal(
    second.collector.snapshot().inputErrors,
    0
  );
});

test("invalid observation window is rejected", () => {
  assert.throws(
    () => createTelemetryCollector({
      windowMs: -1
    }),
    RangeError
  );
});

test("invalid clock is rejected", () => {
  assert.throws(
    () => createTelemetryCollector({
      clock: null
    }),
    TypeError
  );
});
