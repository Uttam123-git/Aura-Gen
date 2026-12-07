import {
  extractWizardPlan,
  wizardPlanInstructions
} from "./wizardPlan.js";
import {
  buildGenerationMessages,
  buildRepairMessages
} from "./fewShot.js";

import {
  validateAdaptiveGeneration
} from "../security/secureGeneration.js";

export const STRICT_REQUIREMENTS = `
STRICT ADAPTIVE RENDERING REQUIREMENTS:
- Return one named default function without parameters.
- The function must contain only one JSX return statement.
- Use named imports from @auragen/ui only.
- Use static JSX text and literal props.
- Do not use hooks, variables, event handlers or function calls.
- Do not use member expressions, browser APIs or dynamic imports.
- Do not use spread attributes or executable expressions.
- Do not include personal or financial values.
- The trusted host will provide interactive behavior.
- Return the required JSON output contract.
`;

const MAX_RESPONSE_LENGTH = 100000;

function safeDiagnostics(diagnostics) {
  if (!Array.isArray(diagnostics)) return [];

  return diagnostics.slice(0, 20).map(item => ({
    code: String(item?.code ?? "VALIDATION_ERROR")
      .slice(0, 100),

    message: String(item?.message ?? "Invalid output")
      .slice(0, 500)
  }));
}

export async function generateSecureAdaptiveUI(
  request,
  generate,
  {
    maxRepairs = 2,
    exampleLimit = 2
  } = {}
) {
  if (
    typeof request !== "string" ||
    !request.trim() ||
    request.length > 10000
  ) {
    throw new TypeError("Invalid adaptive request");
  }

  if (typeof generate !== "function") {
    throw new TypeError("Generation adapter required");
  }

  if (
    !Number.isInteger(maxRepairs) ||
    maxRepairs < 0 ||
    maxRepairs > 3
  ) {
    throw new RangeError("Invalid repair limit");
  }

  const startedAt = Date.now();

  const secureRequest =
    request + "\n\n" + STRICT_REQUIREMENTS + "\n\n" + wizardPlanInstructions();

  const initial = buildGenerationMessages(
    secureRequest,
    { exampleLimit }
  );

  let messages = initial.messages;

  const attempts = [];

  for (
    let attempt = 0;
    attempt <= maxRepairs;
    attempt++
  ) {
    const attemptStartedAt = Date.now();

    const response = await generate(messages);

    let validation;

    if (
      typeof response !== "string" ||
      response.length > MAX_RESPONSE_LENGTH
    ) {
      validation = {
        valid: false,
        output: null,
        diagnostics: [{
          code: "INVALID_RESPONSE_SIZE",
          message: "Return bounded JSON response text"
        }]
      };
    } else {
      validation = validateAdaptiveGeneration(
        response,
        {
          allowedComponents: initial.allowedComponents
        }
      );
    }

    const diagnostics = safeDiagnostics(
      validation.diagnostics
    );

    attempts.push({
      attempt: attempt + 1,
      valid: validation.valid,
      diagnostics,
      durationMs: Math.max(
        0,
        Date.now() - attemptStartedAt
      )
    });

    if (validation.valid) {
      return {
        valid: true,
        output: {
          ...validation.output,
          wizardPlan: extractWizardPlan(response)
        },
        attempts,
        metadata: {
          attemptCount: attempts.length,
          repaired: attempt > 0,
          durationMs: Math.max(
            0,
            Date.now() - startedAt
          )
        }
      };
    }

    if (attempt < maxRepairs) {
      const previousOutput =
        typeof response === "string" &&
        response.length <= 20000
          ? response
          : "[Invalid or oversized response omitted]";

      messages = buildRepairMessages(
        secureRequest,
        previousOutput,
        diagnostics
      ).messages;
    }
  }

  return {
    valid: false,
    output: null,
    attempts,
    metadata: {
      attemptCount: attempts.length,
      repaired: false,
      durationMs: Math.max(
        0,
        Date.now() - startedAt
      )
    }
  };
}

