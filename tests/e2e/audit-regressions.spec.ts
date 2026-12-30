import { openEditor, openProjectMenu } from "./helpers";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("interview-creator-locale", "de"));
});

test("long and multiline content reflows in editor, preview, and print", async ({ page, browserName }) => {
  await openEditor(page);
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
  const project = {
    schemaVersion: 1, id: "long-project", title: "A".repeat(200), partner: "B".repeat(200), target_minutes: 10,
    phases: {
      intro: [{ id: "intro", text: "C".repeat(200), notes: "Zeile eins\nZeile zwei", estimated_minutes: 2 }],
      main: [], outro: [],
    },
    checklist: [{ id: "check", text: "D".repeat(200), checked: true }],
    sources: [{ id: "source", title: "E".repeat(200), url: `https://example.org/${"f".repeat(200)}` }],
  };
  await page.locator('input[type="file"]').setInputFiles({ name: "long.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify(project)) });
  await page.getByRole("button", { name: "Projekt importieren", exact: true }).click();
  await expect(page.getByText("8 Min frei")).toBeVisible();
  for (const width of [320, 390, 600, 601, 768, 900, 901, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  const note = page.getByTestId("talk-canvas").locator("span").filter({ hasText: /^Zeile eins\nZeile zwei$/ }).last();
  await expect(note).toHaveCSS("white-space", "pre-wrap");
  await page.setViewportSize({ width: 320, height: 900 });
  await page.getByRole("button", { name: "Vorschau", exact: true }).click();
  const preview = page.getByRole("article", { name: "Live Vorschau" });
  await expect(preview.locator("p").filter({ hasText: "Zeile eins" })).toHaveCSS("white-space", "pre-wrap");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.getByRole("button", { name: "Bearbeiten", exact: true }).click();
  await page.getByRole("button", { name: /Projekttitel bearbeiten/ }).click();
  await page.getByRole("textbox").first().fill("Druckprüfung");
  if (browserName === "chromium") {
    const pdf = await page.pdf({ format: "A4", printBackground: true });
    expect(pdf.byteLength).toBeGreaterThan(1000);
    await expect(page.getByRole("textbox")).toHaveCount(0);
    await page.emulateMedia({ media: "print" });
    await expect(note).toHaveCSS("white-space", "pre-wrap");
    await expect(page.locator('[data-creator-action-trigger="primary"]')).toBeHidden();
  }
});

test("deletion preserves work on cancel and keyboard reordering preserves focus", async ({ page }) => {
  await openEditor(page);
  const main = page.getByTestId("talk-canvas").locator("section").filter({ has: page.getByRole("heading", { name: "Hauptteil / Erarbeitung", exact: true }) });
  const textBefore = await main.locator("article").first().textContent();
  await main.getByRole("button", { name: "Element 1 löschen", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Eintrag löschen?" });
  await expect(dialog).toBeVisible();
  const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(axe.violations).toEqual([]);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator('[role="dialog"]')).toBeHidden();
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
  await page.emulateMedia({ media: "screen" });
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(main.locator("article").first()).toHaveText(textBefore ?? "");
  await main.getByRole("button", { name: "Element 1 nach unten verschieben", exact: true }).focus();
  await page.keyboard.press("Enter");
  const moved = main.locator("article").last().locator("button[aria-expanded]");
  await expect(moved).toBeFocused();
  await expect(page.getByTestId("talk-canvas").getByRole("status")).toContainText("2");
  await main.getByRole("button", { name: "Element 1 löschen", exact: true }).click();
  await page.getByRole("button", { name: "Löschen", exact: true }).click();
  await expect(main.locator("article")).toHaveCount(1);
  await expect(main.locator("article").first().locator("button[aria-expanded]")).toBeFocused();
  await expect(page.getByText("Lokal gespeichert", { exact: true })).toBeVisible();
  await page.reload();
  await expect(main.locator("article")).toHaveCount(1);
});

test("content-only tabs do not block editing and blocked locale storage stays usable", async ({ page, context }) => {
  await page.goto("/kontakt");
  await expect(page.getByRole("heading", { name: "Kontakt", exact: true })).toBeVisible();
  const editor = await context.newPage();
  await openEditor(editor);
  await expect(editor.getByTestId("talk-canvas")).toBeVisible();
  await editor.close();
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new DOMException("Blocked", "SecurityError"); } });
  });
  await openEditor(page);
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
  await page.getByRole("combobox").selectOption("fr");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await openProjectMenu(page);
  await expect(page.getByRole("button", { name: "Enregistrer", exact: true })).toBeVisible();
});
