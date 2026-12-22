<p align="center"><img src="public/icon.svg" width="88" alt="ManaWG logo"></p>

<h1 align="center">ManaWG website</h1>

<p align="center">
  <strong>The source of <a href="https://manawg.com">manawg.com</a>, the website of the free, open-source app for shared flats.</strong>
</p>

<p align="center">
  <a href="https://manawg.com/en"><strong>Visit the site</strong></a> ·
  <a href="https://github.com/Abuarchiv/manawg">App repository</a> ·
  <a href="#run-it-locally">Run it locally</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

<p align="center">
  <a href="https://github.com/Abuarchiv/manawg-landing/actions/workflows/ci.yml"><img src="https://github.com/Abuarchiv/manawg-landing/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue.svg" alt="License: Apache-2.0"></a>
  <img src="https://img.shields.io/badge/languages-9-555" alt="Languages: nine">
</p>

<p align="center">
  <a href="https://manawg.com/en"><img src=".github/readme/home.jpg" alt="Home page: the title The flat app that counts and the button Create a flat, between green line engravings of a house, a winged horse, a ship and a procession on white"></a>
</p>
<p align="center">
  <img src=".github/readme/column.jpg" alt="The noticeboard of the app: three cards float over a phone in front of the engraved column of the home page">
</p>

The home page is an art page: green line engravings on white with black type. It opens on engraved
motifs, runs six plates driven by the scroll, shows the app on an engraved column drawn in WebGL, and
ends with the way onto a phone, the questions answered by a sphinx and a night scene with the footer.
The site speaks nine languages. German and English have every page: topic pages, guides, calculators,
the demo and the legal pages. The other seven have the home page.

The app itself lives in [Abuarchiv/manawg](https://github.com/Abuarchiv/manawg). This repository
contains only the website.

## Run it locally

You need Node.js 24 and pnpm 9.

```sh
corepack enable
pnpm install
pnpm dev          # http://localhost:3100
```

| Script           | What it does                                                                   |
| ---------------- | ------------------------------------------------------------------------------ |
| `pnpm dev`       | Dev server on port 3100                                                        |
| `pnpm build`     | Production build                                                               |
| `pnpm start`     | Serves the production build                                                    |
| `pnpm lint`      | Biome check                                                                    |
| `pnpm format`    | Biome format, writing the files                                                |
| `pnpm typecheck` | `tsc --noEmit`                                                                 |
| `pnpm test`      | Unit tests (`src/**/*.test.ts`)                                                |
| `pnpm test:e2e`  | Smoke test of the production build in Chromium, desktop and phone (`e2e/`)     |
| `pnpm templates` | Rebuilds the printable cleaning rota PDFs and XLSX files in `public/vorlagen/` |

Configuration is optional and read from environment variables:

| Variable                  | Effect                                                                                       |
| ------------------------- | -------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`     | Public origin for canonical links, the sitemap and structured data. Leave it unset locally.  |
| `NEXT_PUBLIC_POSTHOG_KEY` | Sends cookieless page views and app-link clicks to PostHog Cloud EU, without the PostHog SDK |
| `NEXT_PUBLIC_SENTRY_DSN`  | Loads the Sentry browser SDK when the first error happens                                    |
| `NEXT_DIST_DIR`           | Build folder instead of `.next`, for a check beside a running dev server                     |

Without the PostHog key and the Sentry DSN, and on localhost, nothing is sent (`src/lib/telemetry.ts`).
The CSP allows only the configured endpoints.

## Project layout

| Path                      | Contents                                                                                                                                                  |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/app/`                | Routes: `(de)`, `(en)` and `(intl)` route groups, `robots`, `sitemap`, the feeds, `llms-full.txt` and the 404 and error pages                             |
| `src/proxy.ts`            | Content-Security-Policy and the language of the arrival                                                                                                   |
| `src/components/landing/` | The home page, see below                                                                                                                                  |
| `src/components/`         | Shared parts: language menu and offer, frame of the legal pages, error view, JSON-LD block, telemetry                                                     |
| `src/content/`            | Copy of the home page per language (`home/<locale>.ts`) and the texts of errors and offers (`system.ts`)                                                  |
| `src/topics/`             | Topic pages and guides: German data in `de/`, English data in `en/`, shared renderers, calculators, and the feeds and `llms-full.txt` built from the data |
| `src/lib/`                | The language register and detection, slug map, app and site URLs, page metadata, security headers, telemetry                                              |
| `public/`                 | Engraved plates (`film/`), textures of the column (`show/`), fonts, recorded app demos, printable templates, `llms.txt` files                             |
| `e2e/`                    | Smoke test                                                                                                                                                |

### The home page

- `film/` holds the opening, which is printed line by line (`opening.ts` gives it depth at the pointer),
  and the plates. `drive.ts` gives every element marked `data-p` one number,
  `--p`, for how far it has travelled through the window, and the style sheet turns that into
  everything that travels or appears. `live.ts` draws the plates of a scene marked `data-live` a second
  time in WebGL, on a net that the wind bends: cloaks, wings and sails stir, the sea rolls, and the scroll
  and the pointer decide how hard it blows. Its `LIFE` table says what is cloth or water in which plate.
  `sea.ts` is the water of the crossing: waves in perspective, drawn as an engraver's lines, out of which Poseidon
  raises the one that turns the page to ink.
- `film/dawn/` is the scene where the day breaks: Helios drives in over the ink of the night, and
  from the halo round his head engraved rays cut the night away (`rays.ts`, one WebGL shader; `sunrise.ts`
  drives it by the scroll). Without WebGL 2, and with reduced motion, the plates stand on paper.
- `show/` is the engraved column with the phone that shows the app. `gl.ts` draws it in WebGL,
  `scene.ts` is the way down it as one function of the scroll, `stations.ts` says what the phone and
  the pieces of the app do at each station, `stage.ts` how they are placed, and `sheets.ts` where they
  lie on their sheets. Without WebGL, and with reduced motion, one still picture stands in its place.
  The statue of Athena and Hermes in flight are carved in the round (`relief.ts`): their engravings lie on a net as deep
  as a depth map says, which `node scripts/depths.mjs` paints from the measures in `carved.ts`.
- `house/`, `install/` and `closing/` are the house that goes dark room by room, where the visitor
  carries an oil lamp that shows the day (`lamp.ts` draws it in WebGL, `lantern.ts` moves it), the way onto a phone,
  and the questions, the night scene and the footer with the language menu. `shell/` is the header.
- Behind the rider of the night scene lies an engraved star chart (`closing/Sky.tsx`, `closing/sky/`):
  drawn in code on canvas, turned round its pole by the scroll, with constellations of a shared home
  whose lines the scroll draws from star to star. The pointer makes a constellation draw them again.
- Night falls as cloth (`closing/dusk/`): between the questions and the rider, a star-strewn cloak
  sweeps in from the upper right corner and smooths out into her sky. It is engraved by one fragment
  shader (`cloth.ts`); `fall.ts` drives it with the scroll. Without WebGL, and with reduced motion, the
  night follows the questions directly.
- `flock/` is the swallows that go with the visitor down the whole page and become stars of that chart:
  `sim.ts` is their flight, `roosts.ts` where they are at home along the page, `survey.ts` the words
  and faces they keep clear of, and `gl.ts` draws them in WebGL from one engraving.
- `core/` is the shared frame loop and the scroll: mouse wheel and trackpad glide through
  [Lenis](https://lenis.darkroom.engineering), touch stays native, and with reduced motion Lenis is
  off.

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
- The app itself is available in German, English and Spanish.

To add a language, see [CONTRIBUTING.md](CONTRIBUTING.md).

Machine-readable files: `/llms.txt` and `/en/llms.txt` (`public/`), `/llms-full.txt` and
`/en/llms-full.txt`, `/feed.xml` and `/en/feed.xml`, plus `sitemap.xml` and `robots.txt`.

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
- [CI](.github/workflows/ci.yml) runs on every pull request and on `main`: audit, a check that the
  rota templates are up to date, lint, typecheck, unit tests, build and the smoke test.

Before opening a pull request, run
`pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e`.

## Deployment

The site is a Next.js 16 app (App Router, statically prerendered) with no database and no API
routes. `vercel.json` selects the Next.js framework preset, and `next.config.ts` sends the
Strict-Transport-Security header only when `VERCEL` is set, so a local production start over http
stays reachable. The app runs on its own origin, `app.manawg.com`; old app paths on this site
redirect there.

## Contributing

Fixes to wording, translations, facts and broken pages are welcome, and so is criticism: if a page
is unclear, slow or wrong, an issue about it helps. Keep German and English pages in step, and
describe only what the app really does today. The home page has a fixed design: copy fixes are
welcome, changes to layout or motion need an issue first. Details are in
[CONTRIBUTING.md](CONTRIBUTING.md); security problems go through [SECURITY.md](SECURITY.md).

Problems with the app itself belong in the
[app repository](https://github.com/Abuarchiv/manawg/issues/new/choose).

## License

The website is open source under the [Apache License 2.0](LICENSE), like
[the app](https://github.com/Abuarchiv/manawg). The fonts and Lenis keep their own licences, see
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). The licence does not grant rights to the name
ManaWG or its logo; forks that publish a site of their own use their own name and logo.
