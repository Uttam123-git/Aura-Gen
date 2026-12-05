import {
  createTelemetryCollector
} from "./collector.mjs";

export const SECTION_IDS = Object.freeze([
  "personal",
  "employment",
  "financial",
  "loan",
  "preferences"
]);

export function normalizeSection(section) {
  return SECTION_IDS.includes(section)
    ? section
    : null;
}

export function createContextTracker({
  clock = Date.now,
  windowMs = 30000
} = {}) {
  const collectors = new Map(
    SECTION_IDS.map(id => [
      id,
      createTelemetryCollector({
        clock,
        windowMs
      })
    ])
  );

  let activeSection = null;
  let focusedSection = null;

  function activate(section) {
    activeSection = normalizeSection(section);
    return activeSection;
  }

  function record(section, method, ...args) {
    const id = normalizeSection(section);

    if (!id) return false;

    const collector = collectors.get(id);

    switch (method) {
      case "click":
        collector.click(...args);
        break;

      case "move":
        collector.move(...args);
        break;

      case "validationError":
        collector.validationError();
        break;

      default:
        return false;
    }

    return true;
  }

  function focus(section) {
    if (focusedSection) {
      collectors.get(focusedSection).blur();
    }

    focusedSection = activate(section);

    if (focusedSection) {
      collectors.get(focusedSection).focus();
    }
  }

  function activity(section) {
    const id = normalizeSection(section);

    if (id && id === focusedSection) {
      collectors.get(id).activity();
    }
  }

  function blur() {
    if (focusedSection) {
      collectors.get(focusedSection).blur();
    }

    focusedSection = null;
  }

  function snapshot() {
    return {
      activeSection,
      sections: SECTION_IDS.map(section => ({
        section,
        metrics: collectors.get(section).snapshot()
      }))
    };
  }

  function pause() {
    blur();

    for (const collector of collectors.values()) {
      collector.pause();
    }
  }

  function resume() {
    for (const collector of collectors.values()) {
      collector.resume();
    }
  }

  function reset() {
    activeSection = null;
    focusedSection = null;

    for (const collector of collectors.values()) {
      collector.reset();
    }
  }

  return {
    activate,
    record,
    focus,
    activity,
    blur,
    snapshot,
    pause,
    resume,
    reset
  };
}
