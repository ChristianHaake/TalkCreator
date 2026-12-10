// Serves the built app and its public content pages.
// The editor and the legal drafts stay client routes, unknown paths return the
// 404 page, and the stage environment is marked as not indexable.
interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

// Routes that the editor renders in the browser; they need the app shell.
const CLIENT_ROUTES = new Set(['/plan', '/kontakt', '/agb', '/datenschutz', '/impressum']);
// The legal drafts await approval and must not be indexed.
const LEGAL_ROUTES = new Set(['/agb', '/datenschutz', '/impressum']);
const STAGE_HOST = 'stage.talkcreator.haak3.de';

function withHeaders(response: Response, isStage: boolean, isLegal: boolean) {
  const result = new Response(response.body, response);
  if (isStage) {
    result.headers.set('X-Robots-Tag', 'noindex, nofollow');
  } else if (isLegal) {
    result.headers.set('X-Robots-Tag', 'noindex, follow');
  }
  return result;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const isStage = url.hostname === STAGE_HOST;

    if (isStage && url.pathname === '/robots.txt') {
      // Crawlers must be allowed to fetch pages to observe the noindex header.
      return new Response('User-agent: *\nAllow: /\n', {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
    }

    if (CLIENT_ROUTES.has(url.pathname)) {
      const shell = await env.ASSETS.fetch(new Request(new URL('/index.html', url), request));
      return withHeaders(shell, isStage, LEGAL_ROUTES.has(url.pathname));
    }

    const asset = await env.ASSETS.fetch(request);
    return withHeaders(asset, isStage, false);
  },
};
