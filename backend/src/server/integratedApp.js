import { createApp, createLLMAdapter } from "./index.js";
import { generateValidatedUI } from "../prompts/generationWorkflow.js";
import { createTelemetryGateway } from "../realtime/telemetryGateway.js";

export function createIntegratedApp({
  generate = createLLMAdapter(),
  cooldownMs = 30000
} = {}) {
  const server = createApp({ generate });

  const gateway = createTelemetryGateway({
    server,
    cooldownMs,
    generate: request => generateValidatedUI(
      request,
      generate,
      { maxRepairs: 2 }
    )
  });

  return { server, gateway };
}
