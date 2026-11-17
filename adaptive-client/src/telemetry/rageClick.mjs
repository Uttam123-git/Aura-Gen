export function createRageClickDetector({
  threshold = 3,
  windowMs = 1000,
  radius = 30
} = {}) {
  let clicks = [];

  return {
    record({ x, y, target, time = Date.now() }) {
      clicks = clicks.filter(click =>
        time >= click.time &&
        time - click.time <= windowMs &&
        click.target === target &&
        Math.hypot(click.x - x, click.y - y) <= radius
      );

      clicks.push({ x, y, target, time });

      if (clicks.length >= threshold) {
        clicks = [];
        return true;
      }

      return false;
    },

    reset() {
      clicks = [];
    }
  };
}
