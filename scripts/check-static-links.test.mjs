import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const checker = join(dirname(fileURLToPath(import.meta.url)), "check-static-links.mjs");
const site = "https://akiba-labs.github.io/kyushu-travel-discount";
const base = "/kyushu-travel-discount";

function fixture(mutate) {
  const dir = mkdtempSync(join(tmpdir(), "pages-links-"));
  mkdirSync(join(dir, "legal/disclaimer"), { recursive: true });
  mkdirSync(join(dir, "_next/static"), { recursive: true });
  writeFileSync(join(dir, ".nojekyll"), "");
  writeFileSync(join(dir, "_next/static/chunk.js"), "");
  writeFileSync(join(dir, "legal/disclaimer/index.html"), "<!doctype html><title>Disclaimer</title>");
  writeFileSync(
    join(dir, "index.html"),
    `<!doctype html><head>
<link rel="canonical" href="${site}/" />
</head><body>
<a href="${base}/legal/disclaimer/">Disclaimer</a>
<a href="https://akiba-labs.github.io/japan-visa-fee/">Japan Visa Fee Calculator</a>
<script src="${base}/_next/static/chunk.js"></script>
</body>`,
  );
  writeFileSync(
    join(dir, "sitemap.xml"),
    `<?xml version="1.0"?><urlset>
<url><loc>${site}/</loc></url>
<url><loc>${site}/legal/disclaimer/</loc></url>
</urlset>`,
  );
  writeFileSync(join(dir, "robots.txt"), `Sitemap: ${site}/sitemap.xml\n`);
  writeFileSync(join(dir, "llms.txt"), "Calculator: https://akiba-labs.github.io/kyushu-travel-discount/\n");
  mutate?.(dir);
  return dir;
}

function run(dir) {
  return spawnSync(process.execPath, [checker, dir, "--base", base, "--site", site], { encoding: "utf8" });
}

test("other akiba-labs.github.io projects are external", () => {
  const dir = fixture();
  try {
    const result = run(dir);
    assert.equal(result.status, 0, result.stderr || result.stdout);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("fails when a vercel.app link remains anywhere in the export", () => {
  const dir = fixture((root) => {
    writeFileSync(join(root, "llms.txt"), "Still linked: https://japan-luggage.vercel.app\n");
  });
  try {
    const result = run(dir);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /vercel\.app link remains in llms\.txt/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("still checks links that stay inside this project", () => {
  const dir = fixture((root) => {
    writeFileSync(
      join(root, "index.html"),
      `<!doctype html><head><link rel="canonical" href="${site}/" /></head><body>
<a href="${base}/missing/">Missing</a>
<script src="${base}/_next/static/chunk.js"></script>
</body>`,
    );
  });
  try {
    const result = run(dir);
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /missing \/kyushu-travel-discount\/missing\//);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
