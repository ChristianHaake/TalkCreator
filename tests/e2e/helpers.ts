import { expect, type Page } from "@playwright/test";

/** Open the project disclosure of the workspace action bar. */
export async function openProjectMenu(page: Page) {
  const trigger = page.locator('[data-creator-action-trigger="secondary"]');
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
}

/** Open the export disclosure of the workspace action bar. */
export async function openExportMenu(page: Page) {
  const trigger = page.locator('[data-creator-action-trigger="primary"]');
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
}

/** Enter a saved plan or the explicit sample through the public start screen. */
export async function openEditor(page: Page) {
  await page.goto("/");
  await expect(page.getByTestId("start-screen")).toHaveAttribute("aria-busy", "false");
  const resume = page.getByTestId("resume-project");
  const action = await resume.isVisible() ? resume : page.getByTestId("start-example");
  await expect(action).toBeEnabled();
  await action.click();
  await expect(page.getByTestId("talk-canvas")).toBeVisible();
}

/** Open a content route inside the app, so that the client route is exercised. */
export async function openContentRoute(page: Page, route: string) {
  await page.locator("header [data-creator-menu-trigger]").click();
  await page.locator('header nav a[href="/' + route + '"]').click();
  await page.waitForURL("**/" + route);
  await expect(page.locator("article[lang] h1")).toBeVisible();
}
