import { test, expect } from "@playwright/test";

const proposal = {
  type: "telemetry-result",
  sessionId: "browser-test-session",
  score: 90,
  level: "critical",
  shouldAdapt: true,
  status: "adapted",
  triggered: true,
  generation: {
    valid: true,
    output: {
      componentName: "FinancialGuidance",
      explanation: "Simplified application",
      code: "export default function FinancialGuidance() { return <section />; }",
      compiled: {
        version: "1.0.0",
        componentName: "FinancialGuidance",
        tree: {
          kind: "element",
          name: "section",
          props: {},
          children: [{
            kind: "text",
            value: "Generated financial guidance"
          }]
        }
      }
    }
  }
};

async function setup(page, response = proposal) {
  await page.routeWebSocket("**/ws/telemetry", socket => {
    socket.send(JSON.stringify({
      type: "connected",
      sessionId: "browser-test-session"
    }));

    socket.onMessage(message => {
      const payload = JSON.parse(String(message));

      if (payload.type === "telemetry") {
        socket.send(JSON.stringify(response));
      }
    });
  });

  await page.goto("/financial");

  await page.locator("#fullName").fill("Demo User");

  await page.getByRole("button", {
    name: "Monitoring: Off"
  }).click();

  await expect(
    page.getByRole("heading", {
      name: "Would you prefer a simpler interface?"
    })
  ).toBeVisible();
}

test("generated proposal requires explicit consent", async ({ page }) => {
  await setup(page);

  await expect(page.locator("#fullName"))
    .toBeVisible();

  await expect(
    page.getByRole("heading", {
      name: "AuraGen Financial Assistant"
    })
  ).toHaveCount(0);
});

test("acceptance renders generated guidance and wizard", async ({ page }) => {
  await setup(page);

  await page.getByRole("button", {
    name: "Switch to guided mode"
  }).click();

  await expect(
    page.getByText("Generated financial guidance", {
      exact: true
    })
  ).toBeVisible();

  await expect(
    page.getByRole("heading", {
      name: "How old are you?"
    })
  ).toBeVisible();
});

test("rejection retains original form", async ({ page }) => {
  await setup(page);

  await page.getByRole("button", {
    name: "Keep original form"
  }).click();

  await expect(page.locator("#fullName"))
    .toHaveValue("Demo User");

  await expect(
    page.getByRole("button", {
      name: "Monitoring: Off"
    })
  ).toBeVisible();
});

test("unsafe component tree cannot replace the form", async ({ page }) => {
  const unsafe = structuredClone(proposal);

  unsafe.generation.output.compiled.tree.name = "script";

  await setup(page, unsafe);

  await page.getByRole("button", {
    name: "Switch to guided mode"
  }).click();

  await expect(page.locator("#fullName"))
    .toHaveValue("Demo User");

  await expect(
    page.getByText(
      "The generated interface did not pass frontend validation.",
      { exact: false }
    )
  ).toBeVisible();
});

test("accepted adaptation can be restored without data loss", async ({ page }) => {
  await setup(page);

  await page.getByRole("button", {
    name: "Switch to guided mode"
  }).click();

  await page.locator("#wizard-answer").fill("25");

  await page.getByRole("button", {
    name: "Continue",
    exact: true
  }).click();

  await page.getByRole("button", {
    name: "Original form",
    exact: true
  }).click();

  await expect(page.locator("#fullName"))
    .toHaveValue("Demo User");

  await expect(page.locator("#age"))
    .toHaveValue("25");
});
