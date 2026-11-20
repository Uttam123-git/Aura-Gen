export function createErrorTracker({
  windowMs = 30000,
  errorThreshold = 3,
  clock = Date.now
} = {}) {
  if (!Number.isFinite(windowMs) || windowMs <= 0) {
    throw new RangeError("Invalid observation window");
  }

  if (!Number.isInteger(errorThreshold) || errorThreshold < 1) {
    throw new RangeError("Invalid error threshold");
  }

  if (typeof clock !== "function") {
    throw new TypeError("Clock must be a function");
  }

  let events = [];

  const allowedTypes = new Set([
    "validation-error",
    "failed-click",
    "successful-click",
    "valid-input"
  ]);

  function prune(now) {
    events = events.filter(event =>
      now - event.time < windowMs
    );
  }

  function record(type) {
    if (!allowedTypes.has(type)) {
      throw new TypeError("Unsupported interaction type");
    }

    const now = clock();

    prune(now);

    events.push({
      type,
      time: now
    });

    if (events.length > 1000) {
      events.shift();
    }

    return getState();
  }

  function getState() {
    prune(clock());

    const count = type =>
      events.filter(event => event.type === type).length;

    const inputErrors = count("validation-error");
    const failedClicks = count("failed-click");
    const successfulClicks = count("successful-click");
    const validInputs = count("valid-input");

    const totalClicks = failedClicks + successfulClicks;
    const totalInputs = inputErrors + validInputs;

    const clickErrorRate = totalClicks === 0
      ? 0
      : failedClicks / totalClicks;

    const inputErrorRate = totalInputs === 0
      ? 0
      : inputErrors / totalInputs;

    return {
      inputErrors,
      failedClicks,
      successfulClicks,
      validInputs,
      totalClicks,
      totalInputs,
      clickErrorRate,
      inputErrorRate,
      totalErrors: inputErrors + failedClicks,
      highFriction:
        inputErrors + failedClicks >= errorThreshold,
      windowMs
    };
  }

  function reset() {
    events = [];
  }

  return {
    recordValidationError: () => record("validation-error"),
    recordFailedClick: () => record("failed-click"),
    recordSuccessfulClick: () => record("successful-click"),
    recordValidInput: () => record("valid-input"),
    getState,
    reset
  };
}
