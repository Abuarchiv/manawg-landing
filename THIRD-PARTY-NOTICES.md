# Third-party notices

The ManaWG website is licensed under the [Apache License 2.0](LICENSE). The components below are
included in this repository or in the pages it serves under their own licences. Other dependencies
installed by pnpm keep their own licence files in their packages.

## Fonts

Newsreader (titles) and Mona Sans (running text and labels) are licensed under the SIL Open Font
License 1.1. They come from the packages `@fontsource-variable/newsreader`,
`@fontsource-variable/mona-sans` and `@fontsource/mona-sans`.

- **On the site.** The Latin files in [public/fonts/](public/fonts/) are served by the site:
  Newsreader is cut down to the weights it uses, Mona Sans is unchanged. The letters beyond Western
  Europe (Polish, Turkish) come from the Latin Extended files of the packages, which the build
  bundles.
- **In pictures and files.** A static cut of Newsreader in `src/topics/newsreader.woff` and one of
  Mona Sans draw the share images of the topic pages and the cleaning rota templates in
  `public/vorlagen/`. The PDF files embed the letters they use.
- **In the demo.** The app on the demo page brings its own copies in `public/app-demo/_next/`.

| Font       | Copyright                                                                                                          | Licence text                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| Newsreader | Copyright 2020 The Newsreader Project Authors (https://github.com/productiontype/Newsreader)                       | [Newsreader-OFL.txt](licenses/Newsreader-OFL.txt) |
| Mona Sans  | Copyright 2022 The Mona Sans Project Authors (https://github.com/github/mona-sans), with Reserved Font Name "Mona" | [Mona-Sans-OFL.txt](licenses/Mona-Sans-OFL.txt)   |

## Pictures

The Android robot on the button for the Android app (`src/components/apps/AppBadges.tsx`) is
reproduced from work created and shared by Google and used according to terms described in the
[Creative Commons 3.0 Attribution License](https://creativecommons.org/licenses/by/3.0/). Android is
a trademark of Google LLC. iPhone and Safari are trademarks of Apple Inc.

## Code in the pages

| Package                                     | Used for                                                     | Licence | Licence text                            |
| ------------------------------------------- | ------------------------------------------------------------ | ------- | --------------------------------------- |
| [Lenis](https://lenis.darkroom.engineering) | Smooth scrolling of the home page (mouse wheel and trackpad) | MIT     | [Lenis-MIT.txt](licenses/Lenis-MIT.txt) |

The demo in `public/app-demo/` is a build of the [ManaWG app](https://github.com/Abuarchiv/manawg), whose
[third-party notices](https://github.com/Abuarchiv/manawg/blob/main/THIRD-PARTY-NOTICES.md) apply to it.
