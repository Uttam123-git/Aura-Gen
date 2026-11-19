export function createHesitationTracker({
  clock = Date.now,
  maximumMs = 15000,
  thresholdMs = 3000
} = {}) {
  if (typeof clock !== "function") {
    throw new TypeError("Clock must be a function");
  }

  if (
    !Number.isFinite(maximumMs) ||
    !Number.isFinite(thresholdMs) ||
    thresholdMs <= 0 ||
    maximumMs < thresholdMs
  ) {
    throw new RangeError("Invalid hesitation configuration");
  }

  let focusedAt = null;
  let lastActivityAt = null;
  let totalInteractions = 0;
  let totalFocusEvents = 0;
  let peakHesitationMs = 0;
  let paused = false;

  function getHesitation() {
    if (paused || lastActivityAt === null) {
      return 0;
    }

    const duration = Math.min(
      maximumMs,
      Math.max(0, clock() - lastActivityAt)
    );

    peakHesitationMs = Math.max(
      peakHesitationMs,
      duration
    );

    return duration;
  }

  function focus() {
    focusedAt = clock();
    lastActivityAt = focusedAt;
    totalFocusEvents++;
  }

  function activity() {
    if (paused || focusedAt === null) {
      return;
    }

    getHesitation();

    lastActivityAt = clock();
    totalInteractions++;
  }

  function blur() {
    getHesitation();

    focusedAt = null;
    lastActivityAt = null;
  }

  function pause() {
    getHesitation();
    paused = true;
  }

  function resume() {
    if (!paused) return;

    paused = false;

    if (focusedAt !== null) {
      lastActivityAt = clock();
    }
  }

  function getState() {
    const hesitationMs = getHesitation();

    return {
      focused: focusedAt !== null,
      paused,
      hesitationMs,
      isHesitating: hesitationMs >= thresholdMs,
      peakHesitationMs,
      totalInteractions,
      totalFocusEvents,
      thresholdMs,
      maximumMs
    };
  }

  function reset() {
    focusedAt = null;
    lastActivityAt = null;
    totalInteractions = 0;
    totalFocusEvents = 0;
    peakHesitationMs = 0;
    paused = false;
  }

  return {
    focus,
    activity,
    blur,
    pause,
    resume,
    getHesitation,
    getState,
    reset
  };
}
