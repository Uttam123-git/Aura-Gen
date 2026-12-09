import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";

import {
  createIntegratedApp
} from "../src/server/integratedApp.js";

import {
  createLLMAdapter
} from "../src/server/index.js";

async function setup(t, budgetOptions = {}) {
  const app = createIntegratedApp({
    generate: createLLMAdapter({ mock: true }),
    budgetOptions
  });

  app.server.listen(0, "127.0.0.1");

  await once(app.server, "listening");

  t.after(async () => {
    await app.gateway.close();

    await new Promise(resolve => {
      app.server.close(resolve);
    });
  });

  return {
    ...app,
    url: `http://127.0.0.1:${app.server.address().port}`
  };
}

test("HTTP security headers are present", async t => {
  const app = await setup(t);

  const response = await fetch(
    `${app.url}/api/health`
  );

  assert.equal(response.status, 200);

  assert.equal(
    response.headers.get("x-content-type-options"),
    "nosniff"
  );

  assert.equal(
    response.headers.get("x-frame-options"),
    "DENY"
  );

  assert.equal(
    response.headers.get("referrer-policy"),
    "no-referrer"
  );

  assert.equal(
    response.headers.get("cache-control"),
    "no-store"
  );

  assert.ok(
    response.headers.get("content-security-policy")
  );
});

test("exhausted generation budget returns HTTP 429", async t => {
  const app = await setup(t, {
    maxRequests: 1
  });

  await app.budget.execute(async () => true);

  const response = await fetch(
    `${app.url}/api/generate`,
    {
      method: "POST",
      headers: {
        "content-type": "application/json"
      },
      body: JSON.stringify({
        request: "Create a simple financial form"
      })
    }
  );

  assert.equal(response.status, 429);

  const result = await response.json();

  assert.equal(
    result.error,
    "REQUEST_BUDGET_EXHAUSTED"
  );
});

test("health endpoint remains available after budget exhaustion", async t => {
  const app = await setup(t, {
    maxRequests: 1
  });

  await app.budget.execute(async () => true);

  const response = await fetch(
    `${app.url}/api/health`
  );

  assert.equal(response.status, 200);
});

test("mock mode remains correctly identified", async t => {
  const app = await setup(t);

  const response = await fetch(
    `${app.url}/api/meta`
  );

  const result = await response.json();

  assert.equal(result.mode, "mock");
});
