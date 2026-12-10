import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { openEditor, openProjectMenu } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("interview-creator-locale", "de"));
});

test("fresh direct editor entry and language changes never create a project", async ({ page }) => {
  await page.goto("/plan");
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId("start-screen")).toHaveAttribute("aria-busy", "false");
  await page.getByRole("combobox").selectOption("fr");
  await expect(page.locator("html")).toHaveAttribute("lang", "fr");
  await expect(page.getByTestId("talk-canvas")).toHaveCount(0);
  await expect(page.getByTestId("resume-project")).toHaveCount(0);
  // Cross the autosave debounce to catch accidental default-project writes.
  await page.waitForTimeout(1200);
  await page.reload();
  await expect(page.getByTestId("start-screen")).toHaveAttribute("aria-busy", "false");
  await expect(page.getByTestId("resume-project")).toHaveCount(0);
  await expect(page.getByTestId("talk-canvas")).toHaveCount(0);
});

for (const format of ["interview", "podcast", "debate", "lesson"]) {
  test(`${format} starts an empty editable plan without sample questions`, async ({ page }) => {
    await page.goto("/");
    const choice = page.getByTestId(`start-format-${format}`);
    await expect(choice).toBeEnabled();
    await expect(page.getByTestId("resume-project")).toHaveCount(0);
    await expect(page.getByTestId("talk-canvas")).toHaveCount(0);
    await choice.click();
    await expect(page).toHaveURL(/\/plan$/);
    await expect(page.getByTestId("talk-canvas")).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Projekttitel" })).toBeFocused();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    const download = page.waitForEvent("download");
    await openProjectMenu(page);
    await page.getByRole("button", { name: "Speichern", exact: true }).click();
    const chunks: Buffer[] = [];
    for await (const chunk of await (await download).createReadStream()) chunks.push(Buffer.from(chunk));
    expect(JSON.parse(Buffer.concat(chunks).toString("utf8"))).toMatchObject({
      title: "", partner: "", phases: { intro: [], main: [], outro: [] }, sources: [], total_estimated_time: 0,
    });
  });
}

test("returning to start resumes saved work and canceling a new format preserves it", async ({ page }) => {
  await openEditor(page);
  await page.getByRole("button", { name: /Projekttitel bearbeiten/ }).click();
  await page.getByRole("textbox", { name: "Projekttitel" }).fill("Eigener Gesprächsplan");
  await page.getByRole("button", { name: "Fertig", exact: true }).click();
  await expect(page.getByText("Lokal gespeichert", { exact: true })).toBeVisible();
  await page.locator("main").getByRole("link", { name: "Startauswahl", exact: true }).click();
  await expect(page.getByTestId("start-screen")).toContainText("Eigener Gesprächsplan");
  await expect(page.locator("#start-heading")).toBeFocused();
  await page.reload();
  await expect(page.getByTestId("resume-project")).toBeEnabled();
  await expect(page.getByTestId("start-screen")).toContainText("Eigener Gesprächsplan");
  const replacement = page.getByTestId("start-format-debate");
  await replacement.focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(replacement).toBeFocused();
  await page.getByTestId("resume-project").click();
  await expect(page.getByTestId("talk-canvas").locator("h1")).toHaveAttribute("aria-label", "Eigener Gesprächsplan");
  await expect(page.getByTestId("talk-canvas").locator("h1 button")).toBeFocused();
  await page.locator("#app-home-link").click();
  await replacement.click();
  await page.getByRole("dialog").getByRole("button", { name: "Neues Gespräch beginnen", exact: true }).click();
  await expect(page).toHaveURL(/\/plan$/);
  await expect(page.getByTestId("talk-canvas")).not.toContainText("Eigener Gesprächsplan");
});

test("opening a project file from start requires confirmation and enters the editor", async ({ page }) => {
  await page.goto("/");
  const open = page.getByRole("button", { name: "Projektdatei öffnen", exact: true });
  await expect(open).toBeEnabled();
  const chooser = page.waitForEvent("filechooser");
  await open.click();
  await (await chooser).setFiles({
    name: "plan.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({
      schemaVersion: 1, id: "opened", title: "Datei vom Start", partner: "", phases: { intro: [], main: [], outro: [] }, checklist: [], sources: [],
    })),
  });
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.getByTestId("talk-canvas")).toHaveCount(0);
  await page.getByRole("button", { name: "Projekt importieren", exact: true }).click();
  await expect(page).toHaveURL(/\/plan$/);
  await expect(page.getByTestId("talk-canvas").locator("h1")).toHaveAttribute("aria-label", "Datei vom Start");
});

test("header menu supports keyboard dismissal and internal navigation without losing work", async ({ page }) => {
  await openEditor(page);
  const title = await page.getByTestId("talk-canvas").locator("h1").getAttribute("aria-label");
  const menu = page.locator("header [data-creator-menu]");
  const trigger = menu.locator("[data-creator-menu-trigger]");
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.getByText("Lokal gespeichert", { exact: true }).click();
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await trigger.click();
  await menu.getByRole("link", { name: "Hilfe", exact: true }).click();
  await expect(page).toHaveURL(/\/hilfe$/);
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await page.getByRole("link", { name: "Zurück zum Editor", exact: true }).click();
  await expect(page.getByTestId("talk-canvas").locator("h1")).toHaveAttribute("aria-label", title!);
});

test("flag options have language names and start stays usable at mobile widths", async ({ page }) => {
  await page.goto("/");
  for (const [locale, flag, name] of [
    ["de", "🇩🇪", "Deutsch"], ["en", "🇬🇧", "English"], ["fr", "🇫🇷", "Français"],
    ["es", "🇪🇸", "Español"], ["nl", "🇳🇱", "Nederlands"],
  ]) {
    const option = page.locator(`select option[value="${locale}"]`);
    await expect(option).toHaveText(flag);
    await expect(option).toHaveAttribute("aria-label", name);
    await page.getByRole("combobox").selectOption(locale);
    await expect(page.locator("html")).toHaveAttribute("lang", locale);
    await expect(page.getByTestId("start-format-interview")).toBeEnabled();
  }
  for (const width of [320, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    const choice = page.getByTestId("start-format-interview");
    expect((await choice.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  }
  await page.setViewportSize({ width: 320, height: 720 });
  const result = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
  expect(result.violations).toEqual([]);
});
