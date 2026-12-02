const WEIGHTS = Object.freeze({
  rageClicks: 35,
  hesitationMs: 25,
  erraticMovements: 20,
  inputErrors: 20
});

const LIMITS = Object.freeze({
  rageClicks: 5,
  hesitationMs: 15000,
  erraticMovements: 10,
  inputErrors: 5
});

export const ADAPTATION_THRESHOLD = 65;

function normalize(value, name) {
  if (
    typeof value !== "number" ||
    !Number.isFinite(value) ||
    value < 0
  ) {
    throw new TypeError(
      `${name} must be a finite non-negative number`
    );
  }

  return value;
}

function calculateContribution(value, limit, weight) {
  return Math.min(value / limit, 1) * weight;
}

export function calculateCognitiveLoad(metrics = {}) {
  if (
    !metrics ||
    typeof metrics !== "object" ||
    Array.isArray(metrics)
  ) {
    throw new TypeError("Metrics must be an object");
  }

  const breakdown = {};
  let total = 0;

  for (const key of Object.keys(WEIGHTS)) {
    const value = normalize(metrics[key] ?? 0, key);

    const contribution = calculateContribution(
      value,
      LIMITS[key],
      WEIGHTS[key]
    );

    breakdown[key] = {
      value,
      score: Number(contribution.toFixed(2)),
      maxScore: WEIGHTS[key]
    };

    total += contribution;
  }

  const score = Math.round(total);

  let level = "low";

  if (score >= 85) {
    level = "critical";
  } else if (score >= ADAPTATION_THRESHOLD) {
    level = "high";
  } else if (score >= 35) {
    level = "moderate";
  }

  const shouldAdapt = score >= ADAPTATION_THRESHOLD;

  const dominantFactors = Object.entries(breakdown)
    .filter(([, item]) => item.score > 0)
    .sort((a, b) => b[1].score - a[1].score)
    .map(([name]) => name);

  return {
    score,
    maxScore: 100,
    level,
    shouldAdapt,
    threshold: ADAPTATION_THRESHOLD,
    dominantFactors,
    breakdown,
    recommendation: shouldAdapt
      ? "simplify-interface"
      : "continue-monitoring",
    strategy: "weighted-behavioral-friction"
  };
}

export function createFrictionEngine({
  cooldownMs = 30000
} = {}) {
  normalize(cooldownMs, "cooldownMs");

  let lastAdaptationAt = null;
  let lastObservedAt = null;

  return {
    evaluate(metrics, now = Date.now()) {
      normalize(now, "timestamp");

      if (
        lastObservedAt !== null &&
        now < lastObservedAt
      ) {
        throw new RangeError(
          "Timestamp cannot move backwards"
        );
      }

      const result = calculateCognitiveLoad(metrics);

      lastObservedAt = now;

      const remainingCooldownMs =
        lastAdaptationAt === null
          ? 0
          : Math.max(
              0,
              cooldownMs - (now - lastAdaptationAt)
            );

      const triggerAdaptation =
        result.shouldAdapt &&
        remainingCooldownMs === 0;

      if (triggerAdaptation) {
        lastAdaptationAt = now;
      }

      return {
        ...result,
        triggerAdaptation,
        cooldownActive: remainingCooldownMs > 0,
        remainingCooldownMs,
        timestamp: now
      };
    },

    reset() {
      lastAdaptationAt = null;
      lastObservedAt = null;
    }
  };
}