import {
  financialFields,
  createInitialValues,
  validateApplication,
  validateField,
  calculateCompletion
} from "./formSchema.mjs";

const fieldMap = new Map(
  financialFields.map(field => [field.name, field])
);

export function createFormState() {
  return {
    values: createInitialValues(),
    errors: {},
    touched: {},
    mode: "standard",
    submitted: false,
    adaptationCount: 0,
    revision: 0
  };
}

export function formReducer(state, action) {
  switch (action.type) {
    case "UPDATE_FIELD": {
      const field = fieldMap.get(action.name);

      if (!field || typeof action.value !== "string") {
        return state;
      }

      if (action.value.length > 120) {
        return state;
      }

      const errors = { ...state.errors };

      delete errors[action.name];

      return {
        ...state,
        values: {
          ...state.values,
          [action.name]: action.value
        },
        errors,
        submitted: false,
        revision: state.revision + 1
      };
    }

    case "TOUCH_FIELD": {
      const field = fieldMap.get(action.name);

      if (!field) return state;

      const error = validateField(
        field,
        state.values[action.name]
      );

      const errors = { ...state.errors };

      if (error) {
        errors[action.name] = error;
      } else {
        delete errors[action.name];
      }

      return {
        ...state,
        errors,
        touched: {
          ...state.touched,
          [action.name]: true
        }
      };
    }

    case "VALIDATE": {
      return {
        ...state,
        errors: validateApplication(state.values),
        submitted: false
      };
    }

    case "SUBMIT": {
      const errors = validateApplication(state.values);

      return {
        ...state,
        errors,
        submitted: Object.keys(errors).length === 0
      };
    }

    case "ADAPT": {
      if (state.mode === "adaptive") return state;

      return {
        ...state,
        mode: "adaptive",
        adaptationCount: state.adaptationCount + 1
      };
    }

    case "RESTORE": {
      if (state.mode === "standard") return state;

      return {
        ...state,
        mode: "standard"
      };
    }

    case "RESET": {
      return createFormState();
    }

    default:
      return state;
  }
}

export function getFormSummary(state) {
  return {
    mode: state.mode,
    completion: calculateCompletion(state.values),
    errorCount: Object.keys(state.errors).length,
    touchedCount: Object.keys(state.touched).length,
    submitted: state.submitted,
    adaptationCount: state.adaptationCount,
    revision: state.revision
  };
}
