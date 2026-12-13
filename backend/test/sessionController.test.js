import test from "node:test";
import assert from "node:assert/strict";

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
  rageClicks: 1
};

const generate = async () => ({
  valid: true,
  output: {
    componentName: "AdaptiveWizard"
  }
});

test("session starts in idle state", () => {
  const session = createAdaptiveSession({
    generate
  });

  const state = session.getState();

  assert.equal(state.lastStatus, "idle");
  assert.equal(state.totalEvents, 0);
  assert.equal(state.busy, false);
});

test("low friction continues monitoring", async () => {
  const session = createAdaptiveSession({
    generate
  });

  const result =
    await session.processTelemetry(LOW);

  assert.equal(result.status, "monitoring");
  assert.equal(result.triggered, false);
});

test("high friction triggers adaptation", async () => {
  const session = createAdaptiveSession({
    generate
  });

  const result =
    await session.processTelemetry(HIGH);

  assert.equal(result.status, "adapted");
  assert.equal(result.triggered, true);
  assert.equal(result.score, 100);
});

test("successful adaptation updates counters", async () => {
  const session = createAdaptiveSession({
    generate
  });

  await session.processTelemetry(HIGH);

  const state = session.getState();

  assert.equal(state.totalAttempts, 1);
  assert.equal(state.successfulAdaptations, 1);
  assert.equal(state.failedAdaptations, 0);
});

test("cooldown prevents repeated generation", async () => {
  let now = 0;

  const session = createAdaptiveSession({
    generate,
    clock: () => now
  });

  await session.processTelemetry(HIGH);

  now = 1000;

  const result =
    await session.processTelemetry(HIGH);

  assert.equal(result.status, "cooldown");
  assert.equal(result.triggered, false);
  assert.equal(result.remainingCooldownMs, 29000);
});

test("generation resumes after cooldown", async () => {
  let now = 0;

  const session = createAdaptiveSession({
    generate,
    clock: () => now
  });

  await session.processTelemetry(HIGH);

  now = 30000;

  const result =
    await session.processTelemetry(HIGH);

  assert.equal(result.status, "adapted");
  assert.equal(session.getState().totalAttempts, 2);
});

test("concurrent generation is prevented", async () => {
  let release;

  const session = createAdaptiveSession({
    generate: () => new Promise(resolve => {
      release = resolve;
    })
  });

  const first =
    session.processTelemetry(HIGH);

  const second =
    await session.processTelemetry(HIGH);

  assert.equal(
    second.status,
    "generation-in-progress"
  );

  release({
    valid: true,
    output: {
      componentName: "Wizard"
    }
  });

  await first;

  assert.equal(
    session.getState().totalAttempts,
    1
  );
});

test("provider failures are handled", async () => {
  const session = createAdaptiveSession({
    generate: async () => {
      throw new Error("Provider unavailable");
    }
  });

  const result =
    await session.processTelemetry(HIGH);

  assert.equal(
    result.status,
    "generation-failed"
  );

  assert.equal(
    session.getState().failedAdaptations,
    1
  );

  assert.equal(session.getState().busy, false);
});

test("validation failures are recorded", async () => {
  const session = createAdaptiveSession({
    generate: async () => ({
      valid: false,
      output: null
    })
  });

  const result =
    await session.processTelemetry(HIGH);

  assert.equal(
    result.status,
    "validation-failed"
  );

  assert.equal(
    session.getState().failedAdaptations,
    1
  );
});

test("separate sessions are independent", async () => {
  const first = createAdaptiveSession({
    generate
  });

  const second = createAdaptiveSession({
    generate
  });

  await first.processTelemetry(HIGH);

  assert.equal(
    second.getState().totalAttempts,
    0
  );

  const result =
    await second.processTelemetry(HIGH);

  assert.equal(result.status, "adapted");
});

test("closed sessions reject new telemetry", async () => {
  const session = createAdaptiveSession({
    generate
  });

  session.close();

  await assert.rejects(
    () => session.processTelemetry(HIGH),
    /Session is closed/
  );
});

test("closing during generation discards output", async () => {
  let release;

  const session = createAdaptiveSession({
    generate: () => new Promise(resolve => {
      release = resolve;
    })
  });

  const pending =
    session.processTelemetry(HIGH);

  session.close();

  release({
    valid: true,
    output: {}
  });

  const result = await pending;

  assert.equal(result.status, "closed");
  assert.equal(result.generation, null);
  assert.equal(session.getState().busy, false);
});

test("invalid generation adapter is rejected", () => {
  assert.throws(
    () => createAdaptiveSession({}),
    TypeError
  );
});

test("invalid cooldown is rejected", () => {
  assert.throws(
    () => createAdaptiveSession({
      generate,
      cooldownMs: -1
    }),
    RangeError
  );
});

test("telemetry events are counted", async () => {
  const session = createAdaptiveSession({
    generate
  });

  await session.processTelemetry(LOW);
  await session.processTelemetry(LOW);
  await session.processTelemetry(HIGH);

  assert.equal(
    session.getState().totalEvents,
    3
  );
});

test("invalid telemetry is rejected", async () => {
  const session = createAdaptiveSession({
    generate
  });

  await assert.rejects(
    () => session.processTelemetry({
      rageClicks: -5
    }),
    TypeError
  );
});