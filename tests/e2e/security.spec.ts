import http from "node:http";
import { expect, test } from "@playwright/test";

const baseUrl = "http://127.0.0.1:43891";

// Reads the raw response headers so duplicate header names stay visible.
async function rawHeaders(path: string): Promise<Record<string, string[]>> {
  return new Promise((resolve, reject) => {
    http
      .get({ host: "127.0.0.1", port: 43891, path }, (response) => {
        const grouped: Record<string, string[]> = {};
        const headers = response.rawHeaders;
        for (let index = 0; index < headers.length; index += 2) {
          const name = headers[index].toLowerCase();
          grouped[name] = grouped[name] ?? [];
          grouped[name].push(headers[index + 1]);
        }
        response.resume();
        resolve(grouped);
      })
      .on("error", reject);
  });
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("interview-creator-locale", "de"));
});

test("serves the production security headers", async ({ page }) => {
  const response = await page.goto("/");
  const csp = response?.headers()["content-security-policy"] ?? "";
  expect(csp).toContain("connect-src 'self'");
  expect(csp).toContain("worker-src 'self'");
  expect(csp).not.toContain("'unsafe-inline'");
  expect(response?.headers()["x-frame-options"]).toBe("DENY");
  // Two policies would be enforced as an intersection and block the worker.
  const documentPolicies = (await rawHeaders("/"))["content-security-policy"] ?? [];
  expect(documentPolicies).toHaveLength(1);

  const worker = await page.request.get("/sw.js");
  const workerCsp = worker.headers()["content-security-policy"] ?? "";
  expect(workerCsp).toContain("connect-src 'self'");
  expect(workerCsp).toContain("worker-src 'self'");
  expect(worker.headers()["x-frame-options"]).toBe("DENY");
  const workerPolicies = (await rawHeaders("/sw.js"))["content-security-policy"] ?? [];
  expect(workerPolicies).toHaveLength(1);
});

test("loads without CSP violations and without third-party requests", async ({ page }) => {
  const violations: string[] = [];
  const foreign: string[] = [];
  page.on("console", (message) => {
    if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
  });
  page.on("request", (request) => {
    if (!request.url().startsWith(baseUrl)) foreign.push(request.url());
  });

  await page.goto("/");
  await page.waitForTimeout(1500);

  expect(violations).toEqual([]);
  expect(foreign).toEqual([]);
});

test("registers the service worker and fills the precache", async ({ page }) => {
  await page.goto("/");
  const supported = await page.evaluate(() => "serviceWorker" in navigator);
  test.skip(!supported, "browser does not support service workers");

  await expect
    .poll(async () => page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length), {
      timeout: 30_000,
    })
    .toBeGreaterThan(0);

  await expect
    .poll(async () => page.evaluate(async () => (await caches.keys()).length), { timeout: 30_000 })
    .toBeGreaterThan(0);

  const cachedEntries = async () =>
    page.evaluate(async () => {
      const keys = await caches.keys();
      let total = 0;
      for (const key of keys) {
        const cache = await caches.open(key);
        total += (await cache.keys()).length;
      }
      return total;
    });

  await expect.poll(cachedEntries, { timeout: 30_000 }).toBeGreaterThan(10);
});
