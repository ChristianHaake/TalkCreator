import { openEditor, openExportMenu, openProjectMenu } from "./helpers";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("interview-creator-locale", "de"));
});

test("the action bar groups project, history, and export actions", async ({ page }) => {
  await openEditor(page);
  await expect(page.getByTestId("talk-canvas")).toBeVisible();

  const bar = page.getByRole("region", { name: "Projektaktionen" });
  await expect(bar).toBeVisible();

  const projectTrigger = page.getByRole("button", { name: "Projekt", exact: true });
  const exportTrigger = page.getByRole("button", { name: "Exportieren", exact: true });
  await expect(projectTrigger).toHaveAttribute("aria-expanded", "false");
  await expect(exportTrigger).toHaveAttribute("aria-expanded", "false");

  const undo = page.getByRole("button", { name: "Rückgängig" });
  const redo = page.getByRole("button", { name: "Wiederholen" });
  await expect(undo).toBeDisabled();
  await expect(redo).toBeDisabled();
  await expect(undo).toHaveAttribute("title", "Rückgängig (Strg+Z)");
  await expect(redo).toHaveAttribute("title", "Wiederholen (Strg+Umschalt+Z)");

  for (const trigger of [projectTrigger, exportTrigger]) {
    const box = await trigger.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }
});

test("the project menu offers load, save, and a confirmed reset", async ({ page }) => {
  await openEditor(page);
  await openProjectMenu(page);

  const load = page.getByRole("button", { name: "Laden" });
  const save = page.getByRole("button", { name: "Speichern" });
  const reset = page.getByRole("button", { name: "Podcastbeispiel wiederherstellen" });
  await expect(load).toBeVisible();
  await expect(save).toBeVisible();
  await expect(reset).toBeVisible();

  const resetBox = await reset.boundingBox();
  expect(resetBox?.height ?? 0).toBeGreaterThanOrEqual(44);

  await reset.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the export menu bundles markdown, direct PDF and Word", async ({ page }) => {
  await openEditor(page);
  await openExportMenu(page);
  await expect(page.getByRole("button", { name: "Export (MD)" })).toBeVisible();
  await expect(page.getByRole("button", { name: "PDF herunterladen", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: "Word herunterladen (DOCX)", exact: true })).toBeVisible();
  await expect(page.getByRole("button", { name: /Drucken/ })).toHaveCount(0);
});

test("the menus close on Escape and outside clicks", async ({ page }) => {
  await openEditor(page);
  const projectTrigger = page.getByRole("button", { name: "Projekt", exact: true });
  await projectTrigger.click();
  await expect(projectTrigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(projectTrigger).toHaveAttribute("aria-expanded", "false");

  await projectTrigger.click();
  await page.locator("main").click({ position: { x: 5, y: 400 } });
  await expect(projectTrigger).toHaveAttribute("aria-expanded", "false");
});

test("undo and redo restore a structural change", async ({ page }) => {
  await openEditor(page);
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
  const main = page.getByTestId("talk-canvas").locator("section").filter({
    has: page.getByRole("heading", { name: "Hauptteil / Erarbeitung", exact: true }),
  });
  const before = await main.locator("article").count();
  await main.getByRole("button", { name: "Element hinzufügen" }).first().click();
  await expect(main.locator("article")).toHaveCount(before + 1);

  const undo = page.getByRole("button", { name: "Rückgängig" });
  await expect(undo).toBeEnabled();
  await undo.click();
  await expect(main.locator("article")).toHaveCount(before);

  const redo = page.getByRole("button", { name: "Wiederholen" });
  await expect(redo).toBeEnabled();
  await redo.click();
  await expect(main.locator("article")).toHaveCount(before + 1);
});

test("the header matches the family shell measurements", async ({ page }) => {
  await page.setViewportSize({ width: 1611, height: 900 });
  await page.goto("/");
  const header = page.locator("header");
  const padding = await header.evaluate((element) => getComputedStyle(element).padding);
  expect(padding).toBe("8px 64px");

  const select = page.getByRole("combobox");
  const selectBox = await select.boundingBox();
  expect(Math.round(selectBox?.width ?? 0)).toBe(58);
  expect(Math.round(selectBox?.height ?? 0)).toBe(44);

  const trigger = page.getByLabel("Menü");
  const triggerBox = await trigger.boundingBox();
  expect(Math.round(triggerBox?.width ?? 0)).toBe(44);
  expect(Math.round(triggerBox?.height ?? 0)).toBe(44);

  const logo = page.locator("#app-home-link img");
  const logoBox = await logo.boundingBox();
  expect(Math.round(logoBox?.width ?? 0)).toBe(164);
  expect(Math.round(logoBox?.height ?? 0)).toBe(72);

  // The flag selector keeps its label for screen readers only.
  const label = page.getByText("Sprache auswählen").first();
  const labelBox = await label.boundingBox();
  expect(labelBox?.width ?? 0).toBeLessThanOrEqual(1);
  await expect(page.getByRole("combobox")).toHaveAccessibleName("Sprache auswählen");
});
test("the header and action bar survive a 200 percent zoom", async ({ browser }) => {
  // A 200 percent zoom halves the CSS viewport of the physical screen.
  const context = await browser.newContext({
    viewport: { width: 640, height: 400 },
    deviceScaleFactor: 2,
  });
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem("interview-creator-locale", "de"));
  await page.goto("/");
  await page.getByTestId("start-example").click();
  await expect(page.getByTestId("talk-canvas")).toBeVisible();

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  const select = page.getByRole("combobox");
  const selectBox = await select.boundingBox();
  expect(Math.round(selectBox?.height ?? 0)).toBe(44);

  const trigger = page.getByLabel("Menü");
  const triggerBox = await trigger.boundingBox();
  expect(Math.round(triggerBox?.height ?? 0)).toBe(44);

  const controls = page.getByRole("region", { name: "Projektaktionen" }).getByRole("button");
  const count = await controls.count();
  expect(count).toBeGreaterThanOrEqual(4);
  for (let index = 0; index < count; index += 1) {
    const box = await controls.nth(index).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }

  await context.close();
});

test("the header and action bar keep 44 pixel targets on a phone", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 664 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  await page.addInitScript(() => localStorage.setItem("interview-creator-locale", "de"));
  await page.goto("/");
  await page.getByTestId("start-example").click();
  await expect(page.getByTestId("talk-canvas")).toBeVisible();

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);

  for (const locator of [page.getByRole("combobox"), page.getByLabel("Menü")]) {
    const box = await locator.boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }

  const controls = page.getByRole("region", { name: "Projektaktionen" }).getByRole("button");
  const count = await controls.count();
  for (let index = 0; index < count; index += 1) {
    const box = await controls.nth(index).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
    expect(box?.width ?? 0).toBeGreaterThanOrEqual(44);
  }

  const projectTrigger = page.getByRole("button", { name: "Projekt", exact: true });
  await projectTrigger.click();
  await expect(projectTrigger).toHaveAttribute("aria-expanded", "true");
  const panelId = await projectTrigger.getAttribute("aria-controls");
  const menu = page.locator("#" + panelId);
  await expect(menu).toBeVisible();
  const menuBox = await menu.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { left: rect.left, right: rect.right, width: rect.width, height: rect.height };
  });
  expect(menuBox.left).toBeGreaterThanOrEqual(0);
  expect(menuBox.right).toBeLessThanOrEqual(390);
  const items = menu.getByRole("button");
  const itemCount = await items.count();
  for (let index = 0; index < itemCount; index += 1) {
    const box = await items.nth(index).boundingBox();
    expect(box?.height ?? 0).toBeGreaterThanOrEqual(44);
  }

  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(axe.violations).toEqual([]);

  await context.close();
});
