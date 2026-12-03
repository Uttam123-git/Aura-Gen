import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",

  fullyParallel: false,

  workers: 1,

  retries: 0,

  timeout: 30000,

  reporter: "list",

  use: {
    baseURL: "http://localhost:3000",
    trace: "retain-on-failure",
    screenshot: "only-on-failure"
  },

  projects: [
    {
      name: "chromium",
      use: {
        ...devices["Desktop Chrome"]
      }
    }
  ],

  webServer: [
    {
      command: "node ../backend/src/server/startIntegrated.js",
      url: "http://127.0.0.1:8000/api/health",
      env: {
        AURAGEN_MOCK: "1",
        PORT: "8000"
      },
      reuseExistingServer: false,
      timeout: 30000
    },
    {
      command: "node node_modules/next/dist/bin/next dev",
      url: "http://localhost:3000",
      reuseExistingServer: false,
      timeout: 120000
    }
  ]
});
