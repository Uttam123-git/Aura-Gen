export const SECTION_FIELDS = Object.freeze({
  personal: Object.freeze([
    "fullName",
    "age",
    "city",
    "maritalStatus"
  ]),

  employment: Object.freeze([
    "employmentType",
    "occupation",
    "experience",
    "monthlyIncome"
  ]),

  financial: Object.freeze([
    "monthlyExpenses",
    "existingDebt",
    "savings",
    "creditScore"
  ]),

  loan: Object.freeze([
    "loanAmount",
    "loanPurpose",
    "loanTenure",
    "repaymentMethod"
  ]),

  preferences: Object.freeze([
    "contactMethod",
    "processingPriority"
  ])
});

export const SECTION_ORDER = Object.freeze(
  Object.keys(SECTION_FIELDS)
);

export const FIELD_NAMES = Object.freeze(
  Object.values(SECTION_FIELDS).flat()
);

export function createDefaultWizardPlan() {
  return {
    sectionOrder: [...SECTION_ORDER],
    priorityFields: [],
    guidance: "standard",
    density: "comfortable"
  };
}

export function validateWizardPlan(plan) {
  const errors = [];

  if (
    !plan ||
    typeof plan !== "object" ||
    Array.isArray(plan)
  ) {
    return {
      valid: false,
      errors: ["Wizard plan must be an object"],
      plan: null
    };
  }

  const allowedKeys = [
    "sectionOrder",
    "priorityFields",
    "guidance",
    "density"
  ];

  if (
    Object.keys(plan).some(
      key => !allowedKeys.includes(key)
    )
  ) {
    errors.push("Unsupported wizard configuration property");
  }

  if (
    !Array.isArray(plan.sectionOrder) ||
    plan.sectionOrder.length !== SECTION_ORDER.length ||
    new Set(plan.sectionOrder).size !== SECTION_ORDER.length ||
    !plan.sectionOrder.every(
      section => SECTION_ORDER.includes(section)
    )
  ) {
    errors.push("Every approved section must appear exactly once");
  }

  if (
    !Array.isArray(plan.priorityFields) ||
    plan.priorityFields.length > FIELD_NAMES.length ||
    new Set(plan.priorityFields).size !== plan.priorityFields.length ||
    !plan.priorityFields.every(
      field => FIELD_NAMES.includes(field)
    )
  ) {
    errors.push("Invalid priority field configuration");
  }

  if (
    !["standard", "detailed"].includes(plan.guidance)
  ) {
    errors.push("Invalid guidance mode");
  }

  if (
    !["compact", "comfortable"].includes(plan.density)
  ) {
    errors.push("Invalid presentation density");
  }

  if (errors.length > 0) {
    return {
      valid: false,
      errors,
      plan: null
    };
  }

  return {
    valid: true,
    errors: [],
    plan: {
      sectionOrder: [...plan.sectionOrder],
      priorityFields: [...plan.priorityFields],
      guidance: plan.guidance,
      density: plan.density
    }
  };
}

export function normalizeWizardPlan(plan) {
  const validation = validateWizardPlan(plan);

  return validation.valid
    ? validation.plan
    : createDefaultWizardPlan();
}
