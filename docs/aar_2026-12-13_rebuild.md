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
