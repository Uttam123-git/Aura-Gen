"use client";

import {
  useReducer,
  useCallback
} from "react";

import {
  createAdaptationState,
  adaptationReducer
} from "../adaptation/adaptationState.mjs";

export function useAdaptation() {
  const [adaptation, dispatch] = useReducer(
    adaptationReducer,
    undefined,
    createAdaptationState
  );

  const receiveResult = useCallback(result => {
    dispatch({
      type: "SERVER_RESULT",
      result
    });
  }, []);

  const accept = useCallback(() => {
    dispatch({ type: "ACCEPT" });
  }, []);

  const reject = useCallback(() => {
    dispatch({ type: "REJECT" });
  }, []);

  const restore = useCallback(() => {
    dispatch({ type: "RESTORE" });
  }, []);

  const disconnect = useCallback(() => {
    dispatch({ type: "DISCONNECT" });
  }, []);

  const rearm = useCallback(() => {
    dispatch({ type: "REARM" });
  }, []);

  const reset = useCallback(() => {
    dispatch({ type: "RESET" });
  }, []);

  return {
    adaptation,
    receiveResult,
    accept,
    reject,
    restore,
    disconnect,
    rearm,
    reset
  };
}
