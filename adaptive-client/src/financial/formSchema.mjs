export const financialSections = [
  {
    id: "personal",
    title: "Personal Information",
    fields: [
      { name: "fullName", label: "Full name", type: "text" },
      { name: "age", label: "Age", type: "number", min: 18, max: 100 },
      { name: "city", label: "City", type: "text" },
      { name: "maritalStatus", label: "Marital status", options: ["Single", "Married", "Other"] }
    ]
  },
  {
    id: "employment",
    title: "Employment Details",
    fields: [
      { name: "employmentType", label: "Employment type", options: ["Salaried", "Self-employed", "Student", "Other"] },
      { name: "occupation", label: "Occupation", type: "text" },
      { name: "experience", label: "Years of experience", type: "number", min: 0, max: 80 },
      { name: "monthlyIncome", label: "Monthly income (INR)", type: "number", min: 0 }
    ]
  },
  {
    id: "financial",
    title: "Financial Information",
    fields: [
      { name: "monthlyExpenses", label: "Monthly expenses (INR)", type: "number", min: 0 },
      { name: "existingDebt", label: "Existing debt (INR)", type: "number", min: 0 },
      { name: "savings", label: "Total savings (INR)", type: "number", min: 0 },
      { name: "creditScore", label: "Credit score", type: "number", min: 300, max: 900 }
    ]
  },
  {
    id: "loan",
    title: "Loan Requirements",
    fields: [
      { name: "loanAmount", label: "Requested loan amount (INR)", type: "number", min: 1000 },
      { name: "loanPurpose", label: "Loan purpose", options: ["Education", "Personal", "Business", "Home", "Vehicle"] },
      { name: "loanTenure", label: "Repayment period (months)", type: "number", min: 6, max: 360 },
      { name: "repaymentMethod", label: "Repayment method", options: ["Monthly", "Quarterly"] }
    ]
  },
  {
    id: "preferences",
    title: "Application Preferences",
    fields: [
      { name: "contactMethod", label: "Preferred contact method", options: ["Email", "Phone"] },
      { name: "processingPriority", label: "Processing priority", options: ["Standard", "Express"] }
    ]
  }
];

export const financialFields = financialSections.flatMap(
  section => section.fields
);

export function createInitialValues() {
  return Object.fromEntries(
    financialFields.map(field => [field.name, ""])
  );
}

export function validateField(field, value) {
  if (value === undefined || value === null ||
      String(value).trim() === "") {
    return `${field.label} is required`;
  }

  if (field.options && !field.options.includes(value)) {
    return "Choose a valid option";
  }

  if (field.type === "number") {
    const number = Number(value);

    if (!Number.isFinite(number)) {
      return "Enter a valid number";
    }

    if (field.min !== undefined && number < field.min) {
      return `Minimum allowed value is ${field.min}`;
    }

    if (field.max !== undefined && number > field.max) {
      return `Maximum allowed value is ${field.max}`;
    }
  }

  if (field.type === "text" && String(value).length > 120) {
    return "Maximum length is 120 characters";
  }

  return null;
}

export function validateApplication(values) {
  const errors = {};

  for (const field of financialFields) {
    const error = validateField(field, values[field.name]);

    if (error) errors[field.name] = error;
  }

  return errors;
}

export function calculateCompletion(values) {
  const completed = financialFields.filter(
    field => !validateField(field, values[field.name])
  ).length;

  return Math.round(
    completed / financialFields.length * 100
  );
}
