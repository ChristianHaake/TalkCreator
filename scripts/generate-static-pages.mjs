// Writes the public content pages, the sitemap and the 404 page next to the
// built editor, so crawlers and readers without JavaScript reach real content.
// The editor keeps its own routes; only content pages are rendered statically.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';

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
const translated = ['hilfe', 'beispiele', 'ueber', 'unterstuetzung'];
const guides = ['interview-planen', 'podcast-planen', 'debatte-vorbereiten', 'unterrichtsgespraech-planen'];
// The legal drafts stay in the editor: they are German only and await approval.
const legal = [
  { id: 'agb', label: 'Nutzungsbedingungen' },
  { id: 'datenschutz', label: 'Datenschutzhinweise' },
  { id: 'impressum', label: 'Impressum' },
];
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

function navLinks(ids, locale) {
  return ids.map((id) => {
    const itemLocale = translated.includes(id) ? locale : 'de';
    const title = titleCache.get(itemLocale + '/' + id).title;
    return '<a href="' + pathFor(id, itemLocale) + '">' + escape(title) + '</a>';
  }).join('');
}

function documentHtml(id, locale) {
  const { markdown, title, description } = titleCache.get(locale + '/' + id);
  const url = origin + pathFor(id, locale);
  const alternatives = translated.includes(id) ? locales.map((code) =>
    '<link rel="alternate" hreflang="' + code + '" href="' + origin + pathFor(id, code) + '">'
  ).join('\n    ') + '\n    <link rel="alternate" hreflang="x-default" href="' + origin + pathFor(id) + '">' : '';
  const article = renderToStaticMarkup(createElement(ReactMarkdown, { components: { a: contentLink } }, markdown));
  const editorHref = '/';
  const languageLinks = translated.includes(id) ? '<nav class="seo-languages" aria-label="' + escape(navText[locale].language) + '">' + locales.map((code) =>
    '<a href="' + pathFor(id, code) + '" lang="' + code + '"' + (code === locale ? ' aria-current="page"' : '') + '>' + code.toUpperCase() + '</a>'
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
    '    <link rel="stylesheet" href="/seo.css">',
    '  </head>',
    '  <body class="seo-site">',
    '    <a class="seo-skip" href="#content">' + (locale === 'de' ? 'Zum Inhalt' : 'Skip to content') + '</a>',
    '    <header class="seo-header"><a class="seo-brand" href="' + editorHref + '"><img src="/brand/talkcreator-logo-wide.png" alt="TalkCreator" width="230" height="101"></a>' + languageLinks + '</header>',
    '    <main id="content" class="seo-main"><p class="seo-back"><a href="' + editorHref + '">\u2190 ' + escape(navText[locale].editor) + '</a></p><article lang="' + locale + '">' + article + '</article><p class="seo-cta"><a href="' + editorHref + '">' + escape(navText[locale].editor) + ' \u2192</a></p></main>',
    '    <footer class="seo-footer"><nav aria-label="Navigation">' + navLinks(translated, locale) + '</nav><nav aria-label="' + escape(navText[locale].guides) + '">' + navLinks(guides, 'de') + '</nav><nav aria-label="' + escape(navText[locale].legal) + '">' + legal.map((item) => '<a href="/' + item.id + '">' + escape(item.label) + '</a>').join('') + '</nav></footer>',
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
