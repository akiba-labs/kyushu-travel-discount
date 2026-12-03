/**
 * Rewrite leftover https://<name>.vercel.app links in a static export.
 *
 * Live sibling tools move to https://akiba-labs.github.io/<name>/(path).
 * free-agent-tools has no Pages site, so those URLs become plain text and
 * are never turned into a github.io link (that URL 404s).
 *
 *   node scripts/rewrite-sibling-links.mjs out
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";
import { pathToFileURL } from "node:url";

export const PAGES_ORIGIN = "https://akiba-labs.github.io";

/** Repo names that are not published on GitHub Pages. */
export const NO_PAGES_HOSTS = new Set(["free-agent-tools"]);

export const AGENT_API_NOTE = "Agent API: coming back soon";

const FREE_AGENT_ANCHOR =
  /<a\b[^>]*?\bhref\s*=\s*(["'])https?:\/\/free-agent-tools\.vercel\.app(?:\/[^"']*)?\1[^>]*>[\s\S]*?<\/a>/gi;

const VERCEL_URL = /https?:\/\/([a-z0-9-]+)\.vercel\.app(?::\d+)?(\/[^\s"'\\<>]*)?/gi;

export function pagesUrl(name, path = "") {
  const host = name.toLowerCase();
  const suffix = path && path !== "/" ? (path.startsWith("/") ? path : `/${path}`) : "/";
  return `${PAGES_ORIGIN}/${host}${suffix}`;
}

/**
 * @param {string} text
 * @returns {string}
 */
export function rewriteSiblingLinks(text) {
  const withoutAnchors = text.replace(FREE_AGENT_ANCHOR, AGENT_API_NOTE);
  return withoutAnchors.replace(VERCEL_URL, (match, name, path = "") => {
    const host = String(name).toLowerCase();
    if (NO_PAGES_HOSTS.has(host)) return AGENT_API_NOTE;
    return pagesUrl(host, path);
  });
}

function isUtf8(buf) {
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(buf);
    return true;
  } catch {
    return false;
  }
}

/**
 * @param {string} outDir
 * @returns {{ files: number, links: number, skipped: string[] }}
 */
export function rewriteExportTree(outDir) {
  const needle = Buffer.from("vercel.app");
  let files = 0;
  let links = 0;
  const skipped = [];

  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const abs = join(dir, name);
      if (statSync(abs).isDirectory()) {
        walk(abs);
        continue;
      }
      const buf = readFileSync(abs);
      if (!buf.includes(needle)) continue;
      if (!isUtf8(buf)) {
        skipped.push(relative(outDir, abs));
        continue;
      }
      const text = buf.toString("utf8");
      const count = text.match(new RegExp(VERCEL_URL.source, "gi"))?.length ?? 0;
      const next = rewriteSiblingLinks(text);
      if (next === text) continue;
      writeFileSync(abs, next);
      files += 1;
      links += count;
    }
  };

  walk(outDir);
  return { files, links, skipped };
}

function main() {
  const outDir = process.argv[2];
  if (!outDir) {
    console.error("usage: rewrite-sibling-links.mjs <out-dir>");
    process.exit(2);
  }
  const { files, links, skipped } = rewriteExportTree(outDir);
  console.log(`Rewrote ${links} vercel.app link(s) in ${files} file(s) under ${outDir}.`);
  if (skipped.length) {
    console.error(`Could not rewrite non-UTF8 file(s): ${skipped.join(", ")}`);
    process.exit(1);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
