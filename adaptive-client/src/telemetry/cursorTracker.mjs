export function createCursorTracker({
  velocityThreshold = 1.5,
  angleThreshold = Math.PI / 2,
  minimumDistance = 5,
  maximumGapMs = 1000
} = {}) {
  if (![
    velocityThreshold,
    angleThreshold,
    minimumDistance,
    maximumGapMs
  ].every(value => Number.isFinite(value) && value > 0)) {
    throw new RangeError("Invalid tracking configuration");
  }

  if (angleThreshold > Math.PI) {
    throw new RangeError("Invalid angle threshold");
  }

  let previous = null;
  let previousAngle = null;
  let totalMovements = 0;
  let erraticMovements = 0;
  let peakVelocity = 0;
  let totalDistance = 0;

  function record(x, y, time = Date.now()) {
    if (![x, y, time].every(Number.isFinite)) {
      throw new TypeError("Invalid cursor coordinates");
    }

    const current = { x, y, time };

    const idle = {
      velocity: 0,
      distance: 0,
      directionChange: 0,
      erratic: false
    };

    if (!previous) {
      previous = current;
      return idle;
    }

    const elapsed = time - previous.time;

    if (elapsed < 0) {
      throw new RangeError("Timestamp cannot move backwards");
    }

    if (elapsed === 0) {
      return idle;
    }

    if (elapsed > maximumGapMs) {
      previous = current;
      previousAngle = null;
      return idle;
    }

    const dx = x - previous.x;
    const dy = y - previous.y;

    const distance = Math.hypot(dx, dy);
    const velocity = distance / elapsed;

    previous = current;

    if (distance < minimumDistance) {
      return {
        ...idle,
        distance,
        velocity
      };
    }

    const angle = Math.atan2(dy, dx);

    const directionChange =
      previousAngle === null
        ? 0
        : Math.abs(Math.atan2(
            Math.sin(angle - previousAngle),
            Math.cos(angle - previousAngle)
          ));

    const erratic =
      velocity >= velocityThreshold &&
      directionChange >= angleThreshold;

    totalMovements++;
    totalDistance += distance;

    peakVelocity = Math.max(
      peakVelocity,
      velocity
    );

    if (erratic) {
      erraticMovements++;
    }

    previousAngle = angle;

    return {
      velocity,
      distance,
      directionChange,
      erratic
    };
  }

  function getState() {
    return {
      totalMovements,
      erraticMovements,
      peakVelocity,
      totalDistance,
      erraticRatio: totalMovements === 0
        ? 0
        : erraticMovements / totalMovements
    };
  }

  function reset() {
    previous = null;
    previousAngle = null;
    totalMovements = 0;
    erraticMovements = 0;
    peakVelocity = 0;
    totalDistance = 0;
  }

  return { record, getState, reset };
}
