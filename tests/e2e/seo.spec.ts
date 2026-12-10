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
