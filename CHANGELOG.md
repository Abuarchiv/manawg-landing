# Changelog

## [Unreleased]

- Redesign the home page as an art page: green line engravings on white with black type (Newsreader for titles, Inter for text). It opens on engraved motifs along the edges of the window, then runs six plates driven by the scroll, an engraved column in WebGL that shows real pieces of the app, the way onto a phone, the questions answered by a sphinx and a night scene with the footer. Without WebGL, and with reduced motion, the column is one still picture. The earlier canvas scenes, the phone film and the hero demo are gone.
- Serve the home page in nine languages (German, English, Spanish, French, Italian, Dutch, Polish, Portuguese and Turkish) from one register, `src/lib/locale.ts`. A German address sends a visitor whose system prefers another language to that language once, and crawlers keep the address they asked for. Elsewhere the page offers the visitor's language instead, and the language menu in the footer stores the choice. Guides, calculators, the demo and the legal pages stay in German and English.
- Rewrite the smoke test around the language register and the new home page, and bring the README, CONTRIBUTING, third-party notices and `llms.txt` up to date, including how to add a language.
- Add a section on splitting the first shared purchase to the Anmeldung guides, with links to shared expenses and the demo, and drop the wording that the main tenant must issue the move-in confirmation in person (German and English).
- Answer the flatmate notice question first, add a day-by-day cost example for an agreed move-out, and link the guide from the move-out checklist and the house rules (German and English).
- Add a German guest post by SaveSpace on storing your things between semesters or before a semester abroad, labelled as a guest post with a sponsored link.
- Add FAQ answers for a login code that does not arrive and an expired invite link (German and English).
- Clarify how flat shares can split utility costs in the German and English guides.
