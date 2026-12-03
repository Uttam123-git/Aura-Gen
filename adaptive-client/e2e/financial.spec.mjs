import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/financial");

  await expect(
    page.getByRole("heading", {
      name: "Loan Application",
      exact: true
    })
  ).toBeVisible();
});

test("financial dashboard loads", async ({ page }) => {
  await expect(page.locator("#fullName")).toBeVisible();
  await expect(page.locator("#age")).toBeVisible();
  await expect(page.locator("#loanAmount")).toBeVisible();
});

test("monitoring is disabled by default", async ({ page }) => {
  await expect(
    page.getByRole("button", {
      name: "Monitoring: Off"
    })
  ).toHaveAttribute("aria-pressed", "false");
});

test("manual wizard preserves existing answers", async ({ page }) => {
  await page.locator("#fullName").fill("Demo User");
  await page.locator("#age").fill("25");

  await page.getByRole("button", {
    name: "Guided mode",
    exact: true
  }).click();

  await expect(
    page.getByRole("heading", {
      name: "Which city do you live in?"
    })
  ).toBeVisible();

  await page.locator("#wizard-answer").fill("Demo City");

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

  await expect(page.locator("#city"))
    .toHaveValue("Demo City");
});

test("wizard prevents empty answers", async ({ page }) => {
  await page.getByRole("button", {
    name: "Guided mode",
    exact: true
  }).click();

  await page.getByRole("button", {
    name: "Continue",
    exact: true
  }).click();

  await expect(page.locator("#wizard-error"))
    .toBeVisible();

  await expect(
    page.getByRole("heading", {
      name: "What is your full name?"
    })
  ).toBeVisible();
});

test("wizard supports backward navigation", async ({ page }) => {
  await page.getByRole("button", {
    name: "Guided mode",
    exact: true
  }).click();

  await page.locator("#wizard-answer").fill("Demo User");

  await page.getByRole("button", {
    name: "Continue",
    exact: true
  }).click();

  await page.getByRole("button", {
    name: "Previous",
    exact: true
  }).click();

  await expect(page.locator("#wizard-answer"))
    .toHaveValue("Demo User");
});

test("standard form rejects incomplete application", async ({ page }) => {
  await page.getByRole("button", {
    name: "Validate application",
    exact: true
  }).click();

  await expect(page.locator("#fullName-error"))
    .toBeVisible();

  await expect(page.locator("#fullName"))
    .toHaveAttribute("aria-invalid", "true");
});

test("reset removes entered financial values", async ({ page }) => {
  await page.locator("#fullName").fill("Demo User");
  await page.locator("#age").fill("25");

  await page.getByRole("button", {
    name: "Reset form",
    exact: true
  }).click();

  await expect(page.locator("#fullName")).toHaveValue("");
  await expect(page.locator("#age")).toHaveValue("");
});

test("manual guided mode does not require a backend connection", async ({ page }) => {
  await page.routeWebSocket("**/ws/telemetry", socket => {
    socket.close();
  });

  await page.getByRole("button", {
    name: "Guided mode",
    exact: true
  }).click();

  await expect(
    page.getByRole("heading", {
      name: "AuraGen Financial Assistant"
    })
  ).toBeVisible();
});

test("telemetry excludes financial form values", async ({ page }) => {
  const frames = [];

  page.on("websocket", socket => {
    socket.on("framesent", frame => {
      frames.push(String(frame.payload));
    });
  });

  await page.getByRole("button", {
    name: "Monitoring: Off"
  }).click();

  await page.locator("#fullName")
    .fill("PRIVATE_BROWSER_TEST_9182");

  await expect.poll(
    () => frames.some(frame => {
      try {
        return JSON.parse(frame).type === "telemetry";
      } catch {
        return false;
      }
    })
  ).toBe(true);

  for (const frame of frames) {
    assertSafeFrame(frame);
  }
});

function assertSafeFrame(frame) {
  expect(frame).not.toContain("PRIVATE_BROWSER_TEST_9182");

  const payload = JSON.parse(frame);

  if (payload.type !== "telemetry") return;

  expect(Object.keys(payload.metrics).sort()).toEqual([
    "erraticMovements",
    "hesitationMs",
    "inputErrors",
    "rageClicks"
  ]);
}
