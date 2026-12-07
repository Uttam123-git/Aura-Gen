export function createAdaptationState() {
  return {
    phase: "idle",
    candidate: null,
    accepted: null,
    generatedCount: 0,
    acceptedCount: 0,
    rejectedCount: 0,
    error: null
  };
}

export function adaptationReducer(state, action) {
  switch (action.type) {
    case "SERVER_RESULT": {
      const result = action.result;

      if (!result || result.type !== "telemetry-result") {
        return state;
      }

      if (state.phase === "active" ||
          state.phase === "ready" ||
          state.phase === "dismissed") {
        return state;
      }

      if (result.status === "generation-in-progress") {
        return {
          ...state,
          phase: "generating",
          error: null
        };
      }

      if (result.status === "adapted") {
        const output = result.generation?.output;

        if (
          result.generation?.valid !== true ||
          typeof output?.code !== "string" ||
          typeof output?.componentName !== "string" ||
          output.code.length === 0 ||
          output.code.length > 50000
        ) {
          return {
            ...state,
            phase: "failed",
            error: "Invalid generation response"
          };
        }

        return {
          ...state,
          phase: "ready",
          candidate: {
            componentName: output.componentName,
            code: output.code,
            compiled: output.compiled ?? null,
            wizardPlan: output.wizardPlan ?? null,
            explanation: typeof output.explanation === "string"
              ? output.explanation.slice(0, 2000)
              : "",
            score: result.score
          },
          generatedCount: state.generatedCount + 1,
          error: null
        };
      }

      if (
        result.status === "generation-failed" ||
        result.status === "validation-failed"
      ) {
        return {
          ...state,
          phase: "failed",
          error: "Unable to generate an approved interface"
        };
      }

      return state;
    }

    case "ACCEPT": {
      if (state.phase !== "ready" || !state.candidate) {
        return state;
      }

      return {
        ...state,
        phase: "active",
        accepted: state.candidate,
        candidate: null,
        acceptedCount: state.acceptedCount + 1
      };
    }

    case "REJECT": {
      if (state.phase !== "ready") return state;

      return {
        ...state,
        phase: "dismissed",
        candidate: null,
        rejectedCount: state.rejectedCount + 1
      };
    }

    case "RESTORE": {
      if (state.phase !== "active") return state;

      return {
        ...state,
        phase: "dismissed",
        accepted: null
      };
    }

    case "DISCONNECT": {
      if (
        state.phase === "active" ||
        state.phase === "ready" ||
        state.phase === "dismissed"
      ) {
        return state;
      }

      return {
        ...state,
        phase: "idle",
        candidate: null,
        error: null
      };
    }

    case "REARM": {
      if (state.phase === "active") return state;

      return {
        ...state,
        phase: "idle",
        candidate: null,
        error: null
      };
    }

    case "RESET":
      return createAdaptationState();

    default:
      return state;
  }
}



