import { openEditor, openExportMenu, openProjectMenu } from "./helpers";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("interview-creator-locale", "de"));
});

test("the action bar groups project, history, and export actions", async ({ page }) => {
  await openEditor(page);
  await expect(page.getByTestId("talk-canvas")).toBeVisible();

  const bar = page.getByRole("region", { name: "Projektaktionen" });
  await expect(bar).toBeVisible();

  const projectTrigger = page.getByTestId("project-menu");
  const exportTrigger = page.getByTestId("export-menu");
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

test("the export menu bundles markdown and print", async ({ page }) => {
  await openEditor(page);
  await openExportMenu(page);
  await expect(page.getByRole("button", { name: "Export (MD)" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Drucken / PDF" })).toBeVisible();
});

test("the menus close on Escape and outside clicks", async ({ page }) => {
  await openEditor(page);
  const projectTrigger = page.getByTestId("project-menu");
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
