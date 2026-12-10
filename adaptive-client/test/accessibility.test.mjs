import test from "node:test";
import assert from "node:assert/strict";

import {
  collectValidationIssues,
  focusField
} from "../src/financial/accessibility.mjs";

import {
  financialSections
} from "../src/financial/formSchema.mjs";

test("empty errors produce empty summary", () => {
  assert.deepEqual(
    collectValidationIssues(financialSections, {}),
    []
  );
});

test("validation summary includes field labels", () => {
  const issues = collectValidationIssues(
    financialSections,
    { fullName: "Required" }
  );

  assert.equal(issues.length, 1);
  assert.equal(issues[0].name, "fullName");
  assert.ok(issues[0].label);
});

test("validation summary includes section context", () => {
  const issues = collectValidationIssues(
    financialSections,
    { loanAmount: "Required" }
  );

  assert.equal(issues[0].section, "loan");
});

test("unknown error fields are ignored", () => {
  assert.deepEqual(
    collectValidationIssues(
      financialSections,
      { unknown: "Invalid" }
    ),
    []
  );
});

test("errors follow trusted schema order", () => {
  const issues = collectValidationIssues(
    financialSections,
    {
      loanAmount: "Required",
      fullName: "Required"
    }
  );

  assert.equal(issues[0].name, "fullName");
  assert.equal(issues[1].name, "loanAmount");
});

test("missing error object is supported", () => {
  assert.deepEqual(
    collectValidationIssues(financialSections, null),
    []
  );
});

test("invalid section registry is ignored", () => {
  assert.deepEqual(
    collectValidationIssues(null, {}),
    []
  );
});

test("focus utility focuses matching field", () => {
  let focused = false;

  const root = {
    getElementById(name) {
      assert.equal(name, "fullName");

      return {
        focus() {
          focused = true;
        }
      };
    }
  };

  assert.equal(focusField("fullName", root), true);
  assert.equal(focused, true);
});

test("missing field does not throw", () => {
  assert.equal(
    focusField("unknown", {
      getElementById: () => null
    }),
    false
  );
});

test("missing document does not throw", () => {
  assert.equal(
    focusField("fullName", null),
    false
  );
});

test("invalid field name is rejected", () => {
  assert.equal(
    focusField(null, {}),
    false
  );
});
