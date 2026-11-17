export function createRageClickDetector({
  threshold = 3,
  windowMs = 1000,
  radius = 30
} = {}) {
  if (!Number.isInteger(threshold) || threshold < 2) {
    throw new RangeError("Threshold must be an integer >= 2");
  }

  if (!Number.isFinite(windowMs) || windowMs <= 0) {
    throw new RangeError("Invalid time window");
  }

  if (!Number.isFinite(radius) || radius < 0) {
    throw new RangeError("Invalid detection radius");
  }

  let clicks = [];
  let lastTime = null;
  let detections = 0;

  function record({
    x,
    y,
    target,
    time = Date.now()
  }) {
    if (![x, y, time].every(Number.isFinite)) {
      throw new TypeError("Invalid click coordinates or timestamp");
    }

    if (target === null || target === undefined) {
      throw new TypeError("Click target is required");
    }

    if (lastTime !== null && time < lastTime) {
      throw new RangeError("Timestamp cannot move backwards");
    }

    lastTime = time;

    clicks = clicks.filter(click =>
      time - click.time <= windowMs &&
      click.target === target &&
      Math.hypot(click.x - x, click.y - y) <= radius
    );

    clicks.push({ x, y, target, time });

    if (clicks.length >= threshold) {
      detections++;
      clicks = [];
      return true;
    }

    return false;
  }

  function getState() {
    return {
      pendingClicks: clicks.length,
      detections,
      threshold,
      windowMs,
      radius
    };
  }

  function reset() {
    clicks = [];
    lastTime = null;
    detections = 0;
  }

  return { record, getState, reset };
}
