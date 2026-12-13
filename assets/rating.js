/* ARM rating math and the saved record. Plain script, no build step. */
(function (root) {
  var LOW_AVERAGE = 100;   // an average of 100 per game rates 7.0
  var HIGH_AVERAGE = 550;  // an average of 550 per game rates 25.0
  var MIN_RATING = 7;
  var MAX_RATING = 25;
  var WINDOW = 20;         // latest sessions considered
  var BEST = 8;            // best sessions counted when the window is full
  var STORAGE_KEY = 'skeeboard.sessions.v1';

  function ratingForAverage(average) {
    var raw = MIN_RATING + (average - LOW_AVERAGE) * (MAX_RATING - MIN_RATING) / (HIGH_AVERAGE - LOW_AVERAGE);
    return Math.max(MIN_RATING, Math.min(MAX_RATING, raw));
  }

  function sessionAverage(games) {
    var total = 0;
    for (var i = 0; i < games.length; i++) total += games[i];
    return total / games.length;
  }

  function sessionRating(session) {
    return ratingForAverage(sessionAverage(session.games));
  }

  function newestFirst(a, b) {
    if (a.date !== b.date) return a.date < b.date ? 1 : -1;
    return (b.createdAt || 0) - (a.createdAt || 0);
  }

  // Returns { index, used, counted, provisional, sorted } for a list of sessions.
  function computeIndex(sessions) {
    var sorted = sessions.slice().sort(newestFirst);
    var recent = sorted.slice(0, WINDOW);
    var n = recent.length;
    if (n === 0) return { index: null, used: 0, counted: {}, provisional: true, sorted: sorted };
    var k = n >= WINDOW ? BEST : Math.max(1, Math.round(n * BEST / WINDOW));
    var rated = recent.map(function (s) { return { id: s.id, rating: sessionRating(s) }; });
    var best = rated.slice().sort(function (a, b) { return b.rating - a.rating; }).slice(0, k);
    var sum = 0, counted = {};
    best.forEach(function (b) { sum += b.rating; counted[b.id] = true; });
    return { index: sum / k, used: n, counted: counted, provisional: n < WINDOW, sorted: sorted };
  }

  // Returns an error message, or '' when the score is valid.
  function checkScore(text, gameNumber) {
    var value = String(text).trim();
    if (value === '') return 'Enter a score for game ' + gameNumber + '.';
    if (!/^\d+$/.test(value)) return 'Use numbers only, like 270.';
    var n = parseInt(value, 10);
    if (n > 900) return 'Scores top out at 900.';
    if (n % 10 !== 0) return 'Scores end in 0, like 270.';
    return '';
  }

  function loadSessions() {
    try {
      var raw = root.localStorage.getItem(STORAGE_KEY);
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }

  function saveSessions(list) {
    try { root.localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); return true; }
    catch (e) { return false; }
  }

  var MONTHS = ['Jan.', 'Feb.', 'March', 'April', 'May', 'June', 'July', 'Aug.', 'Sept.', 'Oct.', 'Nov.', 'Dec.'];
  // AP style date, like "Dec. 12". Input is YYYY-MM-DD.
  function apDate(iso) {
    var p = String(iso).split('-');
    if (p.length !== 3) return iso;
    return MONTHS[parseInt(p[1], 10) - 1] + ' ' + parseInt(p[2], 10);
  }

  var WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  // AP style: spell out one through nine, use numerals from 10 up.
  function apNumber(n) { return n >= 0 && n < 10 ? WORDS[n] : String(n); }

  root.Skee = {
    ratingForAverage: ratingForAverage,
    sessionAverage: sessionAverage,
    sessionRating: sessionRating,
    computeIndex: computeIndex,
    checkScore: checkScore,
    loadSessions: loadSessions,
    saveSessions: saveSessions,
    apDate: apDate,
    apNumber: apNumber,
    WINDOW: WINDOW,
    BEST: BEST
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Skee;
})(typeof window !== 'undefined' ? window : globalThis);
