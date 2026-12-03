import { expect, test } from '@playwright/test';

const origin = 'https://talkcreator.haak3.de';

test('public pages are readable without JavaScript and expose stable metadata', async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  for (const [path, language] of [
    ['/hilfe', 'de'],
    ['/en/hilfe', 'en'],
    ['/interview-planen', 'de'],
    ['/podcast-planen', 'de'],
    ['/debatte-vorbereiten', 'de'],
    ['/unterrichtsgespraech-planen', 'de'],
  ] as const) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('html')).toHaveAttribute('lang', language);
    await expect(page.locator('article h1')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `${origin}${path}`);
    expect(await page.title()).toContain('TalkCreator');
    expect(await page.locator('meta[name="description"]').getAttribute('content')).toBeTruthy();
  }
  await context.close();
});

test('localized pages use reciprocal hreflang while legal pages stay German', async ({ page }) => {
  await page.goto('/en/hilfe');
  for (const language of ['de', 'en', 'fr', 'es', 'nl']) {
    const path = language === 'de' ? '/hilfe' : `/${language}/hilfe`;
    await expect(page.locator(`link[rel="alternate"][hreflang="${language}"]`)).toHaveAttribute('href', `${origin}${path}`);
  }
  await page.goto('/hilfe');
  await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', `${origin}/en/hilfe`);
  await page.goto('/agb');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.locator('link[rel="alternate"]')).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, follow');
});

test('stage responses carry noindex and unknown paths return HTTP 404', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain('Allow: /');
  expect(robots.headers()['x-robots-tag']).toContain('noindex');

  const stagePage = await request.get('/hilfe');
  expect(stagePage.headers()['x-robots-tag']).toContain('noindex');

  const sitemap = await request.get('/sitemap.xml');
  expect(sitemap.status()).toBe(200);
  expect(sitemap.headers()['content-type']).toContain('xml');
  const xml = await sitemap.text();
  expect(xml).toContain(`${origin}/interview-planen`);
  expect(xml).toContain(`${origin}/en/hilfe`);
  expect(xml).not.toContain('stage.talkcreator.haak3.de');
  expect(xml).not.toContain(`${origin}/agb`);

  const unknown = await request.get('/does-not-exist-seo-check');
  expect(unknown.status()).toBe(404);
  expect(await unknown.text()).toContain('Seite nicht gefunden');
});

test('service worker does not replace public pages or 404s with the editor', async ({ page, browserName }) => {
  test.skip(browserName !== 'chromium');
  const liveOrigin = process.env.SEO_LIVE_ORIGIN;
  test.skip(!liveOrigin, 'A trusted HTTPS origin is required for service worker registration.');
  await page.goto(`${liveOrigin}/`);
  await page.waitForFunction(() => navigator.serviceWorker?.controller !== null, undefined, { timeout: 15000 });

  const publicResponse = await page.goto(`${liveOrigin}/hilfe`);
  expect(publicResponse?.status()).toBe(200);
  expect(publicResponse?.fromServiceWorker()).toBe(false);
  await expect(page.locator('article h1')).toHaveText('Hilfe');

  const missingResponse = await page.goto(`${liveOrigin}/missing-page-after-service-worker`);
  expect(missingResponse?.status()).toBe(404);
});
