import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  timeout: 30_000,
  webServer: {
    command: "npm run dev",
    url: "http://127.0.0.1:4173",
    reuseExistingServer: true,
    timeout: 60_000
  },
  use: {
    baseURL: "http://127.0.0.1:4173",
    trace: "retain-on-failure"
  },
  projects: [
    {
      name: "desk-display",
      use: { ...devices["Desktop Chrome"], viewport: { width: 1600, height: 720 } }
    },
    {
      name: "settings-tablet",
      use: { ...devices["Desktop Chrome"], viewport: { width: 900, height: 720 } }
    }
  ]
});
