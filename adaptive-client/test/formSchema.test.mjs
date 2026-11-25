import test from "node:test";
import assert from "node:assert/strict";

import {
  financialSections,
  financialFields,
  createInitialValues,
  validateField,
  validateApplication,
  calculateCompletion
} from "../src/financial/formSchema.mjs";

function validApplication() {
  return Object.fromEntries(
    financialFields.map(field => [
      field.name,
      field.options
        ? field.options[0]
        : field.type === "number"
          ? String(field.min ?? 1)
          : "Sample value"
    ])
  );
}

test("five financial sections exist", () => {
  assert.equal(financialSections.length, 5);
});

test("eighteen financial fields exist", () => {
  assert.equal(financialFields.length, 18);
});

test("field names are unique", () => {
  assert.equal(
    new Set(financialFields.map(field => field.name)).size,
    financialFields.length
  );
});

test("initial values contain all fields", () => {
  assert.equal(Object.keys(createInitialValues()).length, 18);
});

test("empty application has eighteen errors", () => {
  assert.equal(
    Object.keys(validateApplication(createInitialValues())).length,
    18
  );
});

test("valid application passes validation", () => {
  assert.deepEqual(validateApplication(validApplication()), {});
});

test("empty application has zero completion", () => {
  assert.equal(calculateCompletion(createInitialValues()), 0);
});

test("valid application has full completion", () => {
  assert.equal(calculateCompletion(validApplication()), 100);
});

test("underage applicant fails validation", () => {
  const field = financialFields.find(f => f.name === "age");

  assert.ok(validateField(field, "17"));
});

test("invalid credit score fails validation", () => {
  const field = financialFields.find(f => f.name === "creditScore");

  assert.ok(validateField(field, "950"));
});

test("negative loan amount fails validation", () => {
  const field = financialFields.find(f => f.name === "loanAmount");

  assert.ok(validateField(field, "-100"));
});

test("unsupported loan purpose fails validation", () => {
  const field = financialFields.find(f => f.name === "loanPurpose");

  assert.ok(validateField(field, "unknown"));
});

test("non-numeric income fails validation", () => {
  const field = financialFields.find(f => f.name === "monthlyIncome");

  assert.ok(validateField(field, "invalid"));
});

test("blank text fails validation", () => {
  const field = financialFields.find(f => f.name === "fullName");

  assert.ok(validateField(field, "   "));
});

test("excessive text length fails validation", () => {
  const field = financialFields.find(f => f.name === "fullName");

  assert.ok(validateField(field, "a".repeat(121)));
});
