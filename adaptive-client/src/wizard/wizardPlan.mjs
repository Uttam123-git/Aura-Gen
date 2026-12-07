import { financialFields } from "../financial/formSchema.mjs";

export function normalizeWizardPlan(plan) {
  const fields = financialFields.map(field => field.name);

  const fallback = {
    order: fields,
    helpMode: "standard",
    personalized: false
  };

  if (
    !plan ||
    !Array.isArray(plan.order) ||
    plan.order.length !== fields.length ||
    new Set(plan.order).size !== fields.length ||
    !plan.order.every(name => fields.includes(name)) ||
    !["standard", "detailed", "concise"].includes(plan.helpMode)
  ) {
    return fallback;
  }

  return {
    order: [...plan.order],
    helpMode: plan.helpMode,
    personalized: true
  };
}

export function applyWizardPlan(questions, plan) {
  const normalized = normalizeWizardPlan(plan);

  const registry = new Map(
    questions.map(question => [
      question.name,
      question
    ])
  );

  return normalized.order.map(name => {
    const question = registry.get(name);

    let help = question.help;

    if (normalized.helpMode === "detailed") {
      const details = [question.help];

      if (question.min !== undefined) {
        details.push(`Minimum: ${question.min}.`);
      }

      if (question.max !== undefined) {
        details.push(`Maximum: ${question.max}.`);
      }

      if (question.options) {
        details.push("Choose one of the available options.");
      }

      details.push("This answer is required.");

      help = details.join(" ");
    }

    if (normalized.helpMode === "concise") {
      help = question.options
        ? "Choose an option."
        : "Enter your answer.";
    }

    return {
      ...question,
      help
    };
  });
}
