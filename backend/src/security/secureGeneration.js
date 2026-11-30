import {
  validateGeneration
} from "../prompts/outputContract.js";

import {
  validateAdaptiveSecurity
} from "./adaptiveSecurity.js";

import {
  compileAdaptiveComponent,
  CompilationError
} from "../compiler/componentCompiler.js";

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

  try {
    const compiled = compileAdaptiveComponent(
      contract.output.code
    );

    if (
      compiled.componentName !==
      contract.output.componentName
    ) {
      return {
        valid: false,
        output: null,
        diagnostics: [{
          code: "COMPILER_NAME_MISMATCH",
          message: "Compiled component name does not match contract"
        }]
      };
    }

    return {
      valid: true,
      output: {
        componentName: contract.output.componentName,
        code: contract.output.code,
        explanation: contract.output.explanation,
        compiled
      },
      diagnostics: []
    };
  } catch (error) {
    return {
      valid: false,
      output: null,
      diagnostics: [{
        code: "COMPILATION_FAILED",
        message: error instanceof CompilationError
          ? error.message
          : "Unable to compile generated component"
      }]
    };
  }
}
