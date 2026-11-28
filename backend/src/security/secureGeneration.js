import {
  validateGeneration
} from "../prompts/outputContract.js";

import {
  validateAdaptiveSecurity
} from "./adaptiveSecurity.js";

export function validateAdaptiveGeneration(raw, options = {}) {
  const contract = validateGeneration(raw, options);

  if (!contract.valid) {
    return {
      valid: false,
      output: null,
      diagnostics: contract.diagnostics
    };
  }

  const security = validateAdaptiveSecurity(
    contract.output.code
  );

  if (!security.valid) {
    return {
      valid: false,
      output: null,
      diagnostics: security.diagnostics
    };
  }

  return {
    valid: true,
    output: {
      componentName: contract.output.componentName,
      code: contract.output.code,
      explanation: contract.output.explanation
    },
    diagnostics: []
  };
}
