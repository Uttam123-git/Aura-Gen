import {
  calculateCognitiveLoad,
  ADAPTATION_THRESHOLD
} from "./cognitiveLoad.js";

export function createTemporalFrictionEngine({
  alpha = 0.4,
  threshold = ADAPTATION_THRESHOLD,
  recoveryThreshold = 40,
  requiredSamples = 3,
  minimumDurationMs = 2000,
  maximumGapMs = 10000
} = {}) {
  if (!Number.isFinite(alpha) || alpha <= 0 || alpha > 1) {
    throw new RangeError("Alpha must be between 0 and 1");
  }

  if (
    !Number.isFinite(threshold) ||
    threshold <= 0 ||
    threshold > 100 ||
    !Number.isFinite(recoveryThreshold) ||
    recoveryThreshold < 0 ||
    recoveryThreshold >= threshold
  ) {
    throw new RangeError("Invalid friction thresholds");
  }

  if (
    !Number.isInteger(requiredSamples) ||
    requiredSamples < 1 ||
    requiredSamples > 100
  ) {
    throw new RangeError("Invalid sample requirement");
  }

  if (
    !Number.isFinite(minimumDurationMs) ||
    minimumDurationMs < 0 ||
    !Number.isFinite(maximumGapMs) ||
    maximumGapMs <= 0
  ) {
    throw new RangeError("Invalid timing configuration");
  }

  let smoothed = null;
  let lastTimestamp = null;
  let highSince = null;
  let consecutiveHigh = 0;
  let active = false;
  let samples = 0;
  let peak = 0;

  function reset() {
    smoothed = null;
    lastTimestamp = null;
    highSince = null;
    consecutiveHigh = 0;
    active = false;
    samples = 0;
    peak = 0;
  }

  function evaluate(metrics, now = Date.now()) {
    if (!Number.isFinite(now) || now < 0) {
      throw new RangeError("Invalid timestamp");
    }

    if (lastTimestamp !== null && now < lastTimestamp) {
      throw new RangeError("Timestamp cannot move backwards");
    }

    const raw = calculateCognitiveLoad(metrics);

    if (
      lastTimestamp !== null &&
      now - lastTimestamp > maximumGapMs
    ) {
      reset();
    }

    const newSample =
      lastTimestamp === null || now > lastTimestamp;

    if (newSample) {
      smoothed = smoothed === null
        ? raw.score
        : alpha * raw.score + (1 - alpha) * smoothed;

      samples++;
      peak = Math.max(peak, raw.score);
      lastTimestamp = now;

      if (smoothed >= threshold && raw.score >= threshold) {
        consecutiveHigh++;

        if (highSince === null) {
          highSince = now;
        }
      } else {
        consecutiveHigh = 0;
        highSince = null;
      }
    }

    const sustainedMs = highSince === null
      ? 0
      : now - highSince;

    const sustained =
      consecutiveHigh >= requiredSamples &&
      sustainedMs >= minimumDurationMs;

    const recovered =
      active && smoothed <= recoveryThreshold;

    if (recovered) {
      active = false;
    }

    const triggerAdaptation =
      !active && sustained;

    if (triggerAdaptation) {
      active = true;
    }

    return {
      rawScore: raw.score,
      smoothedScore: Number(smoothed.toFixed(2)),
      level: raw.level,
      dominantFactors: raw.dominantFactors,
      consecutiveHigh,
      sustainedMs,
      sustained,
      active,
      recovered,
      triggerAdaptation,
      samples,
      peak,
      threshold,
      strategy: "temporal-behavioral-friction"
    };
  }

  function getState() {
    return {
      smoothedScore: smoothed,
      lastTimestamp,
      consecutiveHigh,
      active,
      samples,
      peak
    };
  }

  return {
    evaluate,
    getState,
    reset
  };
}
