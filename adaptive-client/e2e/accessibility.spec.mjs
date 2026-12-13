import {
  test,
  expect
} from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/financial");
});

test("keyboard navigation exposes skip link", async ({ page }) => {
  const skipLink = page.getByRole("link", {
    name: "Skip to application"
  });
  await skipLink.focus();
  await expect(skipLink).toBeFocused();
});

test("skip link targets application workspace", async ({ page }) => {
  const link = page.getByRole("link", {
    name: "Skip to application"
  });

  await expect(link).toHaveAttribute(
    "href",
    "#application-workspace"
  );

  await expect(
    page.locator("#application-workspace")
  ).toHaveCount(1);
});

test("invalid submission focuses first invalid field", async ({ page }) => {
  await page.getByRole("button", {
    name: "Validate application",
    exact: true
  }).click();

  await expect(
    page.locator("#fullName")
  ).toBeFocused();
});

test("validation summary supports field navigation", async ({ page }) => {
  await page.getByRole("button", {
    name: "Validate application",
    exact: true
  }).click();

  await page.getByRole("button", {
    name: /^Requested loan amount \(INR\):/i
  }).click();

  await expect(
    page.locator("#loanAmount")
  ).toBeFocused();
});

test("invalid fields expose accessibility metadata", async ({ page }) => {
  await page.getByRole("button", {
    name: "Validate application",
    exact: true
  }).click();

  const field = page.locator("#fullName");

  await expect(field).toHaveAttribute(
    "aria-invalid",
    "true"
  );

  await expect(field).toHaveAttribute(
    "aria-describedby",
    "fullName-error"
  );
});

test("mobile workspace avoids horizontal overflow", async ({ page }) => {
  await page.setViewportSize({
    width: 375,
    height: 812
  });

  const overflow = await page.evaluate(() =>
    document.documentElement.scrollWidth >
    window.innerWidth + 1
  );

  expect(overflow).toBe(false);
});

test("monitoring is disabled by default", async ({ page }) => {
  await expect(
    page.getByRole("button", {
      name: "Monitoring: Off"
    })
  ).toHaveAttribute("aria-pressed", "false");
});

test("manual guided mode pauses monitoring", async ({ page }) => {
  await page.getByRole("button", {
    name: "Guided mode",
    exact: true
  }).click();

  await expect(
    page.getByRole("button", {
      name: "Monitoring: Off"
    })
  ).toBeDisabled();
});

test("connection failure preserves form answers", async ({ page }) => {
  await page.routeWebSocket("**/ws/telemetry", socket => {
    socket.close({
      code: 1011,
      reason: "Simulated outage"
    });
  });

  await page.locator("#fullName").fill("Demo User");

  await page.getByRole("button", {
    name: "Monitoring: Off"
  }).click();

  await expect(
    page.locator("#fullName")
  ).toHaveValue("Demo User");

  await expect(
    page.getByRole("button", {
      name: "Monitoring: On"
    })
  ).toBeVisible();
});
