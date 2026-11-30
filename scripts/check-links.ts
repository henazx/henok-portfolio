import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const appDir = path.join(root, "app");
const componentsDir = path.join(root, "components");
const publicDir = path.join(root, "public");

type Link = { value: string; source: string };
type DynamicValues = Record<string, string[]>;

function walk(dir: string, files: string[] = []): string[] {
  if (!fs.existsSync(dir)) return files;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".next") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else files.push(full);
  }

  return files;
}

function readJson<T>(file: string): T {
  return JSON.parse(fs.readFileSync(file, "utf8")) as T;
}

function addLink(links: Link[], seen: Set<string>, value: string, source: string): void {
  const key = `${source}|${value}`;
  if (seen.has(key)) return;
  seen.add(key);
  links.push({ value, source });
}

function collectContentLinks(
  value: unknown,
  source: string,
  links: Link[],
  seen: Set<string>,
): void {
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (/^(#|\/|https?:\/\/)/.test(trimmed)) {
      addLink(links, seen, trimmed, source);
    }

    for (const match of trimmed.matchAll(/https?:\/\/[^\s<>"']+/g)) {
      const raw = match[0];
      const trailing = raw.match(/[.,;:!?)]+$/)?.[0] ?? "";
      addLink(links, seen, raw.slice(0, raw.length - trailing.length), source);
    }
    return;
  }

  if (Array.isArray(value)) {
    value.forEach((entry, index) =>
      collectContentLinks(entry, `${source}[${index}]`, links, seen),
    );
    return;
  }

  if (value && typeof value === "object") {
    for (const [key, child] of Object.entries(value)) {
      collectContentLinks(child, `${source}.${key}`, links, seen);
    }
  }
}

function collectCodeLinks(): { links: Link[]; anchors: Set<string> } {
  const links: Link[] = [];
  const anchors = new Set<string>();
  const seen = new Set<string>();
  const files = [...walk(appDir), ...walk(componentsDir)].filter((file) =>
    /\.(ts|tsx|js|jsx)$/.test(file),
  );

  for (const file of files) {
    const source = fs.readFileSync(file, "utf8");
    const relative = path.relative(root, file).replaceAll(path.sep, "/");

    for (const match of source.matchAll(/\bhref\s*=\s*(?:\{)?["'`]([^"'`]+)["'`]/g)) {
      // Dynamic routes are expanded from content.json instead of source text.
      if (match[1].includes("${")) continue;
      addLink(links, seen, match[1], relative);
    }
    for (const match of source.matchAll(/\bid\s*=\s*["'`]([^"'`]+)["'`]/g)) {
      anchors.add(match[1]);
    }
  }

  return { links, anchors };
}

function routeFromAppFile(file: string): string | null {
  const relative = path
    .relative(appDir, file)
    .replaceAll(path.sep, "/")
    .split("/")
    // Route groups organise layouts without adding a URL segment.
    .filter((segment) => !/^\(.*\)$/.test(segment))
    .join("/");

  if (!relative) return null;

  if (/^(page|route)\.(tsx|ts|jsx|js)$/.test(relative)) return "/";

  const routeMatch = relative.match(/^(.*)\/(page|route)\.(tsx|ts|jsx|js)$/);
  if (routeMatch) return `/${routeMatch[1]}`;

  const metadataRoutes: Record<string, string> = {
    "icon.svg": "/icon.svg",
    "opengraph-image.tsx": "/opengraph-image",
    "robots.ts": "/robots.txt",
    "sitemap.ts": "/sitemap.xml",
  };
  return metadataRoutes[relative] ?? null;
}

function expandRoute(route: string, dynamic: DynamicValues): string[] {
  const segments = route.split("/").filter(Boolean);
  let expanded: string[][] = [[]];

  for (const segment of segments) {
    const dynamicName = segment.match(/^\[(.+)\]$/)?.[1];
    const values = dynamicName ? dynamic[dynamicName] : undefined;
    expanded = values
      ? expanded.flatMap((prefix) => values.map((value) => [...prefix, value]))
      : expanded.map((prefix) => [...prefix, segment]);
  }

  return expanded.map((parts) => `/${parts.join("/")}`);
}

function checkInternal(links: Link[], anchors: Set<string>, routes: Set<string>): void {
  const failures: string[] = [];

  for (const link of links) {
    if (link.value.startsWith("#")) {
      const anchor = link.value.slice(1);
      if (anchor && !anchors.has(anchor)) {
        failures.push(`${link.source}: missing anchor ${link.value}`);
      }
      continue;
    }

    const clean = link.value.split(/[?#]/)[0] || "/";
    if (!routes.has(clean)) {
      failures.push(`${link.source}: missing route ${clean}`);
    }
  }

  if (failures.length > 0) {
    console.error(`Internal link check failed (${failures.length}):`);
    for (const failure of failures) console.error(`  ${failure}`);
    process.exitCode = 1;
  }
}

async function checkExternal(links: Link[]): Promise<void> {
  const unique = new Map<string, Link>();
  for (const link of links) {
    if (!unique.has(link.value)) unique.set(link.value, link);
  }

  if (process.env.SKIP_EXTERNAL_LINKS === "1") {
    console.log(`External link check skipped (${unique.size} links).`);
    return;
  }

  const failures: string[] = [];
  for (const link of unique.values()) {
    let lastError = "";

    for (const method of ["HEAD", "GET"]) {
      try {
        const response = await fetch(link.value, {
          method,
          redirect: "follow",
          signal: AbortSignal.timeout(12_000),
          headers: method === "GET" ? { Range: "bytes=0-0" } : undefined,
        });

        if (response.status >= 200 && response.status < 400) {
          lastError = "";
          break;
        }

        // LinkedIn returns 999 to automated clients even when the profile is live.
        const hostname = new URL(link.value).hostname;
        if (
          response.status === 999 &&
          (hostname === "linkedin.com" || hostname.endsWith(".linkedin.com"))
        ) {
          console.log(`  Note: ${link.value} returned LinkedIn anti-bot 999; treated as reachable.`);
          lastError = "";
          break;
        }

        lastError = `${method} returned ${response.status}`;
        if (response.status !== 403 && response.status !== 405) break;
      } catch (error) {
        lastError = `${method} failed: ${error instanceof Error ? error.message : String(error)}`;
      }
    }

    if (lastError) failures.push(`${link.source}: ${link.value} (${lastError})`);
  }

  if (failures.length > 0) {
    console.error(`External link check failed (${failures.length}):`);
    for (const failure of failures) console.error(`  ${failure}`);
    process.exitCode = 1;
  } else {
    console.log(`External link check passed (${unique.size} links).`);
  }
}

async function main(): Promise<void> {
  const content = readJson<{ projects: Array<{ slug: string }> }>(
    path.join(root, "data", "content.json"),
  );
  const links: Link[] = [];
  const seen = new Set<string>();
  collectContentLinks(content, "content.json", links, seen);

  const code = collectCodeLinks();
  for (const link of code.links) addLink(links, seen, link.value, link.source);

  const anchors = code.anchors;
  for (const project of content.projects) {
    anchors.add(`project-${project.slug}`);
  }

  const dynamic: DynamicValues = { slug: content.projects.map((project) => project.slug) };
  const routes = new Set<string>();
  for (const file of walk(appDir)) {
    const route = routeFromAppFile(file);
    if (route) for (const expanded of expandRoute(route, dynamic)) routes.add(expanded);
  }
  for (const file of walk(publicDir)) {
    routes.add(`/${path.relative(publicDir, file).replaceAll(path.sep, "/")}`);
  }

  const internal = links.filter((link) => link.value.startsWith("#") || link.value.startsWith("/"));
  const external = links.filter((link) => /^https?:\/\//.test(link.value));

  checkInternal(internal, anchors, routes);
  await checkExternal(external);

  if (!process.exitCode) {
    console.log(
      `Links OK: ${internal.length} internal and ${external.length} external links checked.`,
    );
  }
}

await main();
