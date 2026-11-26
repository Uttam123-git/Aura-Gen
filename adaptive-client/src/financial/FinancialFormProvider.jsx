"use client";

import {
  createContext,
  useContext,
  useReducer,
  useMemo,
  useCallback
} from "react";

import {
  createFormState,
  formReducer,
  getFormSummary
} from "./formState.mjs";

const FinancialFormContext = createContext(null);

export function FinancialFormProvider({ children }) {
  const [state, dispatch] = useReducer(
    formReducer,
    undefined,
    createFormState
  );

  const updateField = useCallback((name, value) => {
    dispatch({
      type: "UPDATE_FIELD",
      name,
      value
    });
  }, []);

  const touchField = useCallback(name => {
    dispatch({
      type: "TOUCH_FIELD",
      name
    });
  }, []);

  const validate = useCallback(() => {
    dispatch({ type: "VALIDATE" });
  }, []);

  const submit = useCallback(() => {
    dispatch({ type: "SUBMIT" });
  }, []);

  const adapt = useCallback(() => {
    dispatch({ type: "ADAPT" });
  }, []);

  const restore = useCallback(() => {
    dispatch({ type: "RESTORE" });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: "RESET" });
  }, []);

  const summary = useMemo(
    () => getFormSummary(state),
    [state]
  );

  const context = useMemo(() => ({
    state,
    summary,
    updateField,
    touchField,
    validate,
    submit,
    adapt,
    restore,
    reset
  }), [
    state,
    summary,
    updateField,
    touchField,
    validate,
    submit,
    adapt,
    restore,
    reset
  ]);

  return (
    <FinancialFormContext.Provider value={context}>
      {children}
    </FinancialFormContext.Provider>
  );
}

export function useFinancialForm() {
  const context = useContext(FinancialFormContext);

  if (!context) {
    throw new Error(
      "useFinancialForm requires FinancialFormProvider"
    );
  }

  return context;
}
