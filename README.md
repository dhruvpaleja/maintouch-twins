# maintouch-twins

A job sample by Dhruv Paleja for Maintouch's Full-Stack Engineer role. Not Maintouch's code, not affiliated.

Live page: https://dhruvpaleja.github.io/maintouch-twins/

## twins/ (TypeScript, Hono)

- `src/twin.ts`: one Hono middleware. `GET /any/path.md` returns that page's `<main>` as clean markdown (`text/markdown`, `noindex`, canonical link back to the HTML). Every HTML response gets `Link: </any/path.md>; rel="alternate"; type="text/markdown"`.
- `src/serve.ts`: puts the twin layer in front of any live site to try it out: `node src/serve.ts https://maintouch.com`, then `curl localhost:8787/integrations/posthog.md`.
- `src/audit.ts`: a sitemap audit. It finds URLs that aren't valid as written and shows how many `<lastmod>` dates share one day. It also scores how much of each page's text in a section no other page in that section uses, and checks whether `.md` twins answer. `node src/audit.ts https://maintouch.com/sitemap.xml --out report.json`
- `test/`: `npm test` (2 tests).

Needs Node 22.6+ (runs the .ts files directly). `report.json` and `texts.json` are the run behind every number on the page (2026-12-08).

## Page

Vite + React + Tailwind 4 + framer-motion + lenis. `npm run build`.
