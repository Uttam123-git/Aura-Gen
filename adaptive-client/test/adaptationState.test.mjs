import test from "node:test";
import assert from "node:assert/strict";

import {
  createAdaptationState,
  adaptationReducer
} from "../src/adaptation/adaptationState.mjs";

const generated = {
  type: "telemetry-result",
  status: "adapted",
  score: 90,
  generation: {
    valid: true,
    output: {
      componentName: "FinancialWizard",
      code: "export default function FinancialWizard() { return <main>Wizard</main>; }",
      explanation: "Simplified workflow"
    }
  }
};

function receive(state, result = generated) {
  return adaptationReducer(state, {
    type: "SERVER_RESULT",
    result
  });
}

function ready() {
  return receive(createAdaptationState());
}

test("initial state is idle", () => {
  assert.equal(createAdaptationState().phase, "idle");
});

test("generation progress changes phase", () => {
  const state = receive(createAdaptationState(), {
    type: "telemetry-result",
    status: "generation-in-progress"
  });

  assert.equal(state.phase, "generating");
});

test("valid generation creates a candidate", () => {
  const state = ready();

  assert.equal(state.phase, "ready");
  assert.equal(state.candidate.componentName, "FinancialWizard");
});

test("monitoring response does not erase candidate", () => {
  const state = ready();

  assert.equal(receive(state, {
    type: "telemetry-result",
    status: "monitoring"
  }), state);
});

test("duplicate generation does not replace candidate", () => {
  const state = ready();

  assert.equal(receive(state), state);
});

test("invalid generation is rejected", () => {
  const state = receive(createAdaptationState(), {
    ...generated,
    generation: { valid: false }
  });

  assert.equal(state.phase, "failed");
  assert.equal(state.candidate, null);
});

test("oversized code is rejected", () => {
  const state = receive(createAdaptationState(), {
    ...generated,
    generation: {
      valid: true,
      output: {
        componentName: "Wizard",
        code: "x".repeat(50001)
      }
    }
  });

  assert.equal(state.phase, "failed");
});

test("acceptance retains generated component", () => {
  const state = adaptationReducer(ready(), {
    type: "ACCEPT"
  });

  assert.equal(state.phase, "active");
  assert.equal(state.accepted.componentName, "FinancialWizard");
  assert.equal(state.candidate, null);
});

test("acceptance without candidate is ignored", () => {
  const state = createAdaptationState();

  assert.equal(
    adaptationReducer(state, { type: "ACCEPT" }),
    state
  );
});

test("rejection removes candidate", () => {
  const state = adaptationReducer(ready(), {
    type: "REJECT"
  });

  assert.equal(state.phase, "dismissed");
  assert.equal(state.candidate, null);
  assert.equal(state.rejectedCount, 1);
});

test("dismissed state suppresses new proposals", () => {
  const state = adaptationReducer(ready(), {
    type: "REJECT"
  });

  assert.equal(receive(state), state);
});

test("rearm enables future proposals", () => {
  let state = adaptationReducer(ready(), {
    type: "REJECT"
  });

  state = adaptationReducer(state, {
    type: "REARM"
  });

  assert.equal(receive(state).phase, "ready");
});

test("active interface ignores new proposals", () => {
  const state = adaptationReducer(ready(), {
    type: "ACCEPT"
  });

  assert.equal(receive(state), state);
});

test("restore removes accepted interface", () => {
  let state = adaptationReducer(ready(), {
    type: "ACCEPT"
  });

  state = adaptationReducer(state, {
    type: "RESTORE"
  });

  assert.equal(state.phase, "dismissed");
  assert.equal(state.accepted, null);
});

test("disconnect clears pending candidate", () => {
  const state = adaptationReducer(ready(), {
    type: "DISCONNECT"
  });

  assert.equal(state.phase, "idle");
  assert.equal(state.candidate, null);
});

test("disconnect preserves accepted interface", () => {
  const state = adaptationReducer(ready(), {
    type: "ACCEPT"
  });

  assert.equal(
    adaptationReducer(state, { type: "DISCONNECT" }),
    state
  );
});

test("generation failure is handled", () => {
  const state = receive(createAdaptationState(), {
    type: "telemetry-result",
    status: "generation-failed"
  });

  assert.equal(state.phase, "failed");
  assert.ok(state.error);
});

test("reset clears adaptation history", () => {
  assert.deepEqual(
    adaptationReducer(ready(), { type: "RESET" }),
    createAdaptationState()
  );
});
