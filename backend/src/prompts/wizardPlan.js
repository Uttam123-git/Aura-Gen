export const FIELD_IDS = Object.freeze([
  "fullName", "age", "city", "maritalStatus",
  "employmentType", "occupation", "experience",
  "monthlyIncome", "monthlyExpenses", "existingDebt",
  "savings", "creditScore", "loanAmount", "loanPurpose",
  "loanTenure", "repaymentMethod", "contactMethod",
  "processingPriority"
]);

export const HELP_MODES = Object.freeze([
  "standard", "detailed", "concise"
]);

export function validateWizardPlan(plan) {
  if (!plan || typeof plan !== "object") return null;

  if (
    !Array.isArray(plan.order) ||
    plan.order.length !== FIELD_IDS.length ||
    new Set(plan.order).size !== FIELD_IDS.length ||
    !plan.order.every(id => FIELD_IDS.includes(id)) ||
    !HELP_MODES.includes(plan.helpMode)
  ) {
    return null;
  }

  return {
    order: [...plan.order],
    helpMode: plan.helpMode
  };
}

export function createDefaultPlan() {
  return {
    order: [...FIELD_IDS],
    helpMode: "standard"
  };
}

export function extractWizardPlan(response) {
  try {
    return validateWizardPlan(JSON.parse(response).wizardPlan);
  } catch {
    return null;
  }
}

export function wizardPlanInstructions() {
  return [
    "Include a wizardPlan property in the JSON response.",
    "wizardPlan must contain order and helpMode.",
    "Order every approved field exactly once.",
    "Prioritize fields related to the detected friction.",
    "Approved fields: " + FIELD_IDS.join(", "),
    "Allowed helpMode values: " + HELP_MODES.join(", "),
    "Never include field values or change validation rules."
  ].join("\n");
}
