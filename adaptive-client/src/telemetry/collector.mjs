import { createRageClickDetector } from "./rageClick.mjs";
import { createCursorTracker } from "./cursorTracker.mjs";
import { createHesitationTracker } from "./hesitationTracker.mjs";
import { createErrorTracker } from "./errorTracker.mjs";

export function createTelemetryCollector({
  clock = Date.now,
  windowMs = 30000
} = {}) {
  if (typeof clock !== "function") {
    throw new TypeError("Invalid clock");
  }

  if (!Number.isFinite(windowMs) || windowMs <= 0) {
    throw new RangeError("Invalid observation window");
  }

  const rageDetector = createRageClickDetector();
  const cursorTracker = createCursorTracker();
  const hesitationTracker = createHesitationTracker({ clock });
  const errorTracker = createErrorTracker({ clock, windowMs });

  let rageEvents = [];
  let movementEvents = [];
  let paused = false;

  function prune() {
    const now = clock();

    rageEvents = rageEvents.filter(
      time => now - time < windowMs
    );

    movementEvents = movementEvents.filter(
      time => now - time < windowMs
    );
  }

  function click(x, y, target) {
    if (paused) return false;

    const time = clock();

    const detected = rageDetector.record({
      x,
      y,
      target,
      time
    });

    if (detected) {
      rageEvents.push(time);
    }

    prune();

    return detected;
  }

  function move(x, y) {
    if (paused) return false;

    const time = clock();

    const result = cursorTracker.record(x, y, time);

    if (result.erratic) {
      movementEvents.push(time);
    }

    prune();

    return result.erratic;
  }

  function focus() {
    if (!paused) hesitationTracker.focus();
  }

  function activity() {
    if (!paused) hesitationTracker.activity();
  }

  function blur() {
    hesitationTracker.blur();
  }

  function validationError() {
    if (!paused) errorTracker.recordValidationError();
  }

  function failedClick() {
    if (!paused) errorTracker.recordFailedClick();
  }

  function successfulClick() {
    if (!paused) errorTracker.recordSuccessfulClick();
  }

  function validInput() {
    if (!paused) errorTracker.recordValidInput();
  }

  function snapshot() {
    prune();

    if (paused) {
      return {
        rageClicks: 0,
        hesitationMs: 0,
        erraticMovements: 0,
        inputErrors: 0
      };
    }

    const errors = errorTracker.getState();

    return {
      rageClicks: rageEvents.length,
      hesitationMs: hesitationTracker.getHesitation(),
      erraticMovements: movementEvents.length,
      inputErrors: errors.totalErrors
    };
  }

  function getDiagnostics() {
    return {
      paused,
      windowMs,
      metrics: snapshot(),
      rage: rageDetector.getState(),
      cursor: cursorTracker.getState(),
      hesitation: hesitationTracker.getState(),
      errors: errorTracker.getState()
    };
  }

  function pause() {
    if (paused) return;

    paused = true;
    hesitationTracker.pause();
    cursorTracker.reset();
    rageDetector.reset();
  }

  function resume() {
    if (!paused) return;

    paused = false;
    hesitationTracker.resume();
  }

  function reset() {
    rageEvents = [];
    movementEvents = [];

    rageDetector.reset();
    cursorTracker.reset();
    hesitationTracker.reset();
    errorTracker.reset();

    paused = false;
  }

  return {
    click,
    move,
    focus,
    activity,
    blur,
    validationError,
    failedClick,
    successfulClick,
    validInput,
    snapshot,
    getDiagnostics,
    pause,
    resume,
    reset
  };
}
