<p align="center">
  <a href="https://manawg.com/en"><img src=".github/readme/home.jpg" alt="Home page: the title Free app for shared flats and the button Create a flat, between green line engravings of a house, a winged horse, a ship and a procession on white"></a>
</p>

<h1 align="center">ManaWG website</h1>

<p align="center">
  The source of <a href="https://manawg.com">manawg.com</a>, the website of the free, open-source app for shared flats.<br>
  Looking for the app itself? It lives in <a href="https://github.com/Abuarchiv/manawg">Abuarchiv/manawg</a>.
</p>

<p align="center">
  <a href="https://manawg.com/en"><strong>Visit the site</strong></a> ·
  <a href="#run-it-locally">Run it locally</a> ·
  <a href="docs/architecture.md">How it is built</a> ·
  <a href="CONTRIBUTING.md">Contribute</a>
</p>

<p align="center">
  <a href="https://github.com/Abuarchiv/manawg-landing/actions/workflows/ci.yml"><img src="https://github.com/Abuarchiv/manawg-landing/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-Apache--2.0-blue.svg" alt="License: Apache-2.0"></a>
</p>

## What is on the site

- **A home page in nine languages.** It explains the app beside green line engravings, and
  a column drawn in WebGL shows six parts of the app as you scroll.
- **Guides and calculators** in German and English, from splitting the rent to a cleaning rota you
  can print.
- **A demo** of the app that runs in the browser without an account.
- **[The Android app](https://manawg.com/en/android)** to download, with the steps to install it.
- **Legal pages** in German, with English translations.

<p align="center">
  <img src=".github/readme/column.jpg" alt="The cleaning rota of the app on a phone in front of the engraved column of the home page">
</p>

It is a statically rendered Next.js 16 site with no database and no API routes.

## Run it locally

You need Node.js 24 and pnpm 9.

```sh
git clone https://github.com/Abuarchiv/manawg-landing.git && cd manawg-landing
corepack enable
pnpm install
pnpm dev
```

Then open [localhost:3100](http://localhost:3100). No configuration is needed, and on localhost
the site sends nothing to analytics or error tracking.

| Command                    | What it does                                                                                                                         |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `pnpm dev`                 | dev server on port 3100                                                                                                              |
| `pnpm build`, `pnpm start` | production build, and serving it                                                                                                     |
| `pnpm lint`, `pnpm format` | Biome check, and fixing the format                                                                                                   |
| `pnpm typecheck`           | TypeScript                                                                                                                           |
| `pnpm test`                | unit tests                                                                                                                           |
| `pnpm test:e2e`            | smoke test of the production build in Chromium, desktop and phone; build first, and run `pnpm exec playwright install chromium` once |
| `pnpm templates`           | rebuilds the printable cleaning rotas in `public/vorlagen/`                                                                          |

<details>
<summary>Optional environment variables</summary>

| Variable                  | Effect                                                                                     |
| ------------------------- | ------------------------------------------------------------------------------------------ |
| `NEXT_PUBLIC_APP_URL`     | public origin for canonical links, the sitemap and structured data; leave it unset locally |
| `NEXT_PUBLIC_POSTHOG_KEY` | sends cookieless page views and clicks on app and demo links to PostHog Cloud EU           |
| `NEXT_PUBLIC_SENTRY_DSN`  | loads the Sentry browser SDK when the first error happens                                  |
| `NEXT_DIST_DIR`           | build folder instead of `.next`, for a check beside a running dev server                   |

</details>

## Find your way around

| You want to change                     | Look in                                                      |
| -------------------------------------- | ------------------------------------------------------------ |
| Words on the home page                 | `src/content/home/<language>.ts`                             |
| A guide, comparison or calculator page | `src/topics/de/` and `src/topics/en/`                        |
| The look or motion of the home page    | `src/components/landing/`                                    |
| Languages, addresses and redirects     | `src/lib/locale.ts`, `src/lib/language.ts`, `next.config.ts` |
| Legal pages                            | `src/app/(de)/` and `src/app/(en)/en/`                       |

[How the website is built](docs/architecture.md) explains the rest: the full layout, the home page,
the language rules, tests, CI and deployment.

## Contributing

Better wording, translations, corrected facts and fixes for broken pages are welcome. If a page is
unclear, slow or wrong, an issue already helps.

- Change German and English pages together.
- Describe only what the app does today.
- The home page has a fixed design. Open an issue before you change its layout or motion.

[CONTRIBUTING.md](CONTRIBUTING.md) has the details and the steps for a new language. Please report
security problems [privately](SECURITY.md), and problems with the app in the
[app repository](https://github.com/Abuarchiv/manawg/issues/new/choose).

## License

[Apache License 2.0](LICENSE). The fonts and Lenis keep their own licences, see
[THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md). The licence does not cover the name ManaWG or its
logo; a fork that you publish needs its own.
