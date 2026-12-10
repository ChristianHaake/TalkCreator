import { defineConfig, devices } from "@playwright/test";

const allProjects = [
  { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  { name: "firefox", use: { ...devices["Desktop Firefox"] } },
  { name: "webkit", use: { ...devices["Desktop Safari"] } },
];

const requestedBrowsers = process.env.PLAYWRIGHT_BROWSERS
  ?.split(",")
  .map((name) => name.trim().toLowerCase())
  .filter(Boolean);

const projects = requestedBrowsers?.length
  ? allProjects.filter((project) => requestedBrowsers.includes(project.name))
  : allProjects;

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: "http://127.0.0.1:43891",
    locale: "de-DE",
    timezoneId: "Europe/Berlin",
    trace: "retain-on-failure",
  },
  projects,
  webServer: {
    // Serves the built artifact with the production header rules, so the
    // tests cover the CSP and the service worker that production serves.
    command: "node scripts/serve-dist.mjs",
    url: "http://127.0.0.1:43891",
    reuseExistingServer: false,
    timeout: 60_000,
  },
});
