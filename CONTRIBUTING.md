# Contributing to the ManaWG website

Thanks for helping. Fixes to wording, translations, broken links and page bugs are welcome, in
English or German. This repository is the website [manawg.com](https://manawg.com) only. Problems
with the app itself belong in the [app repository](https://github.com/Abuarchiv/manawg/issues/new/choose).

## Before you start

- **Small fixes** (typos, a wrong fact, a broken link): open a pull request directly.
- **New pages or larger changes:** open an issue first and agree on the approach.
- **Security problems:** see [SECURITY.md](SECURITY.md), never a public issue.

By participating you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Run it locally

You need Node.js 24 and pnpm 9.

```sh
git clone https://github.com/<you>/manawg-landing.git   # your fork
cd manawg-landing
corepack enable
pnpm install
pnpm dev                                                 # http://localhost:3100
```

## Rules for changes

- **German and English together.** A page that exists in German and English changes in both. German
  pages live in `src/topics/de/` and `src/app/(de)/`, English in `src/topics/en/` and
  `src/app/(en)/en/`. The other seven languages have the home page only.
- **Facts must match the app.** Describe only what ManaWG really does today. If you are unsure,
  check the app repository.
- **Legal pages.** The German imprint, privacy policy and terms are the binding versions. Changes
  to them need an issue first; the English pages translate them.
- **Home page design.** The layout, the plates, the motion and the type of the home page follow a
  fixed design. Copy fixes are welcome; changes to layout or motion need an issue first.
- **Copy.** Texts of the home page live in `src/content/home/<locale>.ts`, one file per language.
  They use no en dash or em dash, and the unit tests check lengths and completeness.

## Add a language

The home page can be offered in any language; the guides, calculators, demo and legal pages stay in
German and English. A native speaker's review is the best contribution. The steps:

1. Add the language to `LANGUAGES` in `src/lib/locale.ts`: its name in itself, the `<html lang>`
   value, the full BCP 47 tag, and the `og:locale`. If `public/app-demo/` has the demo in
   that language, add it to `DEMO_LOCALES` too.
2. Copy `src/content/home/en.ts` to `src/content/home/<locale>.ts` and translate every string. The
   exported constant is named after the language code, as in `export const pl: HomeCopy`. Keep the
   limits checked by `home.test.ts`: at most 16 characters to a line of the title and 9 to a line of
   the finale, because they are set large, 62 for `meta.title` and 165 for `meta.description`.
3. Register the file in `src/content/home/index.ts`.
4. Add the texts of the 404 page, the error page and the language offer to `src/content/system.ts`.
   The offer is written in the language it offers.
5. Add the preview picture `public/og-<locale>.jpg` (1200 x 630 pixels) next to the others.
6. Run `pnpm typecheck && pnpm test`. The type checker names every register that still lacks the
   language. The address `/<locale>`, `hreflang`, the sitemap, the language menu in the footer, the
   redirect for visitors and the 404 page follow from the register without further changes, and
   `pnpm test:e2e` checks them.

## Add or change a guide

1. Write the German page in the file of its kind in `src/topics/de/` (`topics.ts` for product and
   comparison pages, `guides-money.ts`, `guides-home.ts` or `guides-moving.ts` for guides,
   `answers.ts`, `open-source.ts` or `ai-assistant.ts` for the pages on those subjects) and the English
   page in the same file of `src/topics/en/`.
2. Map the slugs in `TOPIC_SLUG_EN` in `src/lib/locale.ts`, and place the German slug in a group in
   `src/topics/groups.ts`.
3. List the page in `public/llms.txt` and `public/en/llms.txt`; a unit test fails when a topic is
   missing there.
4. Give a legal or financial claim its `sources` and set `updated` to the date of the change; the
   sitemap and the feeds read it.

## Before you open the pull request

```sh
pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm test:e2e
```

`pnpm test:e2e` serves the build on port 3200 and needs Chromium once
(`pnpm exec playwright install chromium`). If a dev server runs, build into another folder with
`NEXT_DIST_DIR=.next-check pnpm build`, run `NEXT_DIST_DIR=.next-check pnpm test:e2e`, and delete the
folder afterwards. `pnpm format` fixes formatting. After changing the printable cleaning rotas
(`scripts/build-rota-templates.mts`), run `pnpm templates` and commit the PDFs it changes.

Describe what changed and why, and link the issue if there is one. Keep a pull request to one
topic.

## Licence

By contributing you agree that your contribution is licensed under the
[Apache License 2.0](LICENSE), like the rest of the repository.
