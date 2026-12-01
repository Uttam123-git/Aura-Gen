import test from "node:test";
import assert from "node:assert/strict";

import {
  wizardQuestions,
  REVIEW_INDEX,
  createWizardState,
  findFirstIncomplete,
  getCurrentQuestion,
  getWizardProgress,
  wizardReducer
} from "../src/wizard/wizardState.mjs";

import {
  createInitialValues,
  financialFields
} from "../src/financial/formSchema.mjs";

import {
  createFormState,
  formReducer
} from "../src/financial/formState.mjs";

function completedValues() {
  return Object.fromEntries(
    financialFields.map(field => [
      field.name,
      field.options
        ? field.options[0]
        : field.type === "number"
          ? String(field.min ?? 1)
          : "Demo answer"
    ])
  );
}

test("wizard contains all 18 financial questions", () => {
  assert.equal(wizardQuestions.length, 18);
});

test("question names are unique", () => {
  assert.equal(
    new Set(wizardQuestions.map(q => q.name)).size,
    18
  );
});

test("every financial field is represented", () => {
  assert.deepEqual(
    wizardQuestions.map(q => q.name),
    financialFields.map(f => f.name)
  );
});

test("empty application starts at first question", () => {
  assert.equal(
    createWizardState(createInitialValues()).index,
    0
  );
});

test("existing answers are skipped on initialization", () => {
  const values = {
    ...createInitialValues(),
    fullName: "Demo User",
    age: "25"
  };

  assert.equal(createWizardState(values).index, 2);
});

test("completed application starts in review", () => {
  assert.equal(
    createWizardState(completedValues()).index,
    REVIEW_INDEX
  );
});

test("invalid existing answer is not skipped", () => {
  const values = {
    ...completedValues(),
    age: "10"
  };

  assert.equal(findFirstIncomplete(values), 1);
});

test("next advances with a valid answer", () => {
  const state = wizardReducer(
    { index: 0, error: null },
    {
      type: "NEXT",
      values: { fullName: "Demo User" }
    }
  );

  assert.equal(state.index, 1);
  assert.equal(state.error, null);
});

test("next blocks empty answers", () => {
  const state = wizardReducer(
    { index: 0, error: null },
    {
      type: "NEXT",
      values: { fullName: "" }
    }
  );

  assert.equal(state.index, 0);
  assert.ok(state.error);
});

test("next blocks invalid numeric answers", () => {
  const state = wizardReducer(
    { index: 1, error: null },
    {
      type: "NEXT",
      values: { age: "200" }
    }
  );

  assert.equal(state.index, 1);
  assert.ok(state.error);
});

test("next blocks invalid select options", () => {
  const state = wizardReducer(
    { index: 3, error: null },
    {
      type: "NEXT",
      values: { maritalStatus: "Invalid" }
    }
  );

  assert.equal(state.index, 3);
  assert.ok(state.error);
});

test("back moves to previous question", () => {
  assert.equal(
    wizardReducer(
      { index: 3, error: null },
      { type: "BACK" }
    ).index,
    2
  );
});

test("back cannot move below zero", () => {
  assert.equal(
    wizardReducer(
      { index: 0, error: null },
      { type: "BACK" }
    ).index,
    0
  );
});

test("last question advances to review", () => {
  const state = wizardReducer(
    { index: REVIEW_INDEX - 1, error: null },
    {
      type: "NEXT",
      values: { processingPriority: "Standard" }
    }
  );

  assert.equal(state.index, REVIEW_INDEX);
});

test("review supports editing an earlier answer", () => {
  const state = wizardReducer(
    { index: REVIEW_INDEX, error: null },
    {
      type: "EDIT",
      name: "age"
    }
  );

  assert.equal(state.index, 1);
});

test("unknown edit fields are ignored", () => {
  const state = {
    index: REVIEW_INDEX,
    error: null
  };

  assert.equal(
    wizardReducer(state, {
      type: "EDIT",
      name: "unknown"
    }),
    state
  );
});

test("review rejects incomplete applications", () => {
  const state = wizardReducer(
    { index: 4, error: null },
    {
      type: "REVIEW",
      values: createInitialValues()
    }
  );

  assert.equal(state.index, 0);
  assert.ok(state.error);
});

test("review accepts completed applications", () => {
  const state = wizardReducer(
    { index: 0, error: null },
    {
      type: "REVIEW",
      values: completedValues()
    }
  );

  assert.equal(state.index, REVIEW_INDEX);
});

test("empty application has zero progress", () => {
  assert.equal(
    getWizardProgress(createInitialValues()).percentage,
    0
  );
});

test("completed application has full progress", () => {
  assert.equal(
    getWizardProgress(completedValues()).percentage,
    100
  );
});

test("clearing errors preserves question index", () => {
  assert.deepEqual(
    wizardReducer(
      { index: 5, error: "Invalid answer" },
      { type: "CLEAR_ERROR" }
    ),
    { index: 5, error: null }
  );
});

test("invalid question indices return null", () => {
  assert.equal(getCurrentQuestion(-1), null);
  assert.equal(getCurrentQuestion(REVIEW_INDEX), null);
});

test("adaptive transition preserves financial answers", () => {
  let state = createFormState();

  state = formReducer(state, {
    type: "UPDATE_FIELD",
    name: "fullName",
    value: "Demo User"
  });

  const adapted = formReducer(state, {
    type: "ADAPT"
  });

  assert.equal(adapted.mode, "adaptive");
  assert.equal(adapted.values.fullName, "Demo User");
  assert.equal(createWizardState(adapted.values).index, 1);
});

test("restoring original form preserves wizard answers", () => {
  let state = formReducer(
    createFormState(),
    { type: "ADAPT" }
  );

  state = formReducer(state, {
    type: "UPDATE_FIELD",
    name: "loanAmount",
    value: "50000"
  });

  state = formReducer(state, {
    type: "RESTORE"
  });

  assert.equal(state.mode, "standard");
  assert.equal(state.values.loanAmount, "50000");
});

test("wizard answers use the existing submission validator", () => {
  let state = createFormState();

  for (const [name, value] of Object.entries(completedValues())) {
    state = formReducer(state, {
      type: "UPDATE_FIELD",
      name,
      value
    });
  }

  state = formReducer(state, {
    type: "SUBMIT"
  });

  assert.equal(state.submitted, true);
  assert.deepEqual(state.errors, {});
});
