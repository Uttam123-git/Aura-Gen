export function createCursorTracker({
  velocityThreshold = 1.5
} = {}) {
  let previous = null;
  let previousAngle = null;

  return {
    record(x, y, time = Date.now()) {
      const current = { x, y, time };

      if (!previous) {
        previous = current;
        return { velocity: 0, erratic: false };
      }

      const elapsed = time - previous.time;

      if (elapsed <= 0) {
        return { velocity: 0, erratic: false };
      }

      const dx = x - previous.x;
      const dy = y - previous.y;
      const distance = Math.hypot(dx, dy);
      const velocity = distance / elapsed;
      const angle = Math.atan2(dy, dx);

      const turn = previousAngle === null
        ? 0
        : Math.abs(Math.atan2(
            Math.sin(angle - previousAngle),
            Math.cos(angle - previousAngle)
          ));

      const erratic =
        velocity >= velocityThreshold &&
        turn >= Math.PI / 2;

      previous = current;

      if (distance > 0) {
        previousAngle = angle;
      }

      return { velocity, erratic };
    },

    reset() {
      previous = null;
      previousAngle = null;
    }
  };
}
