const LEVELS = {
  low: {
    label: "Low friction",
    description: "Continue with the current interface."
  },
  moderate: {
    label: "Moderate friction",
    description: "Some interaction difficulties detected."
  },
  high: {
    label: "High friction",
    description: "A simplified interface may be helpful."
  },
  critical: {
    label: "Critical friction",
    description: "Strong behavioral friction signals detected."
  }
};

const STATUSES = {
  monitoring: "Monitoring interactions",
  "generation-in-progress": "Generating adaptive interface",
  generating: "Generating adaptive interface",
  adapted: "Generated interface available",
  cooldown: "Adaptation cooldown active",
  "validation-failed": "Generated interface failed validation",
  "generation-failed": "Generation failed",
  closed: "Session closed"
};

export function createFrictionView(result, connection) {
  const unavailable = {
    available: false,
    score: null,
    level: "unknown",
    label: "Awaiting telemetry",
    description: "Enable monitoring to receive behavioral metrics.",
    status: "Not monitoring",
    shouldAdapt: false,
    cooldownSeconds: 0
  };

  if (connection !== "connected" || !result) {
    return unavailable;
  }

  if (
    !Number.isInteger(result.score) ||
    result.score < 0 ||
    result.score > 100 ||
    !Object.hasOwn(LEVELS, result.level)
  ) {
    return unavailable;
  }

  const level = LEVELS[result.level];

  const cooldownSeconds =
    Number.isFinite(result.remainingCooldownMs)
      ? Math.ceil(Math.max(0, result.remainingCooldownMs) / 1000)
      : 0;

  return {
    available: true,
    score: result.score,
    level: result.level,
    label: level.label,
    description: level.description,
    status: Object.hasOwn(STATUSES, result.status)
      ? STATUSES[result.status]
      : "Receiving telemetry",
    shouldAdapt: result.shouldAdapt === true,
    cooldownSeconds
  };
}

export function appendScore(history, score, timestamp, limit = 30) {
  if (!Array.isArray(history)) {
    throw new TypeError("History must be an array");
  }

  if (!Number.isInteger(limit) || limit < 1 || limit > 300) {
    throw new RangeError("Invalid history limit");
  }

  if (
    !Number.isInteger(score) ||
    score < 0 ||
    score > 100 ||
    !Number.isFinite(timestamp)
  ) {
    return history;
  }

  return [...history, { score, timestamp }].slice(-limit);
}

export function summarizeHistory(history) {
  if (history.length === 0) {
    return {
      average: null,
      peak: null,
      samples: 0
    };
  }

  const scores = history.map(item => item.score);

  return {
    average: Math.round(
      scores.reduce((sum, score) => sum + score, 0) /
      scores.length
    ),
    peak: Math.max(...scores),
    samples: scores.length
  };
}
