import test from "node:test";
import assert from "node:assert/strict";

import { createRageClickDetector }
  from "../src/telemetry/rageClick.mjs";

function click(detector, time, x = 100, target = "submit") {
  return detector.record({
    x,
    y: 100,
    target,
    time
  });
}

test("single click is not rage clicking", () => {
  const detector = createRageClickDetector();

  assert.equal(click(detector, 0), false);
});

test("three rapid clicks trigger detection", () => {
  const detector = createRageClickDetector();

  assert.equal(click(detector, 0), false);
  assert.equal(click(detector, 200), false);
  assert.equal(click(detector, 400), true);
});

test("slow clicks do not trigger detection", () => {
  const detector = createRageClickDetector();

  click(detector, 0);
  click(detector, 1500);

  assert.equal(click(detector, 3000), false);
});

test("distant clicks do not trigger detection", () => {
  const detector = createRageClickDetector();

  click(detector, 0, 100);
  click(detector, 100, 200);

  assert.equal(click(detector, 200, 300), false);
});

test("different targets do not trigger detection", () => {
  const detector = createRageClickDetector();

  click(detector, 0, 100, "submit");
  click(detector, 100, 100, "cancel");

  assert.equal(
    click(detector, 200, 100, "next"),
    false
  );
});

test("detection counter is updated", () => {
  const detector = createRageClickDetector();

  click(detector, 0);
  click(detector, 100);
  click(detector, 200);

  assert.equal(detector.getState().detections, 1);
  assert.equal(detector.getState().pendingClicks, 0);
});

test("reset clears detection history", () => {
  const detector = createRageClickDetector();

  click(detector, 0);
  click(detector, 100);

  detector.reset();

  assert.equal(click(detector, 200), false);
  assert.equal(detector.getState().detections, 0);
});

test("custom threshold is supported", () => {
  const detector = createRageClickDetector({
    threshold: 2
  });

  assert.equal(click(detector, 0), false);
  assert.equal(click(detector, 100), true);
});

test("invalid threshold is rejected", () => {
  assert.throws(
    () => createRageClickDetector({ threshold: 1 }),
    RangeError
  );
});

test("backward timestamps are rejected", () => {
  const detector = createRageClickDetector();

  click(detector, 100);

  assert.throws(
    () => click(detector, 50),
    RangeError
  );
});

test("detector instances are independent", () => {
  const first = createRageClickDetector();
  const second = createRageClickDetector();

  click(first, 0);
  click(first, 100);

  assert.equal(click(second, 200), false);
});

test("invalid coordinates are rejected", () => {
  const detector = createRageClickDetector();

  assert.throws(
    () => click(detector, 0, NaN),
    TypeError
  );
});
