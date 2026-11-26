import test from "node:test";
import assert from "node:assert/strict";

import {
  createFrictionView,
  appendScore,
  summarizeHistory
} from "../src/friction/frictionView.mjs";

const result = {
  score: 75,
  level: "high",
  shouldAdapt: true,
  status: "generation-in-progress"
};

test("disconnected state has no score", () => {
  assert.equal(
    createFrictionView(result, "disconnected").score,
    null
  );
});

test("missing server response is unavailable", () => {
  assert.equal(
    createFrictionView(null, "connected").available,
    false
  );
});

test("valid backend score is preserved", () => {
  assert.equal(
    createFrictionView(result, "connected").score,
    75
  );
});

test("high friction label is resolved", () => {
  assert.equal(
    createFrictionView(result, "connected").label,
    "High friction"
  );
});

test("adaptation recommendation is preserved", () => {
  assert.equal(
    createFrictionView(result, "connected").shouldAdapt,
    true
  );
});

test("generation status is displayed", () => {
  assert.equal(
    createFrictionView(result, "connected").status,
    "Generating adaptive interface"
  );
});

test("cooldown milliseconds become seconds", () => {
  const view = createFrictionView({
    ...result,
    status: "cooldown",
    remainingCooldownMs: 10500
  }, "connected");

  assert.equal(view.cooldownSeconds, 11);
});

test("negative score is rejected", () => {
  assert.equal(
    createFrictionView({
      ...result,
      score: -1
    }, "connected").available,
    false
  );
});

test("score above one hundred is rejected", () => {
  assert.equal(
    createFrictionView({
      ...result,
      score: 101
    }, "connected").available,
    false
  );
});

test("unknown severity is rejected", () => {
  assert.equal(
    createFrictionView({
      ...result,
      level: "invalid"
    }, "connected").available,
    false
  );
});

test("inherited severity names are rejected", () => {
  assert.equal(
    createFrictionView({
      ...result,
      level: "constructor"
    }, "connected").available,
    false
  );
});

test("unknown backend status has safe fallback", () => {
  assert.equal(
    createFrictionView({
      ...result,
      status: "unknown"
    }, "connected").status,
    "Receiving telemetry"
  );
});

test("history appends valid score", () => {
  assert.deepEqual(
    appendScore([], 50, 1000),
    [{ score: 50, timestamp: 1000 }]
  );
});

test("history is immutable", () => {
  const history = [];

  appendScore(history, 50, 1000);

  assert.equal(history.length, 0);
});

test("history retains only latest samples", () => {
  let history = [];

  for (let i = 0; i < 50; i++) {
    history = appendScore(history, i, i * 1000);
  }

  assert.equal(history.length, 30);
  assert.equal(history[0].score, 20);
  assert.equal(history.at(-1).score, 49);
});

test("invalid history score is ignored", () => {
  assert.deepEqual(
    appendScore([], Infinity, 1000),
    []
  );
});

test("empty history has unavailable statistics", () => {
  assert.deepEqual(summarizeHistory([]), {
    average: null,
    peak: null,
    samples: 0
  });
});

test("history calculates average and peak", () => {
  const history = [
    { score: 20, timestamp: 1000 },
    { score: 50, timestamp: 2000 },
    { score: 80, timestamp: 3000 }
  ];

  assert.deepEqual(summarizeHistory(history), {
    average: 50,
    peak: 80,
    samples: 3
  });
});
