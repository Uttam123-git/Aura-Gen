import {
  normalizeSection
} from "../telemetry/contextTracker.mjs";

const METRIC_KEYS = [
  "rageClicks",
  "hesitationMs",
  "erraticMovements",
  "inputErrors"
];

export function serializeTelemetryContext(context) {
  if (!context || typeof context !== "object") {
    return null;
  }

  const sections = [];
  const seen = new Set();

  if (Array.isArray(context.sections)) {
    for (const entry of context.sections.slice(0, 5)) {
      const section = normalizeSection(entry?.section);

      if (!section || seen.has(section)) continue;

      const metrics = {};

      for (const key of METRIC_KEYS) {
        const value = entry.metrics?.[key];

        metrics[key] =
          Number.isFinite(value) && value >= 0
            ? Math.min(value, 1000000)
            : 0;
      }

      seen.add(section);

      sections.push({
        section,
        metrics
      });
    }
  }

  return {
    activeSection: normalizeSection(context.activeSection),
    sections
  };
}
