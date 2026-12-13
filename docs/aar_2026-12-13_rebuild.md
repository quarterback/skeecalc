# After action record: Skeeboard rebuild, December 13, 2026

## What was asked

Rebuild the live ARM calculator into a usable skeeball rating. The post a session scorecard is the main feature. Rankings and the explainer are supporting pages. No accounts, no leaderboard hosting cost, light design with a dark companion.

## What shipped

- A post a session scorecard with five game fields, date, optional venue and optional witness. It checks every score, shows a live session rating and saves the record in the browser.
- An ARM index that averages the best 8 of the latest 20 session ratings. Fewer than 20 sessions show as provisional.
- A rankings page with region, city and name filters, reading 987 ranked players from `data/players.json`.
- A how it works page.
- A light theme and a dark theme, with a header button to switch.
- Tests for the rating math in `tests/rating.test.js`.

## Decisions

- The old formula asked players to type their own current rating and treated every result as provisional. It was replaced with a session rating taken straight from the average score.
- The scale is 25 points of average per point of rating, from 100 (7.0) to 550 (25.0). These anchors are estimates until real scores exist.
- Rankings require 20 sessions. In testing, players with 10 to 13 sessions took ranks 2 to 12, because the best 4 of 10 flatters a lucky streak.
- The record lives in localStorage so the site needs no server and costs nothing to host.
- Witnessed means a witness name was entered. The site does not verify it, and the how it works page says so.
- Dates follow AP style (Dec. 12) and numbers under 10 are spelled out in sentences.

## Follow up

- Fonts load from Fontshare. They were not rendered during testing because Fontshare could not be reached from the build environment, so check the live pages once.
- Pick the organization name and replace the wordmark in the header of each page.
- Tune the 100 and 550 anchors with real score data.

## Follow up: provenance line removed

Ron asked for the "simulated circuit" sentence to come off how-it-works.html. The paragraph now describes the rankings as covering 3,400 players across 50 cities and 13 countries, and the percentile line on the post page still reads "ranked players on the circuit". No page says the players are generated.

## Follow up: organization name

Ron chose World Alley Rollers International Organization, shortened to WARIO. The header wordmark, page titles, page description, body copy and README now use WARIO. The storage keys `skeeboard.sessions.v1` and `skeeboard.theme` keep their names so records already saved in a browser stay readable.

## Follow up: share card and meta tags

Added `assets/og-card.png` (1200 by 630) and Open Graph, Twitter card, canonical and description tags to all three pages. The image URL and canonical links are absolute and use the GitHub Pages address `https://quarterback.github.io/skeecalc/`. If the site moves to its own domain, replace that base in the head of each page. The card was drawn with Bricolage Grotesque as a stand in because Cabinet Grotesk was not reachable here.

## Follow up: name correction and layout rebuild

Ron corrected the name. The site is Skeeboard. WARIO appears only in the footer ("Skeeboard is the official site of the World Alley Rollers International Organization (WARIO)") and on the rankings page, which calls them the official WARIO rankings. The wordmark, titles, share card and meta tags went back to Skeeboard, and the canonical and share image URLs now use https://www.skeeboard.com/.

Ron also said the phone layout looked stitched and worse than the mockups. The CSS was rebuilt on one grid: 4 columns on phones, 8 from 720px and 12 from 1040px, with each block setting its own spans. Changes:

- The index number leads the page once a player has a rating, as in the mockups. With no rating the hero is hidden so the page opens on the form.
- The five scores sit in one row on every screen, with the button beside them on desktop. Score errors show under the row with the game number.
- Fields dropped from 60 to 56 pixels, borders from 3 to 2, and headings and spacing follow a fluid scale.
- The nav collapses into a Menu button on phones.
- Record rows on phones now take three lines, and the ranking filter chips scroll sideways instead of wrapping.

Checked at 390, 820 and 1280 pixels wide: no sideways overflow, no script errors, and the post, error, delete and menu flows work.

## Follow up: fonts and editorial pass

Fonts. Ron asked for the type from the mockups. The site now uses Syne 800 for the wordmark, headings, buttons and the large index number, and Inter for text and for small numbers (ratings, ranks, score boxes) because Syne's digits are hard to read at small sizes. The font files live in `assets/fonts/` with their licenses, so nothing loads from Fontshare or any other host. The share card uses the same pair.

Editorial pass, done by hand against Ron's rules (plain language, AP style, sentence case, no couplets, no explainer style headings). Prosekeep was not run, because the install was blocked by an automatic safety check. Run it from the repo if you want a tool pass.

- How it works headings are now plain nouns: Sessions, Session ratings, The index, Witnessed sessions, Rankings.
- Removed the parallel "rough night, lucky night" sentence, the filler about a long tail of smaller scenes, and the "Golf handicaps work the same way" sentence.
- ARM is spelled out once, and the rankings paragraph names WARIO as publisher.
- The post page standfirst drops the second sentence, the legend reads Scores, the empty record line no longer pairs two clauses, and the percentile line no longer says "on the circuit".
- The share card headline changed from a two sentence couplet to one plain line.

## Follow up: calculator positioning and search

Ron said "Post a session" gave no context and that the site should read as a skeeball handicap calculator, with the share card and search copy built around that.

- Home page h1 is now "Skeeball handicap calculator". The standfirst says to enter five games to rate the session and calculate the ARM skill index, a rating built like a golf handicap. The button reads "Calculate index" and the status line reads "Index calculated. This session rates 14.3." The nav label is Calculator.
- Titles and descriptions: home "Skeeball handicap calculator and skill index", rankings "Skeeball rankings by skill index", how it works "How the skeeball handicap works". Each page has a canonical link, Open Graph and Twitter tags that match.
- Added WebApplication structured data on the home page, `robots.txt` and `sitemap.xml` using https://www.skeeboard.com/.
- The share card now reads "Skeeball handicap calculator" with the skill index line under it.
- Ron should add the site in Google Search Console and submit the sitemap. That step needs his Google account.
