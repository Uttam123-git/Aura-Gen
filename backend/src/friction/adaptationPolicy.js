const VALID_SECTIONS = new Set([
  "personal",
  "employment",
  "financial",
  "loan",
  "preferences"
]);

export function selectAdaptationStrategy({
  score = 0,
  dominantSection = null,
  dominantFactors = []
} = {}) {
  const safeScore = Number.isFinite(score)
    ? Math.max(0, Math.min(100, score))
    : 0;

  const section = VALID_SECTIONS.has(dominantSection)
    ? dominantSection
    : null;

  const factors = Array.isArray(dominantFactors)
    ? dominantFactors
    : [];

  let strategy = "monitor";
  let helpMode = "standard";

  if (safeScore >= 85) {
    strategy = "conversational-wizard";
    helpMode = "detailed";
  } else if (safeScore >= 65) {
    strategy = section
      ? "targeted-wizard"
      : "guided-wizard";

    helpMode = "detailed";
  } else if (safeScore >= 35) {
    strategy = "contextual-assistance";
  }

  return {
    strategy,
    helpMode,
    targetSection: section,
    shouldGenerate: safeScore >= 65,
    preserveState: true,
    requiresConsent: true,
    evidenceCount: factors.length
  };
}

export function createAdaptationPolicy({
  maxAttempts = 3,
  cooldownMs = 30000,
  clock = Date.now
} = {}) {
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1) {
    throw new RangeError("Invalid attempt limit");
  }

  if (!Number.isFinite(cooldownMs) || cooldownMs < 0) {
    throw new RangeError("Invalid cooldown");
  }

  let attempts = 0;
  let lastAttempt = null;
  let pending = false;
  let accepted = false;
  let closed = false;

  function evaluate(evidence) {
    const strategy = selectAdaptationStrategy(evidence);
    const now = clock();

    let reason = "eligible";

    if (closed) {
      reason = "closed";
    } else if (accepted) {
      reason = "already-adapted";
    } else if (pending) {
      reason = "generation-pending";
    } else if (attempts >= maxAttempts) {
      reason = "attempt-limit";
    } else if (!strategy.shouldGenerate) {
      reason = "insufficient-friction";
    } else if (
      lastAttempt !== null &&
      now - lastAttempt < cooldownMs
    ) {
      reason = "cooldown";
    }

    return {
      ...strategy,
      allowed: reason === "eligible",
      reason,
      remainingAttempts: Math.max(
        0,
        maxAttempts - attempts
      )
    };
  }

  function begin(evidence) {
    const decision = evaluate(evidence);

    if (!decision.allowed) return decision;

    pending = true;
    attempts++;
    lastAttempt = clock();

    return decision;
  }

  function finish() {
    pending = false;
    lastAttempt = clock();
  }

  function accept() {
    accepted = true;
    pending = false;
  }

  function restore() {
    accepted = false;
    pending = false;
    lastAttempt = clock();
  }

  function close() {
    closed = true;
    pending = false;
  }

  function getState() {
    return {
      attempts,
      pending,
      accepted,
      closed,
      lastAttempt,
      remainingAttempts: Math.max(
        0,
        maxAttempts - attempts
      )
    };
  }

  return {
    evaluate,
    begin,
    finish,
    accept,
    restore,
    close,
    getState
  };
}
