import { selectAdaptationStrategy } from "./adaptationPolicy.js";

import {
  buildContextInstructions,
  resolveSectionStrategy
} from "./sectionStrategies.js";
import {
  calculateCognitiveLoad
} from "./cognitiveLoad.js";

const STRATEGIES = Object.freeze({
  rageClicks:
    "Provide clear button feedback, prevent duplicate submissions and display loading states.",

  hesitationMs:
    "Break complex tasks into smaller steps and provide contextual guidance.",

  erraticMovements:
    "Reduce visual clutter, simplify navigation and emphasize the primary action.",

  inputErrors:
    "Provide inline validation, clear field labels and helpful error messages."
});

const ALLOWED_CONTEXTS = Object.freeze([
  "financial-form",
  "registration-form",
  "dashboard",
  "checkout-form",
  "application-form"
]);

function validateContext(context) {
  if (
    !context ||
    typeof context !== "object" ||
    Array.isArray(context)
  ) {
    throw new TypeError(
      "Context must be an object"
    );
  }

  const interfaceType =
    context.interfaceType ?? "financial-form";

  if (!ALLOWED_CONTEXTS.includes(interfaceType)) {
    throw new RangeError(
      "Unsupported interface type"
    );
  }

  return {
    interfaceType,
    preserveState: true,
    frictionContext: context.frictionContext ?? null
  };
}

export function buildAdaptivePrompt(
  metrics,
  context = {}
) {
  const uiContext = validateContext(context);

  const friction =
    calculateCognitiveLoad(metrics);

  if (!friction.shouldAdapt) {
    return {
      shouldGenerate: false,
      score: friction.score,
      level: friction.level,
      prompt: null,
      strategies: [],
      reason: "Friction below adaptation threshold"
    };
  }

  const strategies = friction.dominantFactors
    .filter((factor) => STRATEGIES[factor])
    .map((factor) => STRATEGIES[factor]);

  const sectionStrategy = resolveSectionStrategy(
    uiContext.frictionContext
  );

  const contextInstructions = buildContextInstructions(
    uiContext.frictionContext
  );

  const decision = selectAdaptationStrategy({
    score: friction.score,
    dominantSection: sectionStrategy.section,
    dominantFactors: friction.dominantFactors
  });

  const prompt = [
    `Redesign the existing ${uiContext.interfaceType}.`,

    `The behavioral friction score is ${friction.score} out of 100.`,

    `The detected friction level is ${friction.level}.`,

    "Create a simplified, responsive, conversational three-step wizard.",

    "Use the application's approved design system and component library.",

    "Include clear labels, input fields, navigation buttons, a stepper and a progress indicator.",

    "Preserve all existing form values and required business rules.",

    "Do not remove required fields or bypass validation.",

    "Do not request or embed personal financial information.",

    ...contextInstructions,

    `Selected adaptation strategy: ${decision.strategy}.`,

    `Preferred wizard help mode: ${decision.helpMode}.`,

    "Prioritize the affected section while retaining every required field.",

    "The host application controls consent, navigation and validation.",

    "Apply these usability improvements:",

    ...strategies.map(
      (strategy, index) =>
        `${index + 1}. ${strategy}`
    ),

    "Ensure keyboard accessibility and clear validation feedback.",

    "Return structured React JSX using only approved components.",

    "Do not use external network requests, dynamic code execution or unsafe HTML."
  ].join("\n");

  return {
    shouldGenerate: true,
    score: friction.score,
    level: friction.level,
    prompt,
    strategies,
    interfaceType: uiContext.interfaceType,
    preserveState: uiContext.preserveState,
    targetSection: sectionStrategy.section,
    sectionStrategy,
    adaptationStrategy: decision,
    reason: "High behavioral friction detected"
  };
}

export async function generateAdaptiveUI(
  metrics,
  context,
  generate
) {
  if (typeof generate !== "function") {
    throw new TypeError(
      "Generation adapter must be a function"
    );
  }

  const adaptation = buildAdaptivePrompt(
    metrics,
    context
  );

  if (!adaptation.shouldGenerate) {
    return {
      ...adaptation,
      generation: null
    };
  }

  const generation = await generate(
    adaptation.prompt
  );

  if (
    !generation ||
    typeof generation !== "object" ||
    typeof generation.valid !== "boolean"
  ) {
    throw new TypeError(
      "Invalid generation response"
    );
  }

  return {
    ...adaptation,
    generation,
    status: generation.valid
      ? "generated"
      : "validation-failed"
  };
}

