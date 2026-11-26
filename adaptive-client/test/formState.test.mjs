import test from "node:test";
import assert from "node:assert/strict";

import {
  createFormState,
  formReducer,
  getFormSummary
} from "../src/financial/formState.mjs";

import {
  financialFields
} from "../src/financial/formSchema.mjs";

function update(state, name, value) {
  return formReducer(state, {
    type: "UPDATE_FIELD",
    name,
    value
  });
}

test("initial form state is standard", () => {
  const state = createFormState();

  assert.equal(state.mode, "standard");
  assert.equal(state.submitted, false);
  assert.equal(state.revision, 0);
});

test("field updates are immutable", () => {
  const original = createFormState();
  const next = update(original, "fullName", "Demo User");

  assert.equal(original.values.fullName, "");
  assert.equal(next.values.fullName, "Demo User");
});

test("unknown fields are rejected", () => {
  const state = createFormState();

  assert.equal(
    update(state, "unknown", "value"),
    state
  );
});

test("non-string field values are rejected", () => {
  const state = createFormState();

  assert.equal(update(state, "age", 25), state);
});

test("oversized values are rejected", () => {
  const state = createFormState();

  assert.equal(
    update(state, "fullName", "a".repeat(121)),
    state
  );
});

test("revision increments on field updates", () => {
  let state = createFormState();

  state = update(state, "age", "25");
  state = update(state, "city", "Hyderabad");

  assert.equal(state.revision, 2);
});

test("field validation records touched fields", () => {
  const state = formReducer(createFormState(), {
    type: "TOUCH_FIELD",
    name: "fullName"
  });

  assert.equal(state.touched.fullName, true);
  assert.ok(state.errors.fullName);
});

test("corrected fields clear existing errors", () => {
  let state = formReducer(createFormState(), {
    type: "VALIDATE"
  });

  state = update(state, "fullName", "Demo User");

  assert.equal(state.errors.fullName, undefined);
});

test("invalid submission is rejected", () => {
  const state = formReducer(createFormState(), {
    type: "SUBMIT"
  });

  assert.equal(state.submitted, false);
  assert.equal(Object.keys(state.errors).length, 18);
});

test("valid submission succeeds", () => {
  let state = createFormState();

  for (const field of financialFields) {
    const value = field.options
      ? field.options[0]
      : field.type === "number"
        ? String(field.min ?? 1)
        : "Demo value";

    state = update(state, field.name, value);
  }

  state = formReducer(state, { type: "SUBMIT" });

  assert.equal(state.submitted, true);
  assert.deepEqual(state.errors, {});
});

test("adaptation preserves entered values", () => {
  let state = createFormState();

  state = update(state, "fullName", "Demo User");
  state = update(state, "monthlyIncome", "50000");

  const previousValues = state.values;

  state = formReducer(state, { type: "ADAPT" });

  assert.equal(state.mode, "adaptive");
  assert.deepEqual(state.values, previousValues);
});

test("adaptation preserves validation errors", () => {
  let state = formReducer(createFormState(), {
    type: "VALIDATE"
  });

  const errors = state.errors;

  state = formReducer(state, { type: "ADAPT" });

  assert.deepEqual(state.errors, errors);
});

test("restoring original interface preserves values", () => {
  let state = update(
    createFormState(),
    "loanAmount",
    "100000"
  );

  state = formReducer(state, { type: "ADAPT" });
  state = formReducer(state, { type: "RESTORE" });

  assert.equal(state.mode, "standard");
  assert.equal(state.values.loanAmount, "100000");
});

test("duplicate adaptation does not increase count", () => {
  let state = createFormState();

  state = formReducer(state, { type: "ADAPT" });
  state = formReducer(state, { type: "ADAPT" });

  assert.equal(state.adaptationCount, 1);
});

test("edits made in adaptive mode survive restoration", () => {
  let state = formReducer(createFormState(), {
    type: "ADAPT"
  });

  state = update(state, "city", "Hyderabad");

  state = formReducer(state, { type: "RESTORE" });

  assert.equal(state.values.city, "Hyderabad");
});

test("reset clears values and adaptation state", () => {
  let state = update(
    createFormState(),
    "age",
    "25"
  );

  state = formReducer(state, { type: "ADAPT" });
  state = formReducer(state, { type: "RESET" });

  assert.deepEqual(state, createFormState());
});

test("form summary excludes private values", () => {
  const state = update(
    createFormState(),
    "monthlyIncome",
    "50000"
  );

  const summary = getFormSummary(state);

  assert.equal(summary.values, undefined);
  assert.equal(summary.monthlyIncome, undefined);
  assert.ok(summary.completion > 0);
});

test("unknown actions leave state unchanged", () => {
  const state = createFormState();

  assert.equal(
    formReducer(state, { type: "UNKNOWN" }),
    state
  );
});
