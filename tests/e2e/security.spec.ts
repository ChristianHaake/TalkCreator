import { openEditor } from "./helpers";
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
  expect(csp).toContain("connect-src 'self' https://cloudflareinsights.com");
  expect(csp).toContain("script-src 'self' https://static.cloudflareinsights.com/beacon.min.js");
  expect(csp).toContain("worker-src 'self'");
  expect(csp).not.toContain("'unsafe-inline'");
  expect(response?.headers()["x-frame-options"]).toBe("DENY");
  // Two policies would be enforced as an intersection and block the worker.
  const documentPolicies = (await rawHeaders("/"))["content-security-policy"] ?? [];
  expect(documentPolicies).toHaveLength(1);

  const worker = await page.request.get("/sw.js");
  const workerCsp = worker.headers()["content-security-policy"] ?? "";
  expect(workerCsp).toContain("connect-src 'self' https://cloudflareinsights.com");
  expect(workerCsp).toContain("worker-src 'self'");
  expect(worker.headers()["x-frame-options"]).toBe("DENY");
  const workerPolicies = (await rawHeaders("/sw.js"))["content-security-policy"] ?? [];
  expect(workerPolicies).toHaveLength(1);
});

test("loads without CSP violations and restricts third-party requests to Cloudflare Web Analytics", async ({ page }) => {
  const violations: string[] = [];
  const foreign: string[] = [];
  const allowedAnalyticsUrls = new Set([
    "https://static.cloudflareinsights.com/beacon.min.js",
  ]);
  await page.route("https://static.cloudflareinsights.com/**", (route) =>
    route.fulfill({ contentType: "text/javascript", body: "" }),
  );
  await page.route("https://cloudflareinsights.com/**", (route) =>
    route.abort("blockedbyclient"),
  );
  page.on("console", (message) => {
    if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
  });
  page.on("request", (request) => {
    const url = request.url();
    if (!url.startsWith(baseUrl) && !allowedAnalyticsUrls.has(url) && !url.startsWith("https://cloudflareinsights.com/")) {
      foreign.push(url);
    }
  });

  await page.goto("/");
  await page.waitForTimeout(1500);

  expect(violations).toEqual([]);
  expect(foreign).toEqual([]);
});

test("drag-and-drop updates the library styles without a policy violation", async ({ page }) => {
  const violations: string[] = [];
  page.on("console", (message) => {
    if (/Content Security Policy/i.test(message.text())) violations.push(message.text());
  });

  await openEditor(page);
  await expect(page.getByTestId("talk-canvas")).toBeVisible();

  const handle = page.getByRole("button", { name: /^Element 1 verschieben/ }).last();
  await handle.scrollIntoViewIfNeeded();
  const box = await handle.boundingBox();
  const target = page.getByRole("button", { name: /^Element 2 bearbeiten/ }).last();
  await target.scrollIntoViewIfNeeded();
  const targetBox = await target.boundingBox();
  expect(box).not.toBeNull();
  expect(targetBox).not.toBeNull();

  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  for (let step = 1; step <= 10; step += 1) {
    await page.mouse.move(
      box!.x + box!.width / 2 + ((targetBox!.x + targetBox!.width / 2 - box!.x - box!.width / 2) * step) / 10,
      box!.y + box!.height / 2 + ((targetBox!.y + targetBox!.height / 2 - box!.y - box!.height / 2) * step) / 10,
    );
    await page.waitForTimeout(40);
  }
  await page.waitForTimeout(200);

  const state = await page.evaluate(() => {
    const dynamic = document.querySelector<HTMLStyleElement>("style[data-rfd-dynamic]");
    const clone = [...document.querySelectorAll<HTMLElement>("body *")].find((element) =>
      (element.getAttribute("style") ?? "").includes("position: fixed"),
    );
    return {
      rules: dynamic?.sheet ? dynamic.sheet.cssRules.length : 0,
      transform: clone ? getComputedStyle(clone).transform : null,
    };
  });
  await page.mouse.up();

  expect(violations).toEqual([]);
  expect(state.rules).toBeGreaterThan(1);
  expect(state.transform).not.toBe("none");
});

test("registers the service worker and fills the precache", async ({ page }) => {
  await openEditor(page);
  await expect(page.getByText("Lokal gespeichert", { exact: true })).toBeVisible();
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

  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);
  await page.context().setOffline(true);
  try {
    await page.reload();
    await expect(page.getByTestId("talk-canvas")).toBeVisible();
    await page.getByRole("combobox").selectOption("fr");
    await page.locator("header [data-creator-menu-trigger]").click();
    await page.locator("header nav").getByRole("link", { name: "Aide", exact: true }).click();
    await expect(page).toHaveURL(/\/hilfe$/);
    await expect(page.getByRole("heading", { level: 1, name: "Aide", exact: true })).toBeVisible();
    await expect(page.locator("article[lang]")).toHaveAttribute("lang", "fr");
  } finally {
    await page.context().setOffline(false);
  }
});
