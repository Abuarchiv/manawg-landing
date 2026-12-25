# Third-party notices

The ManaWG website is licensed under the [Apache License 2.0](LICENSE). The components below are
included in this repository or in the pages it serves under their own licences. Other dependencies
installed by pnpm keep their own licence files in their packages.

## Fonts

Newsreader (titles), Inter (running text) and Mona Sans (demo) are licensed under the SIL
Open Font License 1.1.

- **Newsreader and Inter.** The Latin files in [public/fonts/](public/fonts/) are served by the
  site, cut down to the weights it uses. The letters beyond Western Europe (Polish, Turkish) come from the Latin Extended files of the
  packages `@fontsource-variable/newsreader` and `@fontsource-variable/inter`, which the build
  bundles. A static cut of Newsreader in `src/topics/newsreader.woff` draws the
  titles of the share images of the topic pages.
- **Mona Sans.** The app on the demo page uses it, from the files its build puts in
  `public/app-demo/_next/`, together with a file of Newsreader.

| Font       | Copyright                                                                                                          | Licence text                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------- |
| Newsreader | Copyright 2020 The Newsreader Project Authors (https://github.com/productiontype/Newsreader)                       | [Newsreader-OFL.txt](licenses/Newsreader-OFL.txt) |
| Inter      | Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter)                                           | [Inter-OFL.txt](licenses/Inter-OFL.txt)           |
| Mona Sans  | Copyright 2022 The Mona Sans Project Authors (https://github.com/github/mona-sans), with Reserved Font Name "Mona" | [Mona-Sans-OFL.txt](licenses/Mona-Sans-OFL.txt)   |

## Code in the pages

| Package                                     | Used for                                                     | Licence | Licence text                            |
| ------------------------------------------- | ------------------------------------------------------------ | ------- | --------------------------------------- |
| [Lenis](https://lenis.darkroom.engineering) | Smooth scrolling of the home page (mouse wheel and trackpad) | MIT     | [Lenis-MIT.txt](licenses/Lenis-MIT.txt) |

The demo in `public/app-demo/` is a build of the [ManaWG app](https://github.com/Abuarchiv/manawg), whose
[third-party notices](https://github.com/Abuarchiv/manawg/blob/main/THIRD-PARTY-NOTICES.md) apply to it.
