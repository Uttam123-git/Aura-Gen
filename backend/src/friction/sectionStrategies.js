const SECTION_STRATEGIES = Object.freeze({
  personal: {
    title: "Personal Information",
    guidance: [
      "Use short, familiar questions.",
      "Explain required fields clearly.",
      "Avoid unnecessary personal information."
    ]
  },

  employment: {
    title: "Employment Details",
    guidance: [
      "Separate employment type from occupation.",
      "Explain income and experience requirements.",
      "Use clear option labels."
    ]
  },

  financial: {
    title: "Financial Information",
    guidance: [
      "Explain financial terminology in plain language.",
      "Distinguish expenses, savings and existing debt.",
      "Present one financial concept at a time.",
      "Do not provide personalized financial advice."
    ]
  },

  loan: {
    title: "Loan Requirements",
    guidance: [
      "Separate loan amount, purpose and repayment period.",
      "Explain repayment terminology.",
      "Display units clearly.",
      "Preserve all existing validation constraints."
    ]
  },

  preferences: {
    title: "Application Preferences",
    guidance: [
      "Present concise option descriptions.",
      "Explain the differences between available choices.",
      "Avoid selecting preferences automatically."
    ]
  }
});

export function resolveSectionStrategy(context) {
  const section = context?.dominantSection;

  if (
    typeof section !== "string" ||
    !Object.hasOwn(SECTION_STRATEGIES, section)
  ) {
    return {
      section: null,
      title: "Complete application",
      guidance: [
        "Simplify the overall application.",
        "Use progressive disclosure.",
        "Present one task at a time."
      ]
    };
  }

  const strategy = SECTION_STRATEGIES[section];

  return {
    section,
    title: strategy.title,
    guidance: [...strategy.guidance]
  };
}

export function buildContextInstructions(context) {
  const strategy = resolveSectionStrategy(context);

  return [
    `Priority interface area: ${strategy.title}.`,
    "Prioritize this area without removing other required fields.",
    ...strategy.guidance.map(item => `- ${item}`),
    "Use only generic guidance and approved interface metadata.",
    "Never invent user answers or financial values."
  ];
}
