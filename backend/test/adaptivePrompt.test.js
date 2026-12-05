import test from "node:test";
import assert from "node:assert/strict";

import {
  buildAdaptivePrompt,
  generateAdaptiveUI
} from "../src/friction/adaptivePrompt.js";

const HIGH_FRICTION = {
  rageClicks: 5,
  hesitationMs: 15000,
  erraticMovements: 10,
  inputErrors: 5
};

test("low friction does not generate a prompt", () => {
  const result = buildAdaptivePrompt({});

  assert.equal(result.shouldGenerate, false);
  assert.equal(result.prompt, null);
});

test("high friction generates adaptive prompt", () => {
  const result = buildAdaptivePrompt(
    HIGH_FRICTION
  );

  assert.equal(result.shouldGenerate, true);
  assert.equal(result.score, 100);
  assert.equal(typeof result.prompt, "string");
});

test("financial form is default context", () => {
  const result = buildAdaptivePrompt(
    HIGH_FRICTION
  );

  assert.equal(
    result.interfaceType,
    "financial-form"
  );
});

test("custom supported interface is accepted", () => {
  const result = buildAdaptivePrompt(
    HIGH_FRICTION,
    { interfaceType: "dashboard" }
  );

  assert.equal(result.interfaceType, "dashboard");
  assert.match(result.prompt, /dashboard/);
});

test("unsupported interface is rejected", () => {
  assert.throws(
    () => buildAdaptivePrompt(
      HIGH_FRICTION,
      { interfaceType: "unknown" }
    ),
    RangeError
  );
});

test("invalid context is rejected", () => {
  assert.throws(
    () => buildAdaptivePrompt(
      HIGH_FRICTION,
      null
    ),
    TypeError
  );
});

test("rage clicks produce feedback strategy", () => {
  const result = buildAdaptivePrompt(
    HIGH_FRICTION
  );

  assert.match(
    result.prompt,
    /prevent duplicate submissions/
  );
});

test("hesitation produces step-by-step strategy", () => {
  const result = buildAdaptivePrompt(
    HIGH_FRICTION
  );

  assert.match(
    result.prompt,
    /smaller steps/
  );
});

test("erratic movements produce simplification strategy", () => {
  const result = buildAdaptivePrompt(
    HIGH_FRICTION
  );

  assert.match(
    result.prompt,
    /Reduce visual clutter/
  );
});

test("input errors produce validation strategy", () => {
  const result = buildAdaptivePrompt(
    HIGH_FRICTION
  );

  assert.match(
    result.prompt,
    /inline validation/
  );
});

test("adaptive prompt requires state preservation", () => {
  const result = buildAdaptivePrompt(
    HIGH_FRICTION
  );

  assert.equal(result.preserveState, true);

  assert.match(
    result.prompt,
    /Preserve all existing form values/
  );
});

test("adaptive prompt contains security instructions", () => {
  const result = buildAdaptivePrompt(
    HIGH_FRICTION
  );

  assert.match(
    result.prompt,
    /unsafe HTML/
  );

  assert.match(
    result.prompt,
    /approved components/
  );
});

test("raw user context is not inserted into prompt", () => {
  const result = buildAdaptivePrompt(
    HIGH_FRICTION,
    {
      interfaceType: "financial-form",
      sensitiveValue: "SECRET_TEST_VALUE"
    }
  );

  assert.doesNotMatch(
    result.prompt,
    /SECRET_TEST_VALUE/
  );
});

test("low friction does not call generation adapter", async () => {
  let called = false;

  const result = await generateAdaptiveUI(
    {},
    {},
    async () => {
      called = true;
      return { valid: true };
    }
  );

  assert.equal(called, false);
  assert.equal(result.generation, null);
});

test("high friction calls generation adapter", async () => {
  let receivedPrompt;

  const result = await generateAdaptiveUI(
    HIGH_FRICTION,
    {},
    async (prompt) => {
      receivedPrompt = prompt;

      return {
        valid: true,
        output: {
          componentName: "AdaptiveWizard"
        }
      };
    }
  );

  assert.equal(result.status, "generated");

  assert.match(
    receivedPrompt,
    /three-step wizard/
  );

  assert.equal(
    result.generation.output.componentName,
    "AdaptiveWizard"
  );
});

test("failed validation is reported", async () => {
  const result = await generateAdaptiveUI(
    HIGH_FRICTION,
    {},
    async () => ({
      valid: false,
      output: null
    })
  );

  assert.equal(
    result.status,
    "validation-failed"
  );
});

test("invalid generation adapter is rejected", async () => {
  await assert.rejects(
    () => generateAdaptiveUI(
      HIGH_FRICTION,
      {},
      null
    ),
    TypeError
  );
});

test("invalid generation response is rejected", async () => {
  await assert.rejects(
    () => generateAdaptiveUI(
      HIGH_FRICTION,
      {},
      async () => "invalid response"
    ),
    TypeError
  );
});

test("generation provider failures propagate", async () => {
  await assert.rejects(
    () => generateAdaptiveUI(
      HIGH_FRICTION,
      {},
      async () => {
        throw new Error("Provider unavailable");
      }
    ),
    /Provider unavailable/
  );
});