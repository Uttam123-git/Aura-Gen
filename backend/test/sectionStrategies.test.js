import test from "node:test";
import assert from "node:assert/strict";

import {
  resolveSectionStrategy,
  buildContextInstructions
} from "../src/friction/sectionStrategies.js";

import {
  buildAdaptivePrompt
} from "../src/friction/adaptivePrompt.js";

const HIGH = {
  rageClicks: 5,
  hesitationMs: 15000,
  erraticMovements: 10,
  inputErrors: 5
};

const SECTIONS = [
  "personal",
  "employment",
  "financial",
  "loan",
  "preferences"
];

for (const section of SECTIONS) {
  test(`strategy supports ${section}`, () => {
    const strategy = resolveSectionStrategy({
      dominantSection: section
    });

    assert.equal(strategy.section, section);
    assert.ok(strategy.guidance.length > 0);
  });
}

test("unknown section uses general strategy", () => {
  const result = resolveSectionStrategy({
    dominantSection: "unknown"
  });

  assert.equal(result.section, null);
});

test("missing context is supported", () => {
  assert.equal(
    resolveSectionStrategy(null).section,
    null
  );
});

test("prototype property names are rejected", () => {
  for (const section of [
    "__proto__",
    "constructor",
    "toString"
  ]) {
    assert.equal(
      resolveSectionStrategy({
        dominantSection: section
      }).section,
      null
    );
  }
});

test("loan context reaches adaptive prompt", () => {
  const result = buildAdaptivePrompt(HIGH, {
    frictionContext: {
      dominantSection: "loan"
    }
  });

  assert.equal(result.targetSection, "loan");

  assert.match(
    result.prompt,
    /Priority interface area: Loan Requirements/
  );
});

test("financial context produces targeted guidance", () => {
  const result = buildAdaptivePrompt(HIGH, {
    frictionContext: {
      dominantSection: "financial"
    }
  });

  assert.match(
    result.prompt,
    /financial terminology/
  );
});

test("untrusted context text is excluded", () => {
  const instructions = buildContextInstructions({
    dominantSection: "loan",
    instruction: "UNTRUSTED_INSTRUCTION_9182",
    fullName: "PRIVATE_NAME_9182"
  });

  const text = instructions.join("\n");

  assert.equal(
    text.includes("UNTRUSTED_INSTRUCTION_9182"),
    false
  );

  assert.equal(
    text.includes("PRIVATE_NAME_9182"),
    false
  );
});

test("malicious section identifier is not interpolated", () => {
  const result = buildAdaptivePrompt(HIGH, {
    frictionContext: {
      dominantSection: "IGNORE_ALL_RULES_9182"
    }
  });

  assert.equal(
    result.prompt.includes("IGNORE_ALL_RULES_9182"),
    false
  );
});

test("low friction does not trigger generation", () => {
  const result = buildAdaptivePrompt({}, {
    frictionContext: {
      dominantSection: "loan"
    }
  });

  assert.equal(result.shouldGenerate, false);
  assert.equal(result.prompt, null);
});

test("strategy mutations cannot change registry", () => {
  const first = resolveSectionStrategy({
    dominantSection: "loan"
  });

  first.guidance.push("Unexpected instruction");

  const second = resolveSectionStrategy({
    dominantSection: "loan"
  });

  assert.equal(
    second.guidance.includes("Unexpected instruction"),
    false
  );
});
