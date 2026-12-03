interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const isStage = url.hostname === 'stage.talkcreator.haak3.de';

    if (isStage && url.pathname === '/robots.txt') {
      // Crawlers must be allowed to fetch pages to observe the noindex header.
      return new Response('User-agent: *\nAllow: /\n', {
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Robots-Tag': 'noindex, nofollow',
        },
      });
    }

    const asset = await env.ASSETS.fetch(request);
    if (!isStage) return asset;

    const response = new Response(asset.body, asset);
    response.headers.set('X-Robots-Tag', 'noindex, nofollow');
    return response;
  },
};
