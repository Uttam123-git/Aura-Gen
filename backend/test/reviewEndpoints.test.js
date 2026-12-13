import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";

import {
  createApp,
  createLLMAdapter,
} from "../src/server/index.js";

async function withServer(generate, callback) {
  const server = createApp({ generate });

  server.listen(0, "127.0.0.1");
  await once(server, "listening");

  try {
    const base = `http://127.0.0.1:${server.address().port}`;
    await callback(base);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) =>
        error ? reject(error) : resolve()
      );
    });
  }
}

async function postJson(base, path, body) {
  const response = await fetch(`${base}${path}`, {
    method: "POST",
    headers: {
      "content-type": "application/json",
    },
    body: JSON.stringify(body),
  });

  return {
    status: response.status,
    body: await response.json(),
  };
}

test("GET /api/meta returns mode, limits, and registered endpoint metadata", async () => {
  await withServer(
    createLLMAdapter({ mock: true }),
    async (base) => {
      const response = await fetch(`${base}/api/meta`);
      assert.equal(response.status, 200);

      const meta = await response.json();
      assert.equal(meta.service, "auragen-backend");
      assert.equal(meta.mode, "mock");
      assert.equal(meta.maxRepairs, 2);
      assert.equal(meta.componentCount, 10);
      assert.ok(Array.isArray(meta.endpoints));
      assert.ok(
        meta.endpoints.some(
          (e) => e.path === "/api/prompt-intelligence" && e.method === "POST"
        )
      );
    }
  );
});

test("GET /api/design-system returns all 10 registered components and tokens", async () => {
  await withServer(
    createLLMAdapter({ mock: true }),
    async (base) => {
      const response = await fetch(`${base}/api/design-system`);
      assert.equal(response.status, 200);

      const manifest = await response.json();
      assert.equal(manifest.importSource, "@auragen/ui");
      assert.equal(manifest.components.length, 10);
      assert.ok(manifest.tokens.colors);
      assert.ok(
        manifest.components.some((c) => c.name === "Stepper")
      );
    }
  );
});

test("POST /api/prompt-intelligence evaluates detailed and vague prompts", async () => {
  await withServer(
    createLLMAdapter({ mock: true }),
    async (base) => {
      const detailed = await postJson(
        base,
        "/api/prompt-intelligence",
        {
          request:
            "Create a responsive registration form for students with email, password, validation and submit button.",
        }
      );

      assert.equal(detailed.status, 200);
      assert.equal(detailed.body.score, 100);
      assert.equal(detailed.body.level, "excellent");
      assert.equal(detailed.body.readyForGeneration, true);
      assert.equal(
        detailed.body.strategy,
        "weighted-heuristic-scoring"
      );

      const vague = await postJson(
        base,
        "/api/prompt-intelligence",
        {
          request: "Create a page.",
        }
      );

      assert.equal(vague.status, 200);
      assert.equal(vague.body.score, 20);
      assert.equal(vague.body.level, "poor");
      assert.equal(vague.body.readyForGeneration, false);
      assert.ok(vague.body.suggestions.length > 0);
    }
  );
});

test("POST /api/prompt-intelligence validates request body strictly", async () => {
  await withServer(
    createLLMAdapter({ mock: true }),
    async (base) => {
      const empty = await postJson(
        base,
        "/api/prompt-intelligence",
        { request: "   " }
      );
      assert.equal(empty.status, 400);
      assert.equal(empty.body.error, "INVALID_REQUEST");

      const extraField = await postJson(
        base,
        "/api/prompt-intelligence",
        { request: "Create a form", extra: true }
      );
      assert.equal(extraField.status, 400);
      assert.equal(extraField.body.error, "INVALID_REQUEST");

      const wrongMethod = await fetch(
        `${base}/api/prompt-intelligence`
      );
      assert.equal(wrongMethod.status, 405);
      assert.equal(wrongMethod.headers.get("allow"), "POST");
    }
  );
});

test("POST /api/repair-demo demonstrates invalid attempt 1 and automatic repair on attempt 2", async () => {
  await withServer(
    createLLMAdapter({ mock: true }),
    async (base) => {
      const result = await postJson(base, "/api/repair-demo", {
        request: "Create a dashboard with a summary card.",
      });

      assert.equal(result.status, 200);
      assert.equal(result.body.valid, true);
      assert.equal(result.body.simulation, true);
      assert.equal(result.body.attempts.length, 2);
      assert.equal(result.body.attempts[0].valid, false);
      assert.ok(
        result.body.attempts[0].diagnostics.some(
          (d) => d.code === "DANGEROUS_HTML"
        )
      );
      assert.ok(
        result.body.attempts[0].diagnostics.some(
          (d) => d.code === "COMPONENT_NAME_MISMATCH"
        )
      );
      assert.equal(result.body.attempts[1].valid, true);
      assert.equal(
        result.body.attempts[1].diagnostics.length,
        0
      );
      assert.equal(
        result.body.attemptResponses[1].repairPromptIncluded,
        true
      );
      assert.equal(
        result.body.output.componentName,
        "GeneratedUI"
      );
    }
  );
});
