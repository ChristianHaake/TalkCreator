import { expect, test } from '@playwright/test';

const origin = 'https://talkcreator.haak3.de';

const publicPages = [
  ['/hilfe', 'de'],
  ['/en/hilfe', 'en'],
  ['/fr/hilfe', 'fr'],
  ['/beispiele', 'de'],
  ['/ueber', 'de'],
  ['/unterstuetzung', 'de'],
  ['/interview-planen', 'de'],
  ['/podcast-planen', 'de'],
  ['/debatte-vorbereiten', 'de'],
  ['/unterrichtsgespraech-planen', 'de'],
] as const;

test('public pages are readable without JavaScript and expose stable metadata', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const [path, language] of publicPages) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await expect(page.locator('article h1')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', origin + path);
    expect(await page.title()).toContain('TalkCreator');
    expect(await page.locator('meta[name="description"]').getAttribute('content')).toBeTruthy();
    await expect(page.locator('#root')).toHaveCount(0);
  }
  await context.close();
});

test('localized pages use reciprocal hreflang', async ({ page }) => {
  await page.goto('/en/hilfe');
  for (const language of ['de', 'en', 'fr', 'es', 'nl']) {
    const path = language === 'de' ? '/hilfe' : '/' + language + '/hilfe';
    await expect(page.locator('link[rel="alternate"][hreflang="' + language + '"]')).toHaveAttribute('href', origin + path);
  }
  await page.goto('/hilfe');
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', origin + '/en/hilfe');
});

test('the editor and the legal drafts stay client routes, unknown paths return 404', async ({ page, request }) => {
  const plan = await request.get('/plan');
  expect(plan.status()).toBe(200);
  expect(await plan.text()).toContain('id="root"');

  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain('Allow: /');

  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()['content-type']).toContain('xml');
  const xml = await sitemap.text();
  expect(xml).toContain(origin + '/interview-planen');
  expect(xml).toContain(origin + '/en/hilfe');
  expect(xml).not.toContain(origin + '/agb');

  const unknown = await request.get('/does-not-exist-seo-check');
  expect(unknown.status()).toBe(404);
  expect(await unknown.text()).toContain('Seite nicht gefunden');

  await page.goto('/agb');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
});

test('live deployment answers the public pages, the sitemap and the 404 page', async ({ request }) => {
  const liveOrigin = process.env.SEO_LIVE_ORIGIN;
  test.skip(!liveOrigin, 'A live origin is required for the deployment check.');
  for (const [path] of publicPages) {
    const response = await request.get(liveOrigin + path);
    expect(response.status(), path).toBe(200);
  }
  const unknown = await request.get(liveOrigin + '/does-not-exist-seo-check');
  expect(unknown.status()).toBe(404);
});

test('direct support uses the family shell and working localized navigation', async ({ page }) => {
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/unterstuetzung');
    const article = page.locator('article');
    const coffee = article.getByRole('link', { name: /Kaffee spendieren/ });
    await expect(coffee).toBeVisible();
    await expect(coffee).toHaveCSS('color', 'rgb(255, 255, 255)');
    const card = await article.boundingBox();
    expect(card?.width).toBeCloseTo(width === 1440 ? 800 : 288, 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    const menu = page.locator('details[data-creator-menu]');
    const trigger = menu.locator('summary');
    await trigger.click();
    await expect(menu.locator('nav a')).toHaveText([
      'Hilfe', 'Beispiele', 'Über', 'Kontakt', 'Unterstützen', 'AGB', 'Datenschutz', 'Impressum',
    ]);
    await page.keyboard.press('Escape');
    await expect(menu).not.toHaveAttribute('open', '');
    await expect(trigger).toBeFocused();
  }
  await page.locator('[data-creator-language] select').selectOption('fr');
  await expect(page).toHaveURL(/\/fr\/unterstuetzung$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('footer a[href="/fr/unterstuetzung"]')).toBeVisible();
});


test('reading-language navigation ignores unimplemented DOM values and paths', async ({ page }) => {
  await page.goto('/hilfe');
  await page.evaluate(() => {
    const select = document.querySelector<HTMLSelectElement>('[data-creator-language] select')!;
    select.add(new Option('Unknown', 'unknown'));
    select.value = 'unknown';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(page).toHaveURL(/\/hilfe$/);
  await page.evaluate(() => {
    history.replaceState(null, '', '/unimplemented-reading-page');
    const select = document.querySelector<HTMLSelectElement>('[data-creator-language] select')!;
    select.value = 'fr';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await expect(page).toHaveURL(/\/unimplemented-reading-page$/);
});
