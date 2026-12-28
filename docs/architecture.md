# How the website is built

Reference for contributors. To run the site, start with the [README](../README.md); the rules for
changes are in [CONTRIBUTING.md](../CONTRIBUTING.md).

[Project layout](#project-layout) · [The home page](#the-home-page) · [Languages](#languages) ·
[Machine-readable files](#machine-readable-files) · [Tests and CI](#tests-and-ci) · [Deployment](#deployment)

## Project layout

| Path                      | Contents                                                                                                                                                  |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`                | Routes: `(de)`, `(en)` and `(intl)` route groups, `robots`, `sitemap`, the feeds, `llms-full.txt` and the 404 and error pages                             |
| `src/proxy.ts`            | Content-Security-Policy and the language of the arrival                                                                                                   |
| `src/components/landing/` | The home page, see below                                                                                                                                  |
| `src/components/`         | Shared parts: language menu and offer, frame of the legal pages, error view, JSON-LD block, telemetry                                                     |
| `src/content/`            | Copy of the home page (`home/<locale>.ts`), texts of errors and offers (`system.ts`), version and checksum of the Android app (`android-app.ts`)          |
| `src/topics/`             | Topic pages and guides: German data in `de/`, English data in `en/`, shared renderers, calculators, and the feeds and `llms-full.txt` built from the data |
| `src/lib/`                | The language register and detection, slug map, app and site URLs, page metadata, security headers, telemetry                                              |
| `public/`                 | Engraved plates (`film/`), textures of the column (`show/`), fonts, the app for the demo, printable templates, `llms.txt` files                           |
| `e2e/`                    | Smoke test                                                                                                                                                |

## The home page

- `film/` holds the opening, which is printed line by line (`opening.ts` gives it depth at the pointer),
  and the large plates. `drive.ts` gives every element marked `data-p` one number,
  `--p`, for how far it has travelled through the window, and the style sheet turns that into
  everything that travels. The plates stand still while the page stands.
- `show/` is the engraved column with the phone that shows the app. `gl.ts` draws it in WebGL,
  `scene.ts` is the way down it as one function of the scroll, `stations.ts` says what the phone and
  the pieces of the app do at each station, `stage.ts` how they are placed, and `sheets.ts` where they
  lie on their sheets. Without WebGL, and with reduced motion, one still picture stands in its place.
  The statue of Athena is carved in the round (`relief.ts`): her engraving lies on a net as deep as a depth map says,
  and burin strokes shade it, as wide as the lamp that goes round her makes them. `node scripts/depths.mjs` writes
  both the map and the strokes (`scripts/hatch.mjs`) from the measures in `carved.ts`.
- `install/` is the way onto a phone, with the link to the Android app. `closing/` holds the questions, Nyx, who
  draws the night up over the page, and the footer with the language menu. `shell/` is the header.
- `core/` is the shared frame loop and the scroll: mouse wheel and trackpad glide through
  [Lenis](https://lenis.darkroom.engineering), touch stays native, and with reduced motion Lenis is
  off. `reveal.ts` with `Split.tsx` brings the words in: titles gain their ink letter by letter, lines
  rise 40 px while they darken, and the large statement under the opening follows the scroll. Without
  JavaScript or with reduced motion every word simply stands.

## Languages

`src/lib/locale.ts` is the only register of languages: addresses, `hreflang`, the sitemap, metadata
and the language menu all read it.

- German is the default and has no prefix (`/`); every other language has its home page at
  `/<locale>` (`/en`, `/es`, `/fr`, ...). German and English pages have their own slugs, mapped in the
  same file. The English legal pages are convenience translations; the German ones are binding.
- Seven languages have the home page only. `src/app/(intl)/home/[locale]` renders it behind a rewrite
  in `next.config.ts`; their footer links to guides and legal pages lead to the English ones and say so.
- `src/lib/language.ts` decides who sees which language and `src/proxy.ts` applies it. A visitor who
  arrives from outside on a German address with a system in another language is sent to that
  language once, and to English when the site does not offer theirs. Crawlers and navigation inside
  the site are never redirected. The language menu in the footer stores the choice in the cookie
  `manawg_locale`, and it beats the system from then on.
- On any other address `src/components/LanguageHint.tsx` offers the page in the visitor's language
  instead of redirecting.
- The app itself is available in the same nine languages; the demo on this site in German, English and
  Spanish, and other visitors see the English one.

To add a language, see [CONTRIBUTING.md](../CONTRIBUTING.md#add-a-language).

## Machine-readable files

The site serves `/llms.txt` and `/en/llms.txt` (`public/`), `/llms-full.txt` and
`/en/llms-full.txt`, `/feed.xml` and `/en/feed.xml`, plus `sitemap.xml` and `robots.txt`.

`public/.well-known/` holds `security.txt` and `mcp-registry-auth`, the public key with which the
[manawg-mcp](https://github.com/Abuarchiv/manawg-mcp) release proves to the MCP Registry that
`com.manawg/mcp` belongs to this domain. Every other `/.well-known` path is proxied to the app.

## Tests and CI

- `pnpm test` runs the unit tests with `node --test`: the language rules and the copy of every
  language (`src/lib/language.test.ts`, `src/content/home/home.test.ts`), the calculators, the topic
  data and the privacy statements.
- `pnpm test:e2e` is a smoke test of the production build, run in Chromium as a desktop and as a phone
  (`playwright.config.ts`). It checks every language of the home page, the language redirect, the
  menu and the offer, a scroll through the whole home page without console errors or failed requests,
  reduced motion, the keyboard skip link, the guides, calculators and the demo. It starts
  `pnpm start --port 3200`, so build first, and it reuses a server that already runs on that port.
  It needs Chromium once: `pnpm exec playwright install chromium`. To check a build beside a running
  dev server, set `NEXT_DIST_DIR=.next-check` for both `pnpm build` and `pnpm test:e2e`, and delete
  the folder afterwards.
- [CI](../.github/workflows/ci.yml) runs on every pull request and on `main`: on pull requests the
  commit policy ([`.github/commit-policy.sh`](../.github/commit-policy.sh): commit authors, messages,
  branch name and pull request text against the `COMMIT_POLICY_PATTERN` repository variable), then
  audit, a check that the rota templates are up to date, lint, typecheck, unit tests, build and the
  smoke test. [Commit policy](../.github/workflows/commit-policy.yml) runs the same script for pull
  requests from forks and again after each edit of a title or body.

Before opening a pull request, run
`pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`.

## Deployment

The site is a Next.js 16 app (App Router, statically prerendered) with no database and no API
routes. `vercel.json` selects the Next.js framework preset, and `next.config.ts` sends the
Strict-Transport-Security header only when `VERCEL` is set, so a local production start over http
stays reachable. The app runs on its own origin, `app.manawg.com`; old app paths on this site
redirect there.

The Android app at `/download/manawg.apk` is not part of this repository: the web server in front of the
site serves the file. With every new file, update `src/content/android-app.ts`; a unit test fails while it
holds placeholders.

Telemetry is optional (`src/lib/telemetry.ts`). Without the PostHog key and the Sentry DSN nothing is
sent, and on localhost or in automated browsers nothing is sent even with them. The CSP allows only
the configured endpoints.
