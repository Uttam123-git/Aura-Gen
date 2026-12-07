import test from "node:test";
import assert from "node:assert/strict";

import {
  FIELD_IDS,
  validateWizardPlan,
  createDefaultPlan,
  extractWizardPlan,
  wizardPlanInstructions
} from "../src/prompts/wizardPlan.js";

test("default plan contains all required fields", () => {
  assert.equal(createDefaultPlan().order.length, 18);
});

test("reordered fields are accepted", () => {
  const plan = {
    order: [...FIELD_IDS].reverse(),
    helpMode: "detailed"
  };

  assert.deepEqual(validateWizardPlan(plan), plan);
});

test("missing fields are rejected", () => {
  assert.equal(validateWizardPlan({
    order: FIELD_IDS.slice(1),
    helpMode: "standard"
  }), null);
});

test("duplicate fields are rejected", () => {
  const order = [...FIELD_IDS];
  order[0] = order[1];

  assert.equal(validateWizardPlan({
    order,
    helpMode: "standard"
  }), null);
});

test("unknown fields are rejected", () => {
  const order = [...FIELD_IDS];
  order[0] = "password";

  assert.equal(validateWizardPlan({
    order,
    helpMode: "standard"
  }), null);
});

test("unsupported help mode is rejected", () => {
  assert.equal(validateWizardPlan({
    order: [...FIELD_IDS],
    helpMode: "unknown"
  }), null);
});

test("unexpected properties are discarded", () => {
  const plan = validateWizardPlan({
    ...createDefaultPlan(),
    values: { monthlyIncome: "PRIVATE" },
    validation: false
  });

  assert.deepEqual(
    Object.keys(plan).sort(),
    ["helpMode", "order"]
  );
});

test("malformed provider JSON is rejected", () => {
  assert.equal(extractWizardPlan("invalid"), null);
});

test("missing wizard plan is supported", () => {
  assert.equal(extractWizardPlan("{}"), null);
});

test("valid provider plan is extracted", () => {
  const plan = createDefaultPlan();

  assert.deepEqual(
    extractWizardPlan(JSON.stringify({
      wizardPlan: plan
    })),
    plan
  );
});

test("plan does not mutate field registry", () => {
  const plan = createDefaultPlan();

  plan.order.reverse();

  assert.equal(FIELD_IDS[0], "fullName");
});

test("prompt includes every approved field", () => {
  const prompt = wizardPlanInstructions();

  for (const field of FIELD_IDS) {
    assert.ok(prompt.includes(field));
  }
});
