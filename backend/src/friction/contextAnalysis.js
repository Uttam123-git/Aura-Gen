import {
  calculateCognitiveLoad
} from "./cognitiveLoad.js";

const SECTIONS = Object.freeze([
  "personal",
  "employment",
  "financial",
  "loan",
  "preferences"
]);

const METRICS = [
  "rageClicks",
  "hesitationMs",
  "erraticMovements",
  "inputErrors"
];

export function normalizeFrictionContext(context) {
  if (
    !context ||
    typeof context !== "object" ||
    Array.isArray(context)
  ) {
    return null;
  }

  const activeSection =
    SECTIONS.includes(context.activeSection)
      ? context.activeSection
      : null;

  const sections = [];
  const seen = new Set();

  if (Array.isArray(context.sections)) {
    for (const entry of context.sections.slice(0, 5)) {
      if (
        !SECTIONS.includes(entry?.section) ||
        seen.has(entry.section)
      ) {
        continue;
      }

      const metrics = {};

      for (const key of METRICS) {
        const value = entry.metrics?.[key];

        metrics[key] =
          Number.isFinite(value) && value >= 0
            ? Math.min(value, 1000000)
            : 0;
      }

      seen.add(entry.section);

      sections.push({
        section: entry.section,
        metrics
      });
    }
  }

  return {
    activeSection,
    sections
  };
}

export function analyzeFrictionContext(context) {
  const normalized = normalizeFrictionContext(context);

  if (!normalized) {
    return {
      activeSection: null,
      dominantSection: null,
      sectionScores: [],
      evidence: "unavailable"
    };
  }

  const sectionScores = normalized.sections.map(entry => {
    const friction = calculateCognitiveLoad(
      entry.metrics
    );

    return {
      section: entry.section,
      score: friction.score,
      level: friction.level,
      dominantFactors: friction.dominantFactors
    };
  });

  sectionScores.sort((a, b) => {
    if (b.score !== a.score) {
      return b.score - a.score;
    }

    return Number(
      b.section === normalized.activeSection
    ) - Number(
      a.section === normalized.activeSection
    );
  });

  const strongest = sectionScores[0];

  const dominantSection =
    strongest && strongest.score >= 35
      ? strongest.section
      : null;

  return {
    activeSection: normalized.activeSection,
    dominantSection,
    sectionScores,
    evidence: dominantSection
      ? "section-friction-detected"
      : "insufficient-section-evidence"
  };
}
