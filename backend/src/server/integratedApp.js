import {
  createApp,
  createLLMAdapter
} from "./index.js";

import {
  generateSecureAdaptiveUI
} from "../prompts/secureAdaptiveWorkflow.js";

import {
  createTelemetryGateway
} from "../realtime/telemetryGateway.js";

export function createIntegratedApp({
  generate = createLLMAdapter(),
  cooldownMs = 30000
} = {}) {
  const server = createApp({
    generate
  });

  const gateway = createTelemetryGateway({
    server,
    cooldownMs,

    async generate(request) {
      return generateSecureAdaptiveUI(
        request,
        generate,
        {
          maxRepairs: 2,
          exampleLimit: 2
        }
      );
    }
  });

  return {
    server,
    gateway
  };
}
