// Writes the public content pages, the sitemap and the 404 page next to the
// built editor, so crawlers and readers without JavaScript reach real content.
// The editor keeps its own routes; only content pages are rendered statically.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import { createServer } from 'vite';
import { MemoryRouter } from 'react-router';

// External links open in a new tab and carry the safe relation, like in the app.
function contentLink({ href, children, ...props }) {
  const external = typeof href === 'string' && (href.startsWith('https://') || href.startsWith('http://'));
  return createElement(
    'a',
    { ...props, href, target: external ? '_blank' : undefined, rel: external ? 'noopener noreferrer' : undefined },
    children,
  );
}

const origin = 'https://talkcreator.haak3.de';
const root = new URL('../', import.meta.url).pathname;
const dist = join(root, 'dist');
const locales = ['de', 'en', 'fr', 'es', 'nl'];
const builtHtml = await readFile(join(dist, 'index.html'), 'utf8');
const stylesheets = [...builtHtml.matchAll(/<link[^>]+rel="stylesheet"[^>]*>/g)].map(match => match[0]).join('\n');
const server = await createServer({ logLevel: 'silent', server: { middlewareMode: true }, appType: 'custom' });
try {
  const { Header, HeaderNavigation } = await server.ssrLoadModule('/src/components/layout/Header.tsx');
  const { Footer } = await server.ssrLoadModule('/src/components/layout/Footer.tsx');
  const { SupportPage } = await server.ssrLoadModule('/src/pages/SupportPage.tsx');
  const { LocaleProvider } = await server.ssrLoadModule('/src/i18n/index.tsx');
  const { SessionProvider } = await server.ssrLoadModule('/src/shared/SessionProvider.tsx');
  function renderPage(element, locale, id) {
    return renderToStaticMarkup(createElement(LocaleProvider, { initialLocale: locale },
      createElement(MemoryRouter, { initialEntries: ['/' + id] },
        createElement(SessionProvider, null, element))));
  }
  function header(locale, id) {
    // Native disclosure works before JavaScript, and shares the app's visual adapter.
    return renderPage(createElement(Header), locale, id).replace(
      /<div data-creator-menu="" class="([^"]*)"><button[^>]*aria-label="([^"]*)"[^>]*>([\s\S]*?)<\/button><\/div>/,
      (_, className, label, icon) => {
        return `<details data-creator-menu="" class="${className}"><summary data-creator-menu-trigger="" aria-label="${label}">${icon}</summary><div data-creator-menu-panel=""><nav aria-label="${label}">${renderPage(createElement(HeaderNavigation, { readingLocale: locale }), locale, id)}</nav></div></details>`;
      }).replace('<select ', `<select disabled data-localized-route="${translated.includes(id)}"${translated.includes(id) ? '' : ' title="Dieser Leitfaden ist nur auf Deutsch verfügbar."'} `);
  }
  const translated = ['hilfe', 'beispiele', 'ueber', 'unterstuetzung'];
  const guides = ['interview-planen', 'podcast-planen', 'debatte-vorbereiten', 'unterrichtsgespraech-planen'];
  // The legal drafts stay in the editor: they are German only and await approval.
  const navText = {
    de: { editor: 'Zum Editor', guides: 'Leitf\u00e4den', language: 'Sprache', legal: 'Rechtliches' },
    en: { editor: 'Open editor', guides: 'Guides in German', language: 'Language', legal: 'Legal information in German' },
    fr: { editor: 'Ouvrir l\u2019\u00e9diteur', guides: 'Guides en allemand', language: 'Langue', legal: 'Informations l\u00e9gales en allemand' },
    es: { editor: 'Abrir editor', guides: 'Gu\u00edas en alem\u00e1n', language: 'Idioma', legal: 'Informaci\u00f3n legal en alem\u00e1n' },
    nl: { editor: 'Open editor', guides: 'Handleidingen in het Duits', language: 'Taal', legal: 'Juridische informatie in het Duits' },
  };

  const escape = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char]);
  const pathFor = (id, locale = 'de') => locale === 'de' ? '/' + id : '/' + locale + '/' + id;

  function metadata(markdown, id) {
    const title = markdown.match(/^#\s+(.+)$/m)?.[1]?.trim();
    if (!title) throw new Error('Missing H1 in ' + id);
    const paragraphs = markdown.split(/\n\s*\n/).map((part) => part.trim());
    const intro = paragraphs.find((part) => part && !part.startsWith('#') && !part.startsWith('**Entwurf') && !part.startsWith('**Redaktioneller')) ?? title;
    const description = intro.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '').replace(/\s+/g, ' ').slice(0, 160).trim();
    return { title, description };
  }

  async function load(id, locale) {
    const file = join(root, 'content', ...(locale === 'de' ? [] : [locale]), id + '.md');
    const markdown = await readFile(file, 'utf8');
    return { markdown, ...metadata(markdown, locale + '/' + id) };
  }

  const titleCache = new Map();
  for (const id of [...translated, ...guides]) {
    for (const locale of translated.includes(id) ? locales : ['de']) {
      titleCache.set(locale + '/' + id, await load(id, locale));
    }
  }

  function documentHtml(id, locale) {
    const { markdown, title, description } = titleCache.get(locale + '/' + id);
    const url = origin + pathFor(id, locale);
    const alternatives = translated.includes(id) ? locales.map((code) =>
      '<link rel="alternate" hreflang="' + code + '" href="' + origin + pathFor(id, code) + '">'
    ).join('\n    ') + '\n    <link rel="alternate" hreflang="x-default" href="' + origin + pathFor(id) + '">' : '';
    const article = id === 'unterstuetzung'
      ? renderPage(createElement(SupportPage), locale, id)
      : renderToStaticMarkup(createElement(ReactMarkdown, { components: { a: contentLink } }, markdown));
    const editorHref = '/';
    const languageLinks = translated.includes(id) ? '<nav class="seo-languages" aria-label="' + escape(navText[locale].language) + '">' + locales.map((code) =>
      '<a href="' + pathFor(id, code) + '" lang="' + code + '"' + (code === locale ? ' aria-current="page"' : '') + '>' + ({ de: 'Deutsch', en: 'English', fr: 'Français', es: 'Español', nl: 'Nederlands' }[code]) + '</a>'
    ).join('') + '</nav>' : '';

    const head = [
      '<!doctype html>',
      '<html lang="' + locale + '">',
      '  <head>',
      '    <meta charset="UTF-8">',
      '    <meta name="viewport" content="width=device-width, initial-scale=1">',
      '    <meta name="theme-color" content="#b84a00">',
      '    <title>' + escape(title) + ' | TalkCreator</title>',
      '    <meta name="description" content="' + escape(description) + '">',
      '    <link rel="canonical" href="' + url + '">',
      '    ' + alternatives,
      '    <meta property="og:type" content="article">',
      '    <meta property="og:title" content="' + escape(title) + ' | TalkCreator">',
      '    <meta property="og:description" content="' + escape(description) + '">',
      '    <meta property="og:url" content="' + url + '">',
      '    <link rel="icon" type="image/png" sizes="64x64" href="/favicon-64x64.png">',
      stylesheets,
      '    <link rel="stylesheet" href="/seo.css">',
      '    <script src="/content-shell.js" defer></script>',
      '  </head>',
      '  <body class="seo-site">',
      '    <a class="seo-skip" href="#content">' + (locale === 'de' ? 'Zum Inhalt' : 'Skip to content') + '</a>',
      header(locale, id),
      `<noscript>${languageLinks}</noscript>`,
      id === 'unterstuetzung' ? `<main id="content" class="static-support">${article}</main>` :
        '    <main id="content" class="seo-main"><p class="seo-back"><a href="' + editorHref + '">' + escape(navText[locale].editor) + '</a></p><article lang="' + locale + '">' + article + '</article>' + languageLinks + '</main>',
      renderPage(createElement(Footer), locale, id).replace('href="/unterstuetzung"', `href="${pathFor('unterstuetzung', locale)}"`),
      '  </body>',
      '</html>',
    ];
    return head.join('\n');
  }

  for (const id of [...translated, ...guides]) {
    for (const locale of translated.includes(id) ? locales : ['de']) {
      const relative = pathFor(id, locale).slice(1) + '.html';
      const output = join(dist, relative);
      await mkdir(dirname(output), { recursive: true });
      await writeFile(output, documentHtml(id, locale));
    }
  }

  const sitemapPaths = ['/', ...translated.flatMap((id) => locales.map((locale) => pathFor(id, locale))), ...guides.map((id) => pathFor(id))];
  const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + sitemapPaths.map((path) => '  <url><loc>' + origin + path + '</loc></url>').join('\n') + '\n</urlset>\n';
  await writeFile(join(dist, 'sitemap.xml'), sitemap);
  const notFound = ['<!doctype html><html lang="de"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Seite nicht gefunden | TalkCreator</title><link rel="stylesheet" href="/seo.css"></head><body class="seo-site"><main class="seo-main"><h1>Seite nicht gefunden</h1><p>Diese Adresse geh\u00f6rt nicht zu TalkCreator.</p><p><a href="/">Zum Editor</a></p></main></body></html>'].join('\n');
  await writeFile(join(dist, '404.html'), notFound);

  console.log('Generated ' + sitemapPaths.length + ' sitemap entries and ' + (translated.length * locales.length + guides.length) + ' static content pages');

} finally {
  await server.close();
}
