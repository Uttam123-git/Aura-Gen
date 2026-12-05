import test from "node:test";
import assert from "node:assert/strict";

import {
  createContextTracker,
  normalizeSection
} from "../src/telemetry/contextTracker.mjs";

import {
  serializeTelemetryContext
} from "../src/realtime/contextProtocol.mjs";

test("tracker contains five approved sections", () => {
  const tracker = createContextTracker();

  assert.equal(tracker.snapshot().sections.length, 5);
});

test("unknown section is rejected", () => {
  assert.equal(normalizeSection("unknown"), null);
});

test("active section is tracked", () => {
  const tracker = createContextTracker();

  tracker.activate("loan");

  assert.equal(
    tracker.snapshot().activeSection,
    "loan"
  );
});

test("validation errors are isolated by section", () => {
  const tracker = createContextTracker();

  tracker.record("loan", "validationError");

  const sections = tracker.snapshot().sections;

  assert.equal(
    sections.find(s => s.section === "loan")
      .metrics.inputErrors,
    1
  );

  assert.equal(
    sections.find(s => s.section === "personal")
      .metrics.inputErrors,
    0
  );
});

test("unknown section cannot record errors", () => {
  const tracker = createContextTracker();

  assert.equal(
    tracker.record("unknown", "validationError"),
    false
  );
});

test("unsupported tracker methods are rejected", () => {
  const tracker = createContextTracker();

  assert.equal(
    tracker.record("loan", "unknown"),
    false
  );
});

test("reset clears section metrics", () => {
  const tracker = createContextTracker();

  tracker.activate("loan");
  tracker.record("loan", "validationError");
  tracker.reset();

  const snapshot = tracker.snapshot();

  assert.equal(snapshot.activeSection, null);

  assert.ok(snapshot.sections.every(
    section => section.metrics.inputErrors === 0
  ));
});

test("serializer removes arbitrary financial information", () => {
  const context = serializeTelemetryContext({
    activeSection: "loan",
    fullName: "PRIVATE_NAME",
    sections: [{
      section: "loan",
      amount: "PRIVATE_AMOUNT",
      metrics: {
        rageClicks: 2,
        income: "PRIVATE_INCOME"
      }
    }]
  });

  assert.equal(
    JSON.stringify(context).includes("PRIVATE_"),
    false
  );
});

test("serializer rejects unknown sections", () => {
  const context = serializeTelemetryContext({
    activeSection: "unknown",
    sections: [{
      section: "unknown",
      metrics: {}
    }]
  });

  assert.equal(context.activeSection, null);
  assert.deepEqual(context.sections, []);
});

test("serializer retains only approved metric keys", () => {
  const context = serializeTelemetryContext({
    sections: [{
      section: "financial",
      metrics: {
        rageClicks: 2,
        unknown: 100
      }
    }]
  });

  assert.deepEqual(
    Object.keys(context.sections[0].metrics).sort(),
    [
      "erraticMovements",
      "hesitationMs",
      "inputErrors",
      "rageClicks"
    ]
  );
});

test("serializer normalizes invalid metrics", () => {
  const context = serializeTelemetryContext({
    sections: [{
      section: "loan",
      metrics: {
        rageClicks: -1,
        hesitationMs: Infinity
      }
    }]
  });

  assert.equal(
    context.sections[0].metrics.rageClicks,
    0
  );

  assert.equal(
    context.sections[0].metrics.hesitationMs,
    0
  );
});

test("missing context preserves legacy protocol", () => {
  assert.equal(serializeTelemetryContext(null), null);
});
