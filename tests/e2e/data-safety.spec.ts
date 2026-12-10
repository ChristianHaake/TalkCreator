import { openEditor } from "./helpers";
import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("interview-creator-locale", "de"));
});

test("temporary edits survive contact and help navigation when IndexedDB is blocked", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "indexedDB", {
      get() { throw new DOMException("Storage blocked", "SecurityError"); },
    });
  });
  await openEditor(page);
  await expect(page.getByText("Änderungen sind nur für diese Sitzung verfügbar.")).toBeVisible();
  await page.getByRole("button", { name: /Projekttitel bearbeiten/ }).click();
  await page.getByRole("textbox").first().fill("Temporäre Vorbereitung");
  await page.getByRole("button", { name: "Fertig", exact: true }).click();
  for (const name of ["Kontakt", "Hilfe"]) {
    await page.locator("header [data-creator-menu-trigger]").click();
    await page.locator("header nav").getByRole("link", { name, exact: true }).focus();
    await page.keyboard.press("Enter");
    await expect(page.getByTestId("talk-canvas")).toHaveCount(0);
    await page.getByRole("link", { name: "Zurück zum Editor" }).click();
    await expect(page.getByTestId("talk-canvas").locator("h1")).toHaveAttribute("aria-label", "Temporäre Vorbereitung");
  }
});

test("only one tab can edit and the next tab loads its saved work after handover", async ({ page, context }) => {
  await openEditor(page);
  await page.getByRole("button", { name: /Projekttitel bearbeiten/ }).click();
  await page.getByRole("textbox").first().fill("Arbeit aus dem ersten Tab");
  await page.getByRole("button", { name: "Fertig", exact: true }).click();
  await expect(page.getByText("Lokal gespeichert", { exact: true })).toBeVisible();
  const second = await context.newPage();
  await second.goto("/");
  await expect(second.getByText(/bereits in einem anderen Tab/)).toBeVisible();
  await expect(second.getByTestId("talk-canvas")).toHaveCount(0);
  await page.close();
  await second.getByRole("button", { name: "Erneut öffnen" }).click();
  await second.getByTestId("resume-project").click();
  await expect(second.getByTestId("talk-canvas").locator("h1")).toHaveAttribute("aria-label", "Arbeit aus dem ersten Tab");
});
