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

import {
  createGenerationBudget
} from "../security/generationBudget.js";

export function createIntegratedApp({
  generate = createLLMAdapter(),
  cooldownMs = 30000,
  budgetOptions = {}
} = {}) {
  const budget = createGenerationBudget(
    budgetOptions
  );

  const guardedGenerate = messages =>
    budget.execute(() => generate(messages));

  guardedGenerate.isMock =
    generate.isMock === true;

  const server = createApp({
    generate: guardedGenerate
  });

  server.requestTimeout = 15000;
  server.headersTimeout = 10000;
  server.keepAliveTimeout = 5000;
  server.maxHeadersCount = 50;

  const gateway = createTelemetryGateway({
    server,
    cooldownMs,

    async generate(request) {
      return generateSecureAdaptiveUI(
        request,
        guardedGenerate,
        {
          maxRepairs: 2,
          exampleLimit: 2
        }
      );
    }
  });

  return {
    server,
    gateway,
    budget
  };
}
