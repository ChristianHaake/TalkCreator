import { expect, type Page } from "@playwright/test";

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
