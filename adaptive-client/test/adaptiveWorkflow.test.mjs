import test from "node:test";
import assert from "node:assert/strict";

import {
  createAdaptationState,
  adaptationReducer
} from "../src/adaptation/adaptationState.mjs";

import {
  createFormState,
  formReducer
} from "../src/financial/formState.mjs";

import {
  createWizardState
} from "../src/wizard/wizardState.mjs";

import {
  validateComponentTree
} from "../src/renderer/treeValidator.mjs";

const compiled = {
  version: "1.0.0",
  componentName: "FinancialGuidance",
  tree: {
    kind: "element",
    name: "section",
    props: {},
    children: [{
      kind: "text",
      value: "Simplified application"
    }]
  }
};

const generated = {
  type: "telemetry-result",
  status: "adapted",
  score: 90,
  generation: {
    valid: true,
    output: {
      componentName: "FinancialGuidance",
      code: "export default function FinancialGuidance() { return <section />; }",
      explanation: "Simplified application",
      compiled
    }
  }
};

function proposal() {
  return adaptationReducer(
    createAdaptationState(),
    {
      type: "SERVER_RESULT",
      result: generated
    }
  );
}

test("generation retains the compiled interface", () => {
  const state = proposal();

  assert.equal(state.phase, "ready");
  assert.deepEqual(state.candidate.compiled, compiled);
});

test("compiled proposal passes frontend validation", () => {
  assert.equal(
    validateComponentTree(
      proposal().candidate.compiled
    ).valid,
    true
  );
});

test("pending proposal survives monitoring pause", () => {
  const state = adaptationReducer(
    proposal(),
    { type: "DISCONNECT" }
  );

  assert.equal(state.phase, "ready");
  assert.ok(state.candidate);
});

test("accepted proposal retains compiled representation", () => {
  const state = adaptationReducer(
    proposal(),
    { type: "ACCEPT" }
  );

  assert.equal(state.phase, "active");
  assert.deepEqual(state.accepted.compiled, compiled);
});

test("standard to adaptive transition preserves answers", () => {
  let form = createFormState();

  form = formReducer(form, {
    type: "UPDATE_FIELD",
    name: "fullName",
    value: "Demo User"
  });

  form = formReducer(form, {
    type: "UPDATE_FIELD",
    name: "age",
    value: "25"
  });

  form = formReducer(form, {
    type: "ADAPT"
  });

  assert.equal(form.mode, "adaptive");
  assert.equal(form.values.fullName, "Demo User");
  assert.equal(form.values.age, "25");
  assert.equal(createWizardState(form.values).index, 2);
});

test("restoration preserves answers entered in wizard", () => {
  let form = formReducer(
    createFormState(),
    { type: "ADAPT" }
  );

  form = formReducer(form, {
    type: "UPDATE_FIELD",
    name: "loanAmount",
    value: "75000"
  });

  form = formReducer(form, {
    type: "RESTORE"
  });

  assert.equal(form.mode, "standard");
  assert.equal(form.values.loanAmount, "75000");
});

test("rejection preserves original financial form", () => {
  const form = createFormState();

  const adaptation = adaptationReducer(
    proposal(),
    { type: "REJECT" }
  );

  assert.equal(adaptation.phase, "dismissed");
  assert.equal(form.mode, "standard");
});

test("rejected proposals survive connection closure", () => {
  const rejected = adaptationReducer(
    proposal(),
    { type: "REJECT" }
  );

  assert.equal(
    adaptationReducer(
      rejected,
      { type: "DISCONNECT" }
    ).phase,
    "dismissed"
  );
});

test("unsafe compiled tree fails frontend validation", () => {
  const unsafe = {
    ...compiled,
    tree: {
      kind: "element",
      name: "script",
      props: {},
      children: []
    }
  };

  assert.equal(
    validateComponentTree(unsafe).valid,
    false
  );
});

test("application reset removes previous answers", () => {
  let form = formReducer(createFormState(), {
    type: "UPDATE_FIELD",
    name: "fullName",
    value: "Demo User"
  });

  form = formReducer(form, {
    type: "RESET"
  });

  assert.equal(form.values.fullName, "");
  assert.equal(form.mode, "standard");
});

test("adaptation reset removes generated interface", () => {
  const accepted = adaptationReducer(
    proposal(),
    { type: "ACCEPT" }
  );

  const reset = adaptationReducer(
    accepted,
    { type: "RESET" }
  );

  assert.equal(reset.phase, "idle");
  assert.equal(reset.accepted, null);
});
