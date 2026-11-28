import {
  createApp,
  createLLMAdapter
} from "./index.js";

import {
  generateValidatedUI
} from "../prompts/generationWorkflow.js";

import {
  createTelemetryGateway
} from "../realtime/telemetryGateway.js";

import {
  validateAdaptiveGeneration
} from "../security/secureGeneration.js";

export function createIntegratedApp({
  generate = createLLMAdapter(),
  cooldownMs = 30000
} = {}) {
  const server = createApp({ generate });

  const gateway = createTelemetryGateway({
    server,
    cooldownMs,

    async generate(request) {
      const secureRequest = request + `

STRICT ADAPTIVE RENDERING REQUIREMENTS:
- Return one named default function without parameters.
- The function must contain only one JSX return statement.
- Use named imports from @auragen/ui only.
- Use static JSX text and literal props.
- Do not use hooks, variables, event handlers, function calls,
  member expressions, browser APIs or dynamic imports.
- Do not use spread attributes or executable expressions.
- The trusted host will provide interactive behavior.
`;

      const generation = await generateValidatedUI(
        secureRequest,
        generate,
        { maxRepairs: 2 }
      );

      if (!generation.valid) return generation;

      const security = validateAdaptiveGeneration(
        generation.output
      );

      if (!security.valid) {
        return {
          valid: false,
          output: null,
          attempts: [
            ...generation.attempts,
            {
              valid: false,
              diagnostics: security.diagnostics
            }
          ]
        };
      }

      return {
        ...generation,
        output: security.output
      };
    }
  });

  return { server, gateway };
}
