import test from "node:test";
import assert from "node:assert/strict";

import {
  createGenerationBudget,
  GenerationLimitError
} from "../src/security/generationBudget.js";

test("generation succeeds within budget", async () => {
  const budget = createGenerationBudget();

  assert.equal(
    await budget.execute(async () => "success"),
    "success"
  );
});

test("successful generation is counted", async () => {
  const budget = createGenerationBudget();

  await budget.execute(async () => true);

  assert.equal(budget.getState().completed, 1);
  assert.equal(budget.getState().active, 0);
});

test("concurrency limit is enforced", async () => {
  const budget = createGenerationBudget({
    maxConcurrent: 1
  });

  let release;

  const pending = budget.execute(
    () => new Promise(resolve => {
      release = resolve;
    })
  );

  try {
    await assert.rejects(
      () => budget.execute(async () => true),
      error =>
        error instanceof GenerationLimitError &&
        error.code === "CONCURRENCY_LIMIT"
    );
  } finally {
    release(true);
    await pending;
  }
});

test("request budget is enforced", async () => {
  const budget = createGenerationBudget({
    maxRequests: 2
  });

  await budget.execute(async () => true);
  await budget.execute(async () => true);

  await assert.rejects(
    () => budget.execute(async () => true),
    error =>
      error.code === "REQUEST_BUDGET_EXHAUSTED"
  );
});

test("budget recovers after time window", async () => {
  let now = 0;

  const budget = createGenerationBudget({
    maxRequests: 1,
    windowMs: 1000,
    clock: () => now
  });

  await budget.execute(async () => true);

  now = 1000;

  assert.equal(
    await budget.execute(async () => "recovered"),
    "recovered"
  );
});

test("failed requests consume budget", async () => {
  const budget = createGenerationBudget({
    maxRequests: 1
  });

  await assert.rejects(
    () => budget.execute(async () => {
      throw new Error("Provider failure");
    })
  );

  assert.equal(
    budget.getState().remainingRequests,
    0
  );
});

test("failed requests release concurrency slots", async () => {
  const budget = createGenerationBudget({
    maxConcurrent: 1
  });

  await assert.rejects(
    () => budget.execute(async () => {
      throw new Error("Failure");
    })
  );

  assert.equal(budget.getState().active, 0);

  assert.equal(
    await budget.execute(async () => true),
    true
  );
});

test("synchronous provider errors are handled", async () => {
  const budget = createGenerationBudget();

  await assert.rejects(
    () => budget.execute(() => {
      throw new Error("Failure");
    })
  );

  assert.equal(budget.getState().active, 0);
  assert.equal(budget.getState().failed, 1);
});

test("rejected requests are counted", async () => {
  const budget = createGenerationBudget({
    maxRequests: 1
  });

  await budget.execute(async () => true);

  await assert.rejects(
    () => budget.execute(async () => true)
  );

  assert.equal(budget.getState().rejected, 1);
});

test("rejected operations are never executed", async () => {
  const budget = createGenerationBudget({
    maxRequests: 1
  });

  let calls = 0;

  await budget.execute(async () => calls++);

  await assert.rejects(
    () => budget.execute(async () => calls++)
  );

  assert.equal(calls, 1);
});

test("invalid budget configuration is rejected", () => {
  for (const options of [
    { maxConcurrent: 0 },
    { maxRequests: -1 },
    { windowMs: Infinity },
    { maxRequests: 1.5 }
  ]) {
    assert.throws(() =>
      createGenerationBudget(options)
    );
  }
});

test("invalid operation is rejected", async () => {
  const budget = createGenerationBudget();

  await assert.rejects(
    () => budget.execute(null),
    TypeError
  );
});
