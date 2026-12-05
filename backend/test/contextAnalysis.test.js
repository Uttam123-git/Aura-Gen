import test from "node:test";
import assert from "node:assert/strict";

import {
  normalizeFrictionContext,
  analyzeFrictionContext
} from "../src/friction/contextAnalysis.js";

const HIGH = {
  rageClicks: 5,
  hesitationMs: 15000,
  erraticMovements: 10,
  inputErrors: 5
};

test("missing context is supported", () => {
  assert.equal(normalizeFrictionContext(null), null);
});

test("approved section is retained", () => {
  const result = normalizeFrictionContext({
    activeSection: "loan"
  });

  assert.equal(result.activeSection, "loan");
});

test("unknown active section is removed", () => {
  const result = normalizeFrictionContext({
    activeSection: "unknown"
  });

  assert.equal(result.activeSection, null);
});

test("unknown section entries are ignored", () => {
  const result = normalizeFrictionContext({
    sections: [{
      section: "unknown",
      metrics: HIGH
    }]
  });

  assert.deepEqual(result.sections, []);
});

test("financial values are removed", () => {
  const result = normalizeFrictionContext({
    fullName: "PRIVATE_NAME",
    sections: [{
      section: "loan",
      loanAmount: "PRIVATE_AMOUNT",
      metrics: {
        ...HIGH,
        monthlyIncome: "PRIVATE_INCOME"
      }
    }]
  });

  assert.equal(
    JSON.stringify(result).includes("PRIVATE_"),
    false
  );
});

test("duplicate sections are ignored", () => {
  const result = normalizeFrictionContext({
    sections: [
      { section: "loan", metrics: HIGH },
      { section: "loan", metrics: HIGH }
    ]
  });

  assert.equal(result.sections.length, 1);
});

test("negative metrics are normalized", () => {
  const result = normalizeFrictionContext({
    sections: [{
      section: "loan",
      metrics: { rageClicks: -5 }
    }]
  });

  assert.equal(
    result.sections[0].metrics.rageClicks,
    0
  );
});

test("non-numeric metrics are normalized", () => {
  const result = normalizeFrictionContext({
    sections: [{
      section: "loan",
      metrics: { rageClicks: "5" }
    }]
  });

  assert.equal(
    result.sections[0].metrics.rageClicks,
    0
  );
});

test("oversized metrics are bounded", () => {
  const result = normalizeFrictionContext({
    sections: [{
      section: "loan",
      metrics: { rageClicks: 1e20 }
    }]
  });

  assert.equal(
    result.sections[0].metrics.rageClicks,
    1000000
  );
});

test("dominant section is identified", () => {
  const result = analyzeFrictionContext({
    sections: [
      { section: "personal", metrics: {} },
      { section: "loan", metrics: HIGH }
    ]
  });

  assert.equal(result.dominantSection, "loan");
  assert.equal(result.sectionScores[0].score, 100);
});

test("weak evidence does not identify a dominant section", () => {
  const result = analyzeFrictionContext({
    activeSection: "loan",
    sections: [{
      section: "loan",
      metrics: { rageClicks: 1 }
    }]
  });

  assert.equal(result.dominantSection, null);
});

test("active section breaks equal-score ties", () => {
  const result = analyzeFrictionContext({
    activeSection: "financial",
    sections: [
      { section: "loan", metrics: HIGH },
      { section: "financial", metrics: HIGH }
    ]
  });

  assert.equal(result.dominantSection, "financial");
});

test("missing context produces unavailable evidence", () => {
  const result = analyzeFrictionContext(null);

  assert.equal(result.evidence, "unavailable");
  assert.equal(result.dominantSection, null);
});
