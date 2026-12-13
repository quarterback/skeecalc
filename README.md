# Skeeboard

Skeeboard is a skeeball handicap calculator and the official site of the World Alley Rollers International Organization (WARIO). It rates players with the ARM skill index, a rating built the way golf builds a handicap. A player enters five games from one visit, the site rates the session, and the index averages their best sessions.

The site is plain HTML, CSS and JavaScript. There is no build step and no server. Host it on any static host, such as GitHub Pages.

## Pages

- `index.html` is the post a session scorecard, the index and the player's record.
- `rankings.html` lists ranked players with region, city and name filters.
- `how-it-works.html` explains the rating in plain language.

## Rating rules

The rules live in `assets/rating.js`, and `tests/rating.test.js` checks them. Run the tests with `node tests/rating.test.js`.

- A session is five games. Each game scores 0 to 900 in steps of 10.
- Every 25 points of average score adds one point of rating. An average of 100 rates 7.0 and an average of 550 rates 25.0. Ratings stop at 7.0 and 25.0.
- The index is the average rating of the best 8 of the latest 20 sessions. With fewer than 20 sessions it counts a proportional share of the best sessions and shows as provisional.
- A player needs 20 sessions to appear in the rankings.
- A session with a witness name is witnessed. Any other session is self reported. The site does not check either kind.

The 100 and 550 anchors are estimates. Change `LOW_AVERAGE` and `HIGH_AVERAGE` in `assets/rating.js` when real score data says otherwise.

## Data

A player's record is saved in their own browser under the key `skeeboard.sessions.v1`. Nothing is sent to a server.

`data/players.json` holds the ranked players the rankings page reads. It also supplies the percentile line on the scorecard page.

## Fonts

Headings use Cabinet Grotesk and body text uses Satoshi, both loaded from Fontshare in each page head. If Fontshare does not load, the pages fall back to the system font.

## Themes

The pages follow the visitor's light or dark setting. The Dark mode and Light mode button in the header overrides it and remembers the choice.

## Deploy

In the repository settings on GitHub, open Pages and publish from the main branch. Every commit to main goes live.

## License

MIT License
