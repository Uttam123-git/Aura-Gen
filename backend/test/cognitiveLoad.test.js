import test from "node:test";
import assert from "node:assert/strict";

import {
  calculateCognitiveLoad,
  createFrictionEngine
} from "../src/friction/cognitiveLoad.js";

const HIGH_FRICTION = {
  rageClicks: 5,
  hesitationMs: 15000,
  erraticMovements: 10,
  inputErrors: 5
};

test("zero friction produces zero score", () => {
  const result = calculateCognitiveLoad();

  assert.equal(result.score, 0);
  assert.equal(result.level, "low");
  assert.equal(result.shouldAdapt, false);
});

test("rage clicks contribute to cognitive load", () => {
  const result = calculateCognitiveLoad({
    rageClicks: 5
  });

  assert.equal(result.score, 35);
  assert.equal(result.level, "moderate");
});

test("hesitation contributes to cognitive load", () => {
  const result = calculateCognitiveLoad({
    hesitationMs: 15000
  });

  assert.equal(result.score, 25);
});

test("erratic movements contribute to load", () => {
  const result = calculateCognitiveLoad({
    erraticMovements: 10
  });

  assert.equal(result.score, 20);
});

test("input errors contribute to load", () => {
  const result = calculateCognitiveLoad({
    inputErrors: 5
  });

  assert.equal(result.score, 20);
});

test("combined friction triggers adaptation", () => {
  const result = calculateCognitiveLoad({
    rageClicks: 5,
    hesitationMs: 15000,
    inputErrors: 2
  });

  assert.equal(result.score, 68);
  assert.equal(result.level, "high");
  assert.equal(result.shouldAdapt, true);
});

test("maximum friction produces critical score", () => {
  const result = calculateCognitiveLoad(HIGH_FRICTION);

  assert.equal(result.score, 100);
  assert.equal(result.level, "critical");
});

test("score cannot exceed 100", () => {
  const result = calculateCognitiveLoad({
    rageClicks: 100,
    hesitationMs: 100000,
    erraticMovements: 100,
    inputErrors: 100
  });

  assert.equal(result.score, 100);
});

test("negative metrics are rejected", () => {
  assert.throws(
    () => calculateCognitiveLoad({ rageClicks: -1 }),
    TypeError
  );
});

test("invalid metric types are rejected", () => {
  for (const value of ["5", NaN, Infinity]) {
    assert.throws(
      () => calculateCognitiveLoad({
        rageClicks: value
      }),
      TypeError
    );
  }
});

test("dominant friction factor is identified", () => {
  const result = calculateCognitiveLoad({
    rageClicks: 5,
    inputErrors: 1
  });

  assert.equal(
    result.dominantFactors[0],
    "rageClicks"
  );
});

test("first high friction event triggers adaptation", () => {
  const engine = createFrictionEngine();

  const result = engine.evaluate(HIGH_FRICTION, 0);

  assert.equal(result.triggerAdaptation, true);
});

test("cooldown prevents repeated adaptation", () => {
  const engine = createFrictionEngine({
    cooldownMs: 30000
  });

  engine.evaluate(HIGH_FRICTION, 0);

  const result = engine.evaluate(
    HIGH_FRICTION,
    1000
  );

  assert.equal(result.triggerAdaptation, false);
  assert.equal(result.cooldownActive, true);
  assert.equal(result.remainingCooldownMs, 29000);
});

test("adaptation resumes after cooldown", () => {
  const engine = createFrictionEngine({
    cooldownMs: 30000
  });

  engine.evaluate(HIGH_FRICTION, 0);

  const result = engine.evaluate(
    HIGH_FRICTION,
    30000
  );

  assert.equal(result.triggerAdaptation, true);
});

test("reset clears adaptation cooldown", () => {
  const engine = createFrictionEngine();

  engine.evaluate(HIGH_FRICTION, 0);
  engine.reset();

  const result = engine.evaluate(HIGH_FRICTION, 1);

  assert.equal(result.triggerAdaptation, true);
});

test("backwards timestamps are rejected", () => {
  const engine = createFrictionEngine();

  engine.evaluate({}, 1000);

  assert.throws(
    () => engine.evaluate({}, 500),
    RangeError
  );
});

test("low friction does not trigger adaptation", () => {
  const engine = createFrictionEngine();

  const result = engine.evaluate({
    rageClicks: 1
  });

  assert.equal(result.triggerAdaptation, false);
});

test("separate engines maintain independent cooldowns", () => {
  const first = createFrictionEngine();
  const second = createFrictionEngine();

  first.evaluate(HIGH_FRICTION, 0);

  const result = second.evaluate(
    HIGH_FRICTION,
    1000
  );

  assert.equal(result.triggerAdaptation, true);
});