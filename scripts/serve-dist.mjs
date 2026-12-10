// Serves the built app (dist/) with the same header rules Cloudflare applies,
// so the end-to-end tests run against the artifact that reaches production.
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, resolve } from "node:path";

const root = resolve(process.env.TC_SERVE_ROOT ?? "dist");
const port = Number(process.env.TC_PORT ?? 43891);
const host = process.env.TC_HOST ?? "127.0.0.1";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
};

// Parses the Cloudflare "_headers" format: a path line followed by indented
// "Name: value" lines. Later matching rules override the same header name.
function parseHeaders(text) {
  const rules = [];
  let current = null;
  for (const raw of text.split("\n")) {
    const line = raw.replace(/\r$/, "");
    if (!line.trim() || line.trim().startsWith("#")) continue;
    if (!/^\s/.test(line)) {
      current = { pattern: line.trim(), headers: [] };
      rules.push(current);
    } else if (current) {
      const separator = line.indexOf(":");
      if (separator > 0) {
        current.headers.push([line.slice(0, separator).trim(), line.slice(separator + 1).trim()]);
      }
    }
  }
  return rules;
}

function toMatcher(pattern) {
  const escaped = pattern
    .replace(/[.+^${}()|[\]\\]/g, "\\$&")
    .replace(/\*/g, ".*")
    .replace(/:[A-Za-z0-9_]+/g, "[^/]+");
  return new RegExp("^" + escaped + "$");
}

const rules = parseHeaders(await readFile(join(root, "_headers"), "utf8")).map((rule) => ({
  match: toMatcher(rule.pattern),
  headers: rule.headers,
}));

function headersFor(pathname) {
  const merged = new Map();
  for (const rule of rules) {
    if (!rule.match.test(pathname)) continue;
    for (const [name, value] of rule.headers) merged.set(name, value);
  }
  const csp = merged.get("Content-Security-Policy");
  if (csp) {
    // The test server runs on plain HTTP, where upgrade-insecure-requests
    // would send every request (and every service worker precache fetch)
    // to https and break the page. Production is served over HTTPS.
    merged.set("Content-Security-Policy", csp.replace("; upgrade-insecure-requests", ""));
  }
  return merged;
}

// Routes that the editor renders in the browser; the Worker sends the app
// shell for them. Everything else is a static file or the 404 page.
const CLIENT_ROUTES = new Set(["/plan", "/kontakt", "/agb", "/datenschutz", "/impressum"]);

async function readFileAt(pathname) {
  const file = join(root, normalize(pathname).replace(/^(\.\.[/\\])+/, ""));
  try {
    return await readFile(file);
  } catch {
    return undefined;
  }
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url ?? "/", "http://" + host);
  const pathname = decodeURIComponent(url.pathname);
  const send = async (body, file, status) => {
    const headers = headersFor(pathname);
    headers.set("Content-Type", MIME[extname(file)] ?? "application/octet-stream");
    response.writeHead(status, Object.fromEntries(headers));
    response.end(body);
  };

  // Cloudflare serves "html_handling: auto-trailing-slash" pages by name.
  const candidates = [pathname];
  if (!extname(pathname)) candidates.push(pathname + ".html");
  if (pathname === "/") candidates.push("/index.html");

  for (const candidate of candidates) {
    const body = await readFileAt(candidate);
    if (body) {
      await send(body, candidate, 200);
      return;
    }
  }

  if (CLIENT_ROUTES.has(pathname)) {
    const shell = await readFileAt("/index.html");
    if (shell) {
      await send(shell, "/index.html", 200);
      return;
    }
  }

  const notFound = await readFileAt("/404.html");
  if (notFound) {
    await send(notFound, "/404.html", 404);
    return;
  }
  response.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  response.end("not found");
});

server.listen(port, host, () => {
  console.log("serving " + root + " on http://" + host + ":" + port);
});
