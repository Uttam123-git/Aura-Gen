import { createAdaptationPolicy } from "./adaptationPolicy.js";

import { analyzeFrictionContext } from "./contextAnalysis.js";

import { createTemporalFrictionEngine } from "./temporalFriction.js";

import {
  calculateCognitiveLoad
} from "./cognitiveLoad.js";

import {
  generateAdaptiveUI
} from "./adaptivePrompt.js";

export function createAdaptiveSession({
  generate,
  context = {},
  cooldownMs = 30000,
  temporalPolicy = null,
  maxAttempts = 3,
  clock = Date.now
} = {}) {
  if (typeof generate !== "function") {
    throw new TypeError(
      "Generation adapter is required"
    );
  }

  if (
    !Number.isFinite(cooldownMs) ||
    cooldownMs < 0
  ) {
    throw new RangeError(
      "Invalid cooldown duration"
    );
  }

  if (typeof clock !== "function") {
    throw new TypeError(
      "Clock must be a function"
    );
  }

  const temporal = temporalPolicy === null
    ? null
    : createTemporalFrictionEngine(temporalPolicy);

  const policy = createAdaptationPolicy({
    maxAttempts,
    cooldownMs,
    clock
  });

  let busy = false;
  let closed = false;
  let lastAttemptAt = null;
  let lastScore = 0;
  let totalEvents = 0;
  let totalAttempts = 0;
  let successfulAdaptations = 0;
  let failedAdaptations = 0;
  let lastStatus = "idle";

  function getCooldown(now) {
    if (lastAttemptAt === null) {
      return 0;
    }

    return Math.max(
      0,
      cooldownMs - (now - lastAttemptAt)
    );
  }

  function getState() {
    return {
      busy,
      closed,
      lastScore,
      totalEvents,
      totalAttempts,
      successfulAdaptations,
      failedAdaptations,
      lastStatus,
      remainingCooldownMs: getCooldown(clock()),
      policy: policy.getState()
    };
  }

  async function processTelemetry(metrics, telemetryContext = null) {
    if (closed) {
      throw new Error("Session is closed");
    }

    const friction =
      calculateCognitiveLoad(metrics);

    const temporalResult = temporal
      ? temporal.evaluate(metrics, clock())
      : null;

    const contextual = analyzeFrictionContext(
      telemetryContext
    );

    totalEvents++;
    lastScore = friction.score;

    const base = {
      score: friction.score,
      ...(telemetryContext ? {
        context: contextual
      } : {}),
      level: friction.level,
      shouldAdapt: friction.shouldAdapt,
      ...(temporalResult ? {
        temporal: temporalResult
      } : {})
    };

    if (busy) {
      if (temporalResult?.triggerAdaptation) {
        temporal.reset();
      }
      return {
        ...base,
        status: "generation-in-progress",
        triggered: false
      };
    }

    if (
      !friction.shouldAdapt ||
      (temporalResult && !temporalResult.sustained)
    ) {
      lastStatus = "monitoring";

      return {
        ...base,
        status: lastStatus,
        triggered: false
      };
    }

    const remainingCooldownMs =
      getCooldown(clock());

    if (remainingCooldownMs > 0) {
      if (temporalResult?.triggerAdaptation) {
        temporal.reset();
      }
      lastStatus = "cooldown";

      return {
        ...base,
        status: lastStatus,
        triggered: false,
        remainingCooldownMs
      };
    }

    if (
      temporalResult &&
      !temporalResult.triggerAdaptation
    ) {
      lastStatus = "monitoring";

      return {
        ...base,
        status: lastStatus,
        triggered: false
      };
    }

    const decision = policy.begin({
      score: friction.score,
      dominantSection: contextual.dominantSection,
      dominantFactors: friction.dominantFactors
    });

    if (!decision.allowed) {
      if (temporalResult?.triggerAdaptation) {
        temporal.reset();
      }

      lastStatus = "monitoring";

      return {
        ...base,
        status: lastStatus,
        triggered: false,
        policy: decision
      };
    }

    busy = true;
    totalAttempts++;
    lastStatus = "generating";

    try {
      const result = await generateAdaptiveUI(
        metrics,
        {
          ...context,
          frictionContext: contextual,
          adaptationStrategy: decision
        },
        generate
      );

      if (closed) {
        lastStatus = "closed";

        return {
          ...base,
          status: "closed",
          triggered: true,
          generation: null
        };
      }

      if (result.generation?.valid) {
        successfulAdaptations++;
        lastStatus = "adapted";
      } else {
        failedAdaptations++;
        lastStatus = "validation-failed";
      }

      return {
        ...base,
        status: lastStatus,
        triggered: true,
        generation: result.generation,
        policy: decision
      };
    } catch {
      if (closed) {
        lastStatus = "closed";

        return {
          ...base,
          status: "closed",
          triggered: true,
          generation: null
        };
      }

      failedAdaptations++;
      lastStatus = "generation-failed";

      return {
        ...base,
        status: lastStatus,
        triggered: true,
        error: "Adaptive generation failed"
      };
    } finally {
      policy.finish();
      lastAttemptAt = clock();
      busy = false;
    }
  }

  function close() {
    policy.close();
    closed = true;
    lastStatus = "closed";
  }

  return {
    processTelemetry,
    getState,
    close
  };
}


