import { openEditor, openProjectMenu } from "./helpers";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("interview-creator-locale", "de"));
});

for (const route of ["/", "/plan", "/hilfe", "/kontakt", "/agb"] as const) {
  test(`${route} has no automated WCAG A/AA violations`, async ({ page }) => {
    if (route === "/plan") await openEditor(page);
    else await page.goto(route);
    if (route === "/") await expect(page.getByTestId("start-screen")).toBeVisible();
    else if (route === "/plan") await expect(page.getByTestId("talk-canvas")).toBeVisible();
    else await expect(page.locator("article h1")).toBeVisible();

    const result = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations.map((violation) => ({
      id: violation.id,
      description: violation.description,
      targets: violation.nodes.map((node) => node.target),
    }))).toEqual([]);
  });
}

test("reset dialog traps focus and restores its trigger", async ({ page }) => {
  await openEditor(page);
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
  await openProjectMenu(page);
  const reset = page.getByRole("button", { name: "Podcastbeispiel wiederherstellen" });
  await reset.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(page.getByRole("button", { name: "Abbrechen" })).toBeFocused();
  for (let index = 0; index < 5; index += 1) {
    await page.keyboard.press("Tab");
    expect(await page.evaluate(() => document.querySelector('dialog[open]')?.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Projekt", exact: true })).toBeFocused();
});

test("reduced motion shortens interface transitions", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openEditor(page);
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
  const duration = await page.locator('footer a[href*="github.com"]').evaluate((link) =>
    getComputedStyle(link).transitionDuration,
  );
  expect(duration.split(",").every((part) => parseFloat(part) < 0.001)).toBe(true);
});

test("legal content reflows at 320 CSS pixels", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/agb");
  await expect(page.locator("article h1")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("the other school apps link stays visible and reachable on small screens", async ({ page }) => {
  for (const width of [320, 360]) {
    await page.setViewportSize({ width, height: 720 });
    await openEditor(page);

    const link = page.locator("footer").getByRole("link", { name: /Weitere Apps/ });
    await expect(link).toBeVisible();
    await expect(link).toHaveAttribute("href", "https://haak3.de/apps-fur-die-schule/");
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");

    const box = await link.boundingBox();
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);

    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("the compact menu keeps contact and legal links reachable on small screens", async ({ page }) => {
  for (const width of [320, 360]) {
    await page.setViewportSize({ width, height: 720 });
    await page.goto("/");
    await page.locator("header [data-creator-menu-trigger]").click();
    for (const [name, href] of [["Kontakt", "/kontakt"], ["AGB", "/agb"], ["Datenschutz", "/datenschutz"], ["Impressum", "/impressum"]]) {
      const link = page.locator("header nav").getByRole("link", { name, exact: true });
      await expect(link).toBeVisible();
      await expect(link).toHaveAttribute("href", href);
      const box = await link.boundingBox();
      expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test("the other school apps link is localized in every offered language", async ({ page }) => {
  await openEditor(page);

  for (const [locale, label] of [
    ["de", "Weitere Apps"],
    ["en", "More apps"],
    ["fr", "Autres applications"],
    ["es", "Más aplicaciones"],
    ["nl", "Meer apps"],
  ] as const) {
    await page.getByRole("combobox").selectOption(locale);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.locator("footer").getByRole("link", { name: new RegExp(label) })).toHaveAttribute(
      "href",
      "https://haak3.de/apps-fur-die-schule/",
    );
  }
});
