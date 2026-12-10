import { expect, test } from '@playwright/test';

const names = {
  de: 'Weitere Apps',
  en: 'More apps',
  fr: 'Plus d\u2019applications',
  es: 'M\u00e1s aplicaciones',
  nl: 'Meer apps',
};

const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

test('shows the shared app directory in every language at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 760 });
  await page.goto('/');
  for (const [locale, label] of Object.entries(names)) {
    await page.locator('header select').selectOption(locale);
    await expect(page.locator('header select')).toHaveValue(locale);
    const directory = page
      .locator('footer')
      .getByRole('link', { name: new RegExp('^' + escapeRegExp(label)) });
    await expect(directory).toBeVisible();
    await expect(directory).toHaveAttribute('href', 'https://haak3.de/apps-fur-die-schule/');
    await expect(directory).toHaveAttribute('target', '_blank');
    await expect(directory).toHaveAttribute('rel', /\bnoopener\b/);
    await expect(directory).toHaveAttribute('rel', /\bnoreferrer\b/);
    await directory.focus();
    await expect(directory).toBeFocused();
    const box = await directory.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth))
      .toBeLessThanOrEqual(1);
  }
});
