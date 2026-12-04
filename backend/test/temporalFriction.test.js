import test from "node:test";
import assert from "node:assert/strict";

import {
  createTemporalFrictionEngine
} from "../src/friction/temporalFriction.js";

import {
  createAdaptiveSession
} from "../src/friction/sessionController.js";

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

test("low friction remains inactive", () => {
  const engine = createTemporalFrictionEngine();

  const result = engine.evaluate(LOW, 0);

  assert.equal(result.rawScore, 0);
  assert.equal(result.triggerAdaptation, false);
});

test("single high spike does not trigger adaptation", () => {
  const engine = createTemporalFrictionEngine();

  const result = engine.evaluate(HIGH, 0);

  assert.equal(result.rawScore, 100);
  assert.equal(result.triggerAdaptation, false);
});

test("sustained high friction triggers adaptation", () => {
  const engine = createTemporalFrictionEngine();

  engine.evaluate(HIGH, 0);
  engine.evaluate(HIGH, 1000);

  const result = engine.evaluate(HIGH, 2000);

  assert.equal(result.triggerAdaptation, true);
  assert.equal(result.sustained, true);
});

test("active friction does not repeatedly trigger", () => {
  const engine = createTemporalFrictionEngine();

  engine.evaluate(HIGH, 0);
  engine.evaluate(HIGH, 1000);
  engine.evaluate(HIGH, 2000);

  assert.equal(
    engine.evaluate(HIGH, 3000).triggerAdaptation,
    false
  );
});

test("exponential smoothing reduces isolated spikes", () => {
  const engine = createTemporalFrictionEngine({
    alpha: 0.4
  });

  engine.evaluate(LOW, 0);

  const result = engine.evaluate(HIGH, 1000);

  assert.equal(result.smoothedScore, 40);
  assert.equal(result.triggerAdaptation, false);
});

test("recovery clears active friction state", () => {
  const engine = createTemporalFrictionEngine({
    alpha: 1
  });

  engine.evaluate(HIGH, 0);
  engine.evaluate(HIGH, 1000);
  engine.evaluate(HIGH, 2000);

  const result = engine.evaluate(LOW, 3000);

  assert.equal(result.recovered, true);
  assert.equal(result.active, false);
});

test("adaptation can trigger again after recovery", () => {
  const engine = createTemporalFrictionEngine({
    alpha: 1
  });

  engine.evaluate(HIGH, 0);
  engine.evaluate(HIGH, 1000);
  engine.evaluate(HIGH, 2000);
  engine.evaluate(LOW, 3000);

  engine.evaluate(HIGH, 4000);
  engine.evaluate(HIGH, 5000);

  assert.equal(
    engine.evaluate(HIGH, 6000).triggerAdaptation,
    true
  );
});

test("duplicate timestamps cannot inflate sample count", () => {
  const engine = createTemporalFrictionEngine();

  for (let i = 0; i < 100; i++) {
    engine.evaluate(HIGH, 0);
  }

  assert.equal(engine.getState().samples, 1);
  assert.equal(engine.getState().active, false);
});

test("rapid samples cannot bypass duration requirement", () => {
  const engine = createTemporalFrictionEngine();

  engine.evaluate(HIGH, 0);
  engine.evaluate(HIGH, 1);

  assert.equal(
    engine.evaluate(HIGH, 2).triggerAdaptation,
    false
  );
});

test("long telemetry gaps reset historical evidence", () => {
  const engine = createTemporalFrictionEngine();

  engine.evaluate(HIGH, 0);
  engine.evaluate(HIGH, 1000);

  const result = engine.evaluate(HIGH, 20000);

  assert.equal(result.samples, 1);
  assert.equal(result.triggerAdaptation, false);
});

test("timestamps cannot move backwards", () => {
  const engine = createTemporalFrictionEngine();

  engine.evaluate(HIGH, 1000);

  assert.throws(() => engine.evaluate(HIGH, 500));
});

test("invalid alpha is rejected", () => {
  assert.throws(() =>
    createTemporalFrictionEngine({ alpha: 2 })
  );
});

test("invalid hysteresis thresholds are rejected", () => {
  assert.throws(() =>
    createTemporalFrictionEngine({
      threshold: 65,
      recoveryThreshold: 80
    })
  );
});

test("invalid sample requirements are rejected", () => {
  assert.throws(() =>
    createTemporalFrictionEngine({
      requiredSamples: 0
    })
  );
});

test("invalid metrics do not alter history", () => {
  const engine = createTemporalFrictionEngine();

  assert.throws(() =>
    engine.evaluate({ rageClicks: -1 }, 0)
  );

  assert.equal(engine.getState().samples, 0);
});

test("reset clears temporal history", () => {
  const engine = createTemporalFrictionEngine();

  engine.evaluate(HIGH, 0);
  engine.reset();

  assert.equal(engine.getState().samples, 0);
  assert.equal(engine.getState().active, false);
});

test("interrupted friction resets sustained evidence", () => {
  const engine = createTemporalFrictionEngine({
    alpha: 1
  });

  engine.evaluate(HIGH, 0);
  engine.evaluate(HIGH, 1000);
  engine.evaluate(LOW, 2000);

  const result = engine.evaluate(HIGH, 3000);

  assert.equal(result.consecutiveHigh, 1);
  assert.equal(result.triggerAdaptation, false);
});

test("session temporal policy prevents premature generation", async () => {
  let now = 0;
  let calls = 0;

  const session = createAdaptiveSession({
    clock: () => now,
    temporalPolicy: {},
    generate: async () => {
      calls++;
      return { valid: true, output: {} };
    }
  });

  await session.processTelemetry(HIGH);

  now = 1000;
  await session.processTelemetry(HIGH);

  assert.equal(calls, 0);

  now = 2000;
  const result = await session.processTelemetry(HIGH);

  assert.equal(result.status, "adapted");
  assert.equal(calls, 1);
});

test("legacy session behavior remains compatible", async () => {
  const session = createAdaptiveSession({
    generate: async () => ({
      valid: true,
      output: {}
    })
  });

  const result = await session.processTelemetry(HIGH);

  assert.equal(result.status, "adapted");
});

test("session exposes temporal diagnostic information", async () => {
  const session = createAdaptiveSession({
    temporalPolicy: {},
    generate: async () => ({ valid: true })
  });

  const result = await session.processTelemetry(HIGH);

  assert.equal(result.temporal.rawScore, 100);
  assert.equal(result.temporal.consecutiveHigh, 1);
  assert.equal(result.triggered, false);
});
