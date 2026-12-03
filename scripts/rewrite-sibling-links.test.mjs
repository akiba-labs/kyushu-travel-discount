import assert from "node:assert/strict";
import test from "node:test";
import { AGENT_API_NOTE, rewriteSiblingLinks } from "./rewrite-sibling-links.mjs";

test("rewrites sibling vercel.app links to GitHub Pages", () => {
  assert.equal(rewriteSiblingLinks("https://japan-luggage.vercel.app"), "https://akiba-labs.github.io/japan-luggage/");
  assert.equal(rewriteSiblingLinks("https://japan-luggage.vercel.app/"), "https://akiba-labs.github.io/japan-luggage/");
  assert.equal(
    rewriteSiblingLinks("https://japan-luggage.vercel.app/check?x=1"),
    "https://akiba-labs.github.io/japan-luggage/check?x=1",
  );
  assert.equal(
    rewriteSiblingLinks("See https://pitch-roast.vercel.app/path#top."),
    "See https://akiba-labs.github.io/pitch-roast/path#top.",
  );
});

test("drops free-agent-tools instead of pointing at a missing Pages site", () => {
  const html = '<a class="x" href="https://free-agent-tools.vercel.app/" target="_blank" rel="noopener noreferrer">Free Agent Tools MCP</a>';
  const out = rewriteSiblingLinks(html);
  assert.equal(out, AGENT_API_NOTE);
  assert.equal(out.includes("vercel.app"), false);
  assert.equal(out.includes("free-agent-tools"), false);
  assert.equal(out.includes("<a"), false);
  assert.equal(
    rewriteSiblingLinks("MCP tool on https://free-agent-tools.vercel.app/mcp"),
    `MCP tool on ${AGENT_API_NOTE}`,
  );
});

test("keeps escaped quotes around rewritten URLs", () => {
  const raw = String.raw`\\"https://pitch-roast.vercel.app\\"`;
  assert.equal(rewriteSiblingLinks(raw), String.raw`\\"https://akiba-labs.github.io/pitch-roast/\\"`);
});

test("rewrites this site's own host so the export can drop vercel.app", () => {
  const snippet = String.raw`(y="https://akiba-labs.github.io/kyushu-travel-discount".trim())?y.replace(/\/$/,""):"https://kyushu-travel-discount.vercel.app".replace(/\/$/,"")`;
  const out = rewriteSiblingLinks(snippet);
  assert.equal(out.includes("vercel.app"), false);
  assert.match(out, /"https:\/\/akiba-labs\.github\.io\/kyushu-travel-discount\/"\.replace/);
  assert.ok(out.startsWith(String.raw`(y="https://akiba-labs.github.io/kyushu-travel-discount".trim())`));
  assert.equal(
    rewriteSiblingLinks("https://kyushu-travel-discount.vercel.app/api/discount?prefecture=kumamoto"),
    "https://akiba-labs.github.io/kyushu-travel-discount/api/discount?prefecture=kumamoto",
  );
});

test("is idempotent", () => {
  const once = rewriteSiblingLinks("https://japan-hsp-points.vercel.app and https://free-agent-tools.vercel.app/mcp");
  assert.equal(rewriteSiblingLinks(once), once);
});
