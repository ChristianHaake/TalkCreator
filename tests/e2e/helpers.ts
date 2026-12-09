import { expect, type Page } from "@playwright/test";

/** Open the project disclosure of the workspace action bar. */
export async function openProjectMenu(page: Page) {
  const trigger = page.getByTestId("project-menu");
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
}

/** Open the export disclosure of the workspace action bar. */
export async function openExportMenu(page: Page) {
  const trigger = page.getByTestId("export-menu");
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
