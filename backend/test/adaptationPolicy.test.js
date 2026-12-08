import test from "node:test";
import assert from "node:assert/strict";

import {
  selectAdaptationStrategy,
  createAdaptationPolicy
} from "../src/friction/adaptationPolicy.js";

import {
  createAdaptiveSession
} from "../src/friction/sessionController.js";

import {
  buildAdaptivePrompt
} from "../src/friction/adaptivePrompt.js";

const HIGH = {
  rageClicks: 5,
  hesitationMs: 15000,
  erraticMovements: 10,
  inputErrors: 5
};

const evidence = {
  score: 90,
  dominantSection: "loan"
};

test("low friction selects monitoring", () => {
  assert.equal(
    selectAdaptationStrategy({ score: 10 }).strategy,
    "monitor"
  );
});

test("moderate friction selects contextual assistance", () => {
  const result = selectAdaptationStrategy({
    score: 45
  });

  assert.equal(result.strategy, "contextual-assistance");
  assert.equal(result.shouldGenerate, false);
});

test("high friction selects targeted wizard", () => {
  const result = selectAdaptationStrategy({
    score: 75,
    dominantSection: "loan"
  });

  assert.equal(result.strategy, "targeted-wizard");
  assert.equal(result.targetSection, "loan");
});

test("high friction without context selects guided wizard", () => {
  assert.equal(
    selectAdaptationStrategy({ score: 75 }).strategy,
    "guided-wizard"
  );
});

test("critical friction selects conversational wizard", () => {
  const result = selectAdaptationStrategy(evidence);

  assert.equal(result.strategy, "conversational-wizard");
  assert.equal(result.helpMode, "detailed");
});

test("unknown section identifiers are discarded", () => {
  assert.equal(
    selectAdaptationStrategy({
      score: 90,
      dominantSection: "__proto__"
    }).targetSection,
    null
  );
});

test("invalid scores cannot trigger generation", () => {
  for (const score of [NaN, Infinity, -1, "90"]) {
    assert.equal(
      selectAdaptationStrategy({ score }).shouldGenerate,
      false
    );
  }
});

test("adaptation always requires consent", () => {
  assert.equal(
    selectAdaptationStrategy(evidence).requiresConsent,
    true
  );
});

test("adaptation always preserves state", () => {
  assert.equal(
    selectAdaptationStrategy(evidence).preserveState,
    true
  );
});

test("eligible generation can begin", () => {
  const policy = createAdaptationPolicy();

  assert.equal(policy.begin(evidence).allowed, true);
  assert.equal(policy.getState().attempts, 1);
});

test("parallel generation is prevented", () => {
  const policy = createAdaptationPolicy();

  policy.begin(evidence);

  assert.equal(
    policy.begin(evidence).reason,
    "generation-pending"
  );

  assert.equal(policy.getState().attempts, 1);
});

test("cooldown prevents immediate regeneration", () => {
  let now = 0;

  const policy = createAdaptationPolicy({
    clock: () => now
  });

  policy.begin(evidence);
  policy.finish();

  now = 1000;

  assert.equal(
    policy.evaluate(evidence).reason,
    "cooldown"
  );
});

test("generation resumes after cooldown", () => {
  let now = 0;

  const policy = createAdaptationPolicy({
    clock: () => now
  });

  policy.begin(evidence);
  policy.finish();

  now = 30000;

  assert.equal(policy.evaluate(evidence).allowed, true);
});

test("attempt budget cannot be exceeded", () => {
  const policy = createAdaptationPolicy({
    maxAttempts: 2,
    cooldownMs: 0
  });

  policy.begin(evidence);
  policy.finish();

  policy.begin(evidence);
  policy.finish();

  assert.equal(
    policy.begin(evidence).reason,
    "attempt-limit"
  );

  assert.equal(policy.getState().attempts, 2);
});

test("accepted adaptation blocks further generation", () => {
  const policy = createAdaptationPolicy();

  policy.begin(evidence);
  policy.accept();

  assert.equal(
    policy.evaluate(evidence).reason,
    "already-adapted"
  );
});

test("restoration preserves consumed attempt budget", () => {
  const policy = createAdaptationPolicy({
    cooldownMs: 0
  });

  policy.begin(evidence);
  policy.accept();
  policy.restore();

  assert.equal(policy.getState().attempts, 1);
  assert.equal(policy.getState().accepted, false);
  assert.equal(policy.evaluate(evidence).allowed, true);
});

test("closed sessions cannot generate", () => {
  const policy = createAdaptationPolicy();

  policy.close();

  assert.equal(
    policy.begin(evidence).reason,
    "closed"
  );
});

test("low friction does not consume attempts", () => {
  const policy = createAdaptationPolicy();

  policy.begin({ score: 20 });

  assert.equal(policy.getState().attempts, 0);
});

test("invalid attempt limits are rejected", () => {
  assert.throws(() =>
    createAdaptationPolicy({ maxAttempts: 0 })
  );
});

test("invalid cooldown is rejected", () => {
  assert.throws(() =>
    createAdaptationPolicy({ cooldownMs: -1 })
  );
});

test("session generation budget is enforced", async () => {
  let calls = 0;

  const session = createAdaptiveSession({
    cooldownMs: 0,
    maxAttempts: 2,

    generate: async () => {
      calls++;

      return {
        valid: true,
        output: {}
      };
    }
  });

  await session.processTelemetry(HIGH);
  await session.processTelemetry(HIGH);

  const blocked = await session.processTelemetry(HIGH);

  assert.equal(calls, 2);
  assert.equal(blocked.triggered, false);
  assert.equal(blocked.policy.reason, "attempt-limit");
});

test("failed generation consumes attempt budget", async () => {
  const session = createAdaptiveSession({
    cooldownMs: 0,
    maxAttempts: 1,

    generate: async () => {
      throw new Error("Simulated provider failure");
    }
  });

  const failed = await session.processTelemetry(HIGH);

  assert.equal(failed.status, "generation-failed");

  const blocked = await session.processTelemetry(HIGH);

  assert.equal(blocked.triggered, false);
  assert.equal(blocked.policy.reason, "attempt-limit");
});

test("session exposes adaptation budget diagnostics", async () => {
  const session = createAdaptiveSession({
    generate: async () => ({
      valid: true,
      output: {}
    })
  });

  await session.processTelemetry(HIGH);

  const state = session.getState();

  assert.equal(state.policy.attempts, 1);
  assert.equal(state.policy.remainingAttempts, 2);
  assert.equal(state.policy.pending, false);
});

test("adaptive prompt includes selected strategy", () => {
  const result = buildAdaptivePrompt(HIGH, {
    frictionContext: {
      dominantSection: "loan"
    }
  });

  assert.match(
    result.prompt,
    /Selected adaptation strategy: conversational-wizard/
  );

  assert.equal(
    result.adaptationStrategy.targetSection,
    "loan"
  );
});
