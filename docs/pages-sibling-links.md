# Point sibling tools at GitHub Pages

The Vercel account behind `https://<name>.vercel.app` returns HTTP 402. The same tools are published at `https://akiba-labs.github.io/<name>/`. Apply this on the GitHub Pages build only. Leave `next.config.ts` so a normal `next build` still serves the Vercel app (API routes, OpenAPI, share pages).

## 1. Rewrite the tool list

In `lib/site.ts`, replace each sibling href:

```text
https://<name>.vercel.app(/path)  →  https://akiba-labs.github.io/<name>/(path)
```

Use a trailing slash when the old URL had no path (`https://akiba-labs.github.io/<name>/`). Keep the label and the disclaimer copy.

`free-agent-tools` has no Pages site. Remove that href. Show plain text instead, for example `Agent API: coming back soon`. Do not link `https://akiba-labs.github.io/free-agent-tools/` (it 404s) and do not leave the `.vercel.app` URL.

Do the same in `public/llms.txt` and any other page that prints the list. This repo's own `https://<this-repo>.vercel.app` API URLs can stay in source files the Vercel build serves. The export pass below rewrites them in `out/` only.

## 2. Post-export pass

Copy `scripts/rewrite-sibling-links.mjs`. From `scripts/build-pages.mjs`, run it on `out/` after `next build` and before the link check:

```js
node scripts/rewrite-sibling-links.mjs out
```

The pass rewrites every leftover `https://<name>.vercel.app(/path)` the same way, including this site's own host, so the Pages artifact does not still advertise the blocked account. `free-agent-tools` becomes the plain-text note. An `<a href="https://free-agent-tools.vercel.app...">` is replaced by that note, not by an `<a>` with a bad href.

## 3. Fail the build if any `*.vercel.app` link remains

Copy the `vercel.app` scan and the same-host exception in `scripts/check-static-links.mjs`.

- Read every file under `out/`. If the bytes `vercel.app` remain, the build fails.
- A link to `https://akiba-labs.github.io/<other-project>/` is external. It shares the Pages host and is not a broken same-site link.
- A link under this repo's own base path is still checked against the export.

## 4. Check

```bash
npm test
npm run build:pages
```

`build:pages` must exit 0, and `out/` must contain zero `vercel.app` strings. `npm run build` (the Vercel build) must still succeed.
