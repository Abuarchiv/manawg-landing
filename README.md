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

- The home page in nine languages
- Guides and calculators in German and English
- A [demo](https://manawg.com/en/demo) of the app, without an account
- The [Android app](https://manawg.com/en/android) to download

<p align="center">
  <img src=".github/readme/column.jpg" alt="The cleaning rota of the app on a phone in front of the engraved column of the home page">
</p>

## Run it locally

You need Node.js 24 and pnpm 9.

```sh
git clone https://github.com/Abuarchiv/manawg-landing.git && cd manawg-landing
corepack enable
pnpm install
pnpm dev
```

Open [localhost:3100](http://localhost:3100). It needs no configuration.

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

| You want to change      | Look in                             |
| ----------------------- | ----------------------------------- |
| Words on the home page  | `src/content/home/<language>.ts`    |
| Guides and calculators  | `src/topics/de/`, `src/topics/en/`  |
| Look and motion         | `src/components/landing/`           |
| Languages and addresses | `src/lib/locale.ts`                 |
| Legal pages             | `src/app/(de)/`, `src/app/(en)/en/` |

[How the website is built](docs/architecture.md) covers the rest, including tests and deployment.

## Contributing

Read [CONTRIBUTING.md](CONTRIBUTING.md), and open an issue before you change the layout or motion of
the home page. Report security problems [in private](SECURITY.md) and problems with the app in the
[app repository](https://github.com/Abuarchiv/manawg/issues/new/choose).

## License

[Apache-2.0](LICENSE). It does not cover the name ManaWG or its logo. Fonts and Lenis keep their
[own licences](THIRD-PARTY-NOTICES.md).
