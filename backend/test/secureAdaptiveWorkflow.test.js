import test from "node:test";
import assert from "node:assert/strict";

import {
  generateSecureAdaptiveUI
} from "../src/prompts/secureAdaptiveWorkflow.js";

const REQUEST =
  "Simplify the loan application using accessible guidance.";

const SAFE = JSON.stringify({
  componentName: "FinancialGuidance",
  explanation: "Simplified financial guidance",
  code: `export default function FinancialGuidance() {
    return (
      <section>
        <h2>Loan application</h2>
        <p>Complete one question at a time.</p>
      </section>
    );
  }`
});

const UNSAFE = JSON.stringify({
  componentName: "FinancialGuidance",
  explanation: "Invalid security test fixture",
  code: `export default function FinancialGuidance() {
    return <section>{fetch("/test")}</section>;
  }`
});

test("valid generation compiles immediately", async () => {
  const result = await generateSecureAdaptiveUI(
    REQUEST,
    async () => SAFE
  );

  assert.equal(result.valid, true);
  assert.equal(result.attempts.length, 1);
  assert.ok(result.output.compiled);
  assert.equal(result.metadata.repaired, false);
});

test("unsafe generation can be repaired", async () => {
  let calls = 0;

  const result = await generateSecureAdaptiveUI(
    REQUEST,
    async () => {
      calls++;
      return calls === 1 ? UNSAFE : SAFE;
    }
  );

  assert.equal(result.valid, true);
  assert.equal(calls, 2);
  assert.equal(result.attempts[0].valid, false);
  assert.equal(result.attempts[1].valid, true);
  assert.equal(result.metadata.repaired, true);
});

test("repeated unsafe generation fails closed", async () => {
  let calls = 0;

  const result = await generateSecureAdaptiveUI(
    REQUEST,
    async () => {
      calls++;
      return UNSAFE;
    }
  );

  assert.equal(calls, 3);
  assert.equal(result.valid, false);
  assert.equal(result.output, null);
});

test("malformed JSON can be repaired", async () => {
  let calls = 0;

  const result = await generateSecureAdaptiveUI(
    REQUEST,
    async () => {
      calls++;
      return calls === 1 ? "invalid-json" : SAFE;
    }
  );

  assert.equal(result.valid, true);
  assert.equal(calls, 2);
});

test("oversized output can be repaired", async () => {
  let calls = 0;

  const result = await generateSecureAdaptiveUI(
    REQUEST,
    async () => {
      calls++;
      return calls === 1
        ? "x".repeat(100001)
        : SAFE;
    }
  );

  assert.equal(result.valid, true);

  assert.equal(
    result.attempts[0].diagnostics[0].code,
    "INVALID_RESPONSE_SIZE"
  );
});

test("non-string provider output is rejected", async () => {
  const result = await generateSecureAdaptiveUI(
    REQUEST,
    async () => ({}),
    { maxRepairs: 0 }
  );

  assert.equal(result.valid, false);
  assert.equal(result.output, null);
});

test("zero repairs permits only one attempt", async () => {
  let calls = 0;

  await generateSecureAdaptiveUI(
    REQUEST,
    async () => {
      calls++;
      return UNSAFE;
    },
    { maxRepairs: 0 }
  );

  assert.equal(calls, 1);
});

test("invalid repair limits are rejected", async () => {
  await assert.rejects(() =>
    generateSecureAdaptiveUI(
      REQUEST,
      async () => SAFE,
      { maxRepairs: 100 }
    )
  );
});

test("empty requests are rejected", async () => {
  await assert.rejects(() =>
    generateSecureAdaptiveUI(
      "",
      async () => SAFE
    )
  );
});

test("missing provider is rejected", async () => {
  await assert.rejects(() =>
    generateSecureAdaptiveUI(REQUEST, null)
  );
});

test("strict requirements survive repair prompts", async () => {
  const captured = [];

  await generateSecureAdaptiveUI(
    REQUEST,
    async messages => {
      captured.push(JSON.stringify(messages));

      return captured.length === 1
        ? UNSAFE
        : SAFE;
    }
  );

  assert.equal(captured.length, 2);

  for (const messages of captured) {
    assert.match(
      messages,
      /STRICT ADAPTIVE RENDERING REQUIREMENTS/
    );
  }
});

test("provider failure propagates to session controller", async () => {
  await assert.rejects(
    () => generateSecureAdaptiveUI(
      REQUEST,
      async () => {
        throw new Error("Provider unavailable");
      }
    ),
    /Provider unavailable/
  );
});

test("generation exposes timing metadata", async () => {
  const result = await generateSecureAdaptiveUI(
    REQUEST,
    async () => SAFE
  );

  assert.equal(result.metadata.attemptCount, 1);

  assert.ok(
    Number.isFinite(result.metadata.durationMs)
  );

  assert.ok(
    result.metadata.durationMs >= 0
  );
});

test("failed generation never exposes compiled output", async () => {
  const result = await generateSecureAdaptiveUI(
    REQUEST,
    async () => UNSAFE
  );

  assert.equal(result.valid, false);
  assert.equal(result.output, null);
});
