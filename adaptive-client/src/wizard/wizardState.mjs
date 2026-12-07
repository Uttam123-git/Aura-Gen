import { applyWizardPlan } from "./wizardPlan.mjs";

import {
  financialSections,
  financialFields,
  validateField,
  validateApplication
} from "../financial/formSchema.mjs";

const QUESTIONS = {
  fullName: "What is your full name?",
  age: "How old are you?",
  city: "Which city do you live in?",
  maritalStatus: "What is your marital status?",
  employmentType: "What is your current employment status?",
  occupation: "What is your occupation?",
  experience: "How many years of work experience do you have?",
  monthlyIncome: "What is your monthly income in rupees?",
  monthlyExpenses: "How much do you spend each month?",
  existingDebt: "How much outstanding debt do you currently have?",
  savings: "What are your total savings?",
  creditScore: "What is your credit score?",
  loanAmount: "How much would you like to borrow?",
  loanPurpose: "What do you need the loan for?",
  loanTenure: "Over how many months would you like to repay the loan?",
  repaymentMethod: "How frequently would you prefer to repay?",
  contactMethod: "How would you prefer to be contacted?",
  processingPriority: "Which processing option would you prefer?"
};

const HELP = {
  monthlyIncome: "Enter your approximate monthly income in INR.",
  monthlyExpenses: "Include your regular monthly expenses.",
  existingDebt: "Enter zero if you have no outstanding debt.",
  savings: "Enter your approximate total savings in INR.",
  creditScore: "Enter a number between 300 and 900.",
  loanAmount: "The minimum demo loan amount is INR 1000.",
  loanTenure: "Choose a repayment period between 6 and 360 months.",
  experience: "Enter zero if you have no work experience."
};

export const wizardQuestions = Object.freeze(
  financialSections.flatMap(section =>
    section.fields.map(field => Object.freeze({
      ...field,
      sectionId: section.id,
      sectionTitle: section.title,
      question: QUESTIONS[field.name] || field.label,
      help: HELP[field.name] || "Enter your answer to continue."
    }))
  )
);

export const REVIEW_INDEX = wizardQuestions.length;

export function findFirstIncomplete(values = {}, questions = wizardQuestions) {
  const index = questions.findIndex(
    field => validateField(field, values[field.name])
  );

  return index === -1 ? REVIEW_INDEX : index;
}

export function createWizardState(values = {}, plan = null) {
  return {
    index: findFirstIncomplete(values, applyWizardPlan(wizardQuestions, plan)),
    error: null
  };
}

export function getCurrentQuestion(index, questions = wizardQuestions) {
  if (!Number.isInteger(index)) return null;

  return questions[index] ?? null;
}

export function getWizardProgress(values = {}) {
  const completed = financialFields.filter(
    field => !validateField(field, values[field.name])
  ).length;

  return {
    completed,
    total: wizardQuestions.length,
    percentage: Math.round(
      completed / wizardQuestions.length * 100
    )
  };
}

export function wizardReducer(state, action, questions = wizardQuestions) {
  switch (action.type) {
    case "NEXT": {
      const question = getCurrentQuestion(state.index, questions);

      if (!question) return state;

      const error = validateField(
        question,
        action.values?.[question.name]
      );

      if (error) {
        return {
          ...state,
          error
        };
      }

      return {
        index: Math.min(state.index + 1, REVIEW_INDEX),
        error: null
      };
    }

    case "BACK":
      return {
        index: Math.max(0, state.index - 1),
        error: null
      };

    case "EDIT": {
      const index = questions.findIndex(
        question => question.name === action.name
      );

      if (index === -1) return state;

      return {
        index,
        error: null
      };
    }

    case "REVIEW": {
      const errors = validateApplication(action.values ?? {});

      if (Object.keys(errors).length > 0) {
        return {
          index: findFirstIncomplete(action.values, questions),
          error: "Complete all required answers before reviewing."
        };
      }

      return {
        index: REVIEW_INDEX,
        error: null
      };
    }

    case "CLEAR_ERROR":
      return {
        ...state,
        error: null
      };

    case "RESUME":
      return {
        index: findFirstIncomplete(action.values, questions),
        error: null
      };

    default:
      return state;
  }
}

