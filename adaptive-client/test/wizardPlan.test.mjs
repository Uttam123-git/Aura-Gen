import test from "node:test";
import assert from "node:assert/strict";

import {
  normalizeWizardPlan,
  applyWizardPlan
} from "../src/wizard/wizardPlan.mjs";

import {
  wizardQuestions,
  createWizardState,
  wizardReducer,
  getCurrentQuestion,
  REVIEW_INDEX
} from "../src/wizard/wizardState.mjs";

import {
  createInitialValues,
  financialFields
} from "../src/financial/formSchema.mjs";

const order = financialFields.map(field => field.name);

const personalized = {
  order: [...order].reverse(),
  helpMode: "detailed"
};

test("missing plan uses trusted default", () => {
  const plan = normalizeWizardPlan(null);

  assert.equal(plan.personalized, false);
  assert.deepEqual(plan.order, order);
});

test("valid plan enables personalization", () => {
  assert.equal(
    normalizeWizardPlan(personalized).personalized,
    true
  );
});

test("incomplete plan falls back safely", () => {
  const plan = normalizeWizardPlan({
    order: ["age"],
    helpMode: "standard"
  });

  assert.deepEqual(plan.order, order);
});

test("AI controls question ordering", () => {
  const questions = applyWizardPlan(
    wizardQuestions,
    personalized
  );

  assert.equal(
    questions[0].name,
    "processingPriority"
  );
});

test("all required questions remain available", () => {
  const questions = applyWizardPlan(
    wizardQuestions,
    personalized
  );

  assert.equal(questions.length, order.length);

  assert.deepEqual(
    questions.map(q => q.name).sort(),
    [...order].sort()
  );
});

test("detailed help preserves validation limits", () => {
  const questions = applyWizardPlan(
    wizardQuestions,
    personalized
  );

  const age = questions.find(q => q.name === "age");

  assert.equal(age.min, 18);
  assert.equal(age.max, 100);
  assert.match(age.help, /Minimum: 18/);
});

test("concise mode changes presentation only", () => {
  const questions = applyWizardPlan(
    wizardQuestions,
    {
      order,
      helpMode: "concise"
    }
  );

  const age = questions.find(q => q.name === "age");

  assert.equal(age.help, "Enter your answer.");
  assert.equal(age.min, 18);
});

test("personalized wizard resumes first unanswered question", () => {
  const values = createInitialValues();

  values.processingPriority = "Standard";

  const state = createWizardState(
    values,
    personalized
  );

  const questions = applyWizardPlan(
    wizardQuestions,
    personalized
  );

  assert.equal(
    getCurrentQuestion(state.index, questions).name,
    "contactMethod"
  );
});

test("navigation validates the reordered question", () => {
  const questions = applyWizardPlan(
    wizardQuestions,
    personalized
  );

  const state = wizardReducer(
    { index: 0, error: null },
    {
      type: "NEXT",
      values: createInitialValues()
    },
    questions
  );

  assert.equal(state.index, 0);
  assert.ok(state.error);
});

test("valid answer advances personalized navigation", () => {
  const questions = applyWizardPlan(
    wizardQuestions,
    personalized
  );

  const values = createInitialValues();

  values.processingPriority = "Standard";

  const state = wizardReducer(
    { index: 0, error: null },
    { type: "NEXT", values },
    questions
  );

  assert.equal(state.index, 1);
});

test("edit navigation follows personalized ordering", () => {
  const questions = applyWizardPlan(
    wizardQuestions,
    personalized
  );

  const state = wizardReducer(
    { index: REVIEW_INDEX, error: null },
    { type: "EDIT", name: "processingPriority" },
    questions
  );

  assert.equal(state.index, 0);
});

test("incomplete application cannot bypass review", () => {
  const questions = applyWizardPlan(
    wizardQuestions,
    personalized
  );

  const state = wizardReducer(
    { index: REVIEW_INDEX, error: null },
    {
      type: "REVIEW",
      values: createInitialValues()
    },
    questions
  );

  assert.notEqual(state.index, REVIEW_INDEX);
});

test("personalization does not modify financial answers", () => {
  const values = createInitialValues();

  values.monthlyIncome = "25000";

  const original = { ...values };

  createWizardState(values, personalized);

  assert.deepEqual(values, original);
});

test("invalid field identifiers cannot enter wizard", () => {
  const invalid = [...order];
  invalid[0] = "__proto__";

  const plan = normalizeWizardPlan({
    order: invalid,
    helpMode: "standard"
  });

  assert.equal(plan.personalized, false);
  assert.deepEqual(plan.order, order);
});
