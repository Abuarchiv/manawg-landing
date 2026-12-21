# Third-party notices

The ManaWG website is licensed under the [Apache License 2.0](LICENSE). The components below are
included in this repository or in the pages it serves under their own licences. Other dependencies
installed by pnpm keep their own licence files in their packages.

## Fonts

Newsreader (titles), Inter (running text), Inter Tight and JetBrains Mono are licensed under the SIL
Open Font License 1.1.

- **Newsreader and Inter.** The Latin files in [public/fonts/](public/fonts/) are served by the
  site, cut down to the weights it uses. The letters beyond Western Europe (Polish, Turkish) come from the Latin Extended files of the
  packages `@fontsource-variable/newsreader` and `@fontsource-variable/inter`, which the build
  bundles. A static cut of Newsreader in `src/topics/newsreader.woff` draws the
  titles of the share images of the topic pages.
- **Inter Tight and JetBrains Mono.** The recorded app on the demo page uses them, from the Latin files in
  [public/fonts/](public/fonts/).

| Font           | Copyright                                                                                      | Licence text                                              |
| -------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| Newsreader     | Copyright 2020 The Newsreader Project Authors (https://github.com/productiontype/Newsreader)   | [Newsreader-OFL.txt](licenses/Newsreader-OFL.txt)         |
| Inter          | Copyright 2016 The Inter Project Authors (https://github.com/rsms/inter)                       | [Inter-OFL.txt](licenses/Inter-OFL.txt)                   |
| Inter Tight    | Copyright 2022 The Inter Project Authors (https://github.com/rsms/inter-tight)                 | [Inter-Tight-OFL.txt](licenses/Inter-Tight-OFL.txt)       |
| JetBrains Mono | Copyright 2020 The JetBrains Mono Project Authors (https://github.com/JetBrains/JetBrainsMono) | [JetBrains-Mono-OFL.txt](licenses/JetBrains-Mono-OFL.txt) |

## Code in the pages

| Package                                     | Used for                                                     | Licence | Licence text                            |
| ------------------------------------------- | ------------------------------------------------------------ | ------- | --------------------------------------- |
| [Lenis](https://lenis.darkroom.engineering) | Smooth scrolling of the home page (mouse wheel and trackpad) | MIT     | [Lenis-MIT.txt](licenses/Lenis-MIT.txt) |
