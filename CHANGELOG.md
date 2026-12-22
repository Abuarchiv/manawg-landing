# Changelog

## [Unreleased]

- Keep the colours of the pages in Safari 27.3. Its Adaptive Dark Mode turns a light page dark on a dark system unless the page says `color-scheme: only light`, so it says so now.
- Go through every text page and correct what the app does not do: when it reminds of a chore, how an expense can be split, when a supply goes on the shopping list and when the statement comes. Filler sentences, repeated tables and sections that said the same twice are gone.
- Shorten the footer of the text pages to three lists. The guides are listed on their own page, which it links.
- Set the titles beside the column in one size, print the ship and the sandal darker, and let the way down the column end on the monthly statement.
- Put the legal links on the demo page, and fit it to phones 320 px wide.

- Say plainly what the app does. Every title and sentence of the home page is written anew in all nine languages, without wordplay, and the phone shows an ordinary flat with ordinary shopping. The preview pictures carry the new title.
- Set the titles of the home page like sentences instead of in capitals. Only the first and the last one stay in capitals.
- Give the home page one course, and make it 45 percent shorter. It stays day from the opening to the questions; then Nyx draws the night up, once. The app comes right after the table of the gods, the ship and the house are one large plate each, and every title and sentence is there as soon as it is in the window.
- Cut the questions to three, with plain answers beside an engraved drinking cup.
- Engrave the back of the phone with a guilloche that turns with it, draw the clouds of the column aside for the words instead of cutting them, and write those words as whole sentences.
- Show the plates of the text pages whole and in full size, give more guides a plate of their own subject, and set a second, large plate into every long guide. The trees on two of them end in whole twigs.
- Lower the resolution of the scenes on machines that need more than a tenth of a second for a frame. Such frames were left out of the count until now, so the slowest machines never got any help.
- Make the 404 page a labyrinth with the thread that leads out of it, as high as the window.
- Lay the offer of another language on the plate of a text page, where it covers no line of the text.
- Lay the three ways onto a home screen side by side under the winged sandal, with the button and the code at the top.
- Let the fixed button rest while a title passes under it on a phone, and close the hairline under the column on displays with three pixels to one.
- Let Nyx draw the night up over the page. She rises from under the questions, as wide as the window, with a star-strewn cloth in both hands, and the footer lies in its ink.
- Carve Athena on the column in the round. She turns while the page is scrolled past her, and the engraved shadow on her cloak and shield moves with the light.
- Bring the engravings of the home page to life. Cloaks, hair, wings and sails stir in the wind, the waves roll under the ship and the ladder of the gods swings. Scrolling makes a gust, the pointer pushes the lines aside, and when nobody stirs the wind lies down. The pictures stay as they were without WebGL and with reduced motion.
- Print the opening of the home page outwards from its title, line by line like a plate coming off the press. The motifs shift after the pointer, the near ones more than the far ones, and part like a curtain when the page is scrolled.
- Stage the app as a film that the scroll plays. One phone falls past the statue and stays in the picture down the whole column: its screens change, and at each station one thing comes straight out of the display: the balance, the shopping list ticked off line by line, the notes, the Saturday with its date. The cleaning rota goes round the column from phone to phone. Nothing flies past in front of the app. The screens of the app appear in German, English and Spanish, among them fixed costs, supplies, the chat and the settled balance.
- Move the column up to directly after the table of the gods, so the app is on stage three screens into the page instead of nine, and mention fixed costs and the chat in its words.
- Set the opening of the home page in under a second, and let no waiting picture show as a broken one. The arrow comes from behind the button instead of across the words.
- Redraw the bead moulding of the column and the Greek key of the footer band exactly. The words roll as fast as the page scrolls.
- With reduced motion a phone shows the whole house and the column runs out into the white. Headings keep a readable size when the page is zoomed, and the QR code keeps its light ground in forced colours.
- Keep the title of the column in two rows in every language but Turkish, and correct a Polish preposition.
- Give the form fields of the calculators a visible border, the lists of the privacy policy the size of its text, and the skip link its own ground.

- Carve the plain stone of the column: a Greek key, hanging leaves and a row of flowers on the capital, the key and the leaves again on its foot. The words beside the column stay as long as the station they describe.
- Keep "Settle Up" on one line.
- Let the demo page scroll when the window is low or zoomed in, and keep the green ground when the home page is printed.
- Set the demo page on the green of the site, with the engraved house beside the phone, and let its sample calendar follow the current week and month instead of standing still in October 2026.
- Let the app in the demo scroll by wheel and by touch, show the pointer over it and return the keyboard to the button that opened a sheet.
- Load the plates of the home page in the size a phone shows, after the opening has arrived. Text pages have header, main and footer as landmarks; the home page reads at 400 percent zoom, and buttons keep their outline in high contrast.
- Keep "e-mail" on one line in every language, bind one-letter words in Polish to the next word, and set a long closing title in two rows between the sprigs.
- Put a calculator that opens its page above the table of contents. The rent calculator counts areas in tenths of a square metre as it shows them and announces its result; the English calculators accept "€225.00".
- Mark commands and addresses in the self-hosting guides as code, keep the first column of a table in view when it scrolls on a phone, and shorten page titles that search results cut off.
- Redesign the home page as an art page: green line engravings on white with black type (Newsreader for titles, Inter for text). It opens on engraved motifs along the edges of the window, then runs six plates driven by the scroll, an engraved column in WebGL that shows real pieces of the app, the way onto a phone, the questions answered by a sphinx and a night scene with the footer. Without WebGL, and with reduced motion, the column is one still picture. The earlier canvas scenes, the phone film and the hero demo are gone.
- Give the guide index, the calculators, the legal pages and the 404 page the look of the home page: a plate beside every group of guides, one head and one green footer with the frieze, and results in the same column as the form.
- Close the gaps in the scroll of the home page: no empty green between the calendar and the statement, no standstill in the house scene, words that roll in one go, and copy that stays clear of the column on small phones, tablets and very wide windows. Turning the phone or resizing the window keeps the place on the page.
- Halve the weight of the two typefaces and correct the wording of the home page in all nine languages.
- Serve the home page in nine languages (German, English, Spanish, French, Italian, Dutch, Polish, Portuguese and Turkish) from one register, `src/lib/locale.ts`. A German address sends a visitor whose system prefers another language to that language once, and crawlers keep the address they asked for. Elsewhere the page offers the visitor's language instead, and the language menu in the footer stores the choice. Guides, calculators, the demo and the legal pages stay in German and English.
- Rewrite the smoke test around the language register and the new home page, and bring the README, CONTRIBUTING, third-party notices and `llms.txt` up to date, including how to add a language.
- Add a section on splitting the first shared purchase to the Anmeldung guides, with links to shared expenses and the demo, and drop the wording that the main tenant must issue the move-in confirmation in person (German and English).
- Answer the flatmate notice question first, add a day-by-day cost example for an agreed move-out, and link the guide from the move-out checklist and the house rules (German and English).
- Add a German guest post by SaveSpace on storing your things between semesters or before a semester abroad, labelled as a guest post with a sponsored link.
- Add FAQ answers for a login code that does not arrive and an expired invite link (German and English).
- Clarify how flat shares can split utility costs in the German and English guides.
