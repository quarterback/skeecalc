(function () {
  var form = document.getElementById('scorecard');
  var inputs = [1, 2, 3, 4, 5].map(function (n) { return document.getElementById('g' + n); });
  var errors = [1, 2, 3, 4, 5].map(function (n) { return document.getElementById('e' + n); });
  var dateInput = document.getElementById('date');
  var dateError = document.getElementById('edate');
  var venueInput = document.getElementById('venue');
  var witnessInput = document.getElementById('witness');
  var preview = document.getElementById('preview');
  var statusEl = document.getElementById('status');
  var hero = document.getElementById('hero');
  var indexNumber = document.getElementById('index-number');
  var indexNote = document.getElementById('index-note');
  var indexRank = document.getElementById('index-rank');
  var recordList = document.getElementById('record-list');
  var recordEmpty = document.getElementById('record-empty');
  var storedNote = document.getElementById('stored-note');
  var allBtn = document.getElementById('all-sessions');
  var showAll = false;

  var sessions = Skee.loadSessions();
  var lastDeleted = null;
  var rankedIndexes = null;

  function todayIso() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return d.getFullYear() + '-' + m + '-' + day;
  }
  dateInput.value = todayIso();
  dateInput.max = todayIso();

  function setError(input, el, message) {
    el.textContent = message;
    if (message) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
  }

  function liveGames() {
    var games = [];
    for (var i = 0; i < inputs.length; i++) {
      if (Skee.checkScore(inputs[i].value, i + 1) !== '') return null;
      games.push(parseInt(inputs[i].value, 10));
    }
    return games;
  }

  function updatePreview() {
    var games = liveGames();
    if (!games) { preview.textContent = ''; return; }
    var avg = Skee.sessionAverage(games);
    preview.innerHTML = '';
    preview.appendChild(document.createTextNode('Average of ' + Math.round(avg) + ' per game. This session rates '));
    var strong = document.createElement('strong');
    strong.textContent = Skee.ratingForAverage(avg).toFixed(1);
    preview.appendChild(strong);
    preview.appendChild(document.createTextNode('.'));
  }

  function renderIndex() {
    var result = Skee.computeIndex(sessions);
    if (result.index === null) {
      hero.hidden = true;
      indexNumber.textContent = '';
      return result;
    }
    hero.hidden = false;
    indexNumber.textContent = result.index.toFixed(1);
    indexNumber.className = 'index-number';
    if (result.provisional) {
      var need = Skee.WINDOW - result.used;
      indexNote.textContent = 'Provisional, based on ' + Skee.apNumber(result.used) + ' ' + (result.used === 1 ? 'session' : 'sessions') +
        '. Add ' + Skee.apNumber(need) + ' more to qualify for the rankings.';
      indexRank.textContent = '';
    } else {
      indexNote.textContent = 'Counts your best ' + Skee.apNumber(Skee.BEST) + ' of your latest ' + Skee.WINDOW + ' sessions.';
      renderRank(result.index);
    }
    return result;
  }

  function renderRank(index) {
    indexRank.textContent = '';
    function show() {
      if (!rankedIndexes || !rankedIndexes.length) return;
      var below = rankedIndexes.filter(function (v) { return v < index; }).length;
      var pct = Math.round(100 * below / rankedIndexes.length);
      indexRank.textContent = 'Higher than ' + pct + '% of the ' + rankedIndexes.length + ' ranked players.';
    }
    if (rankedIndexes) { show(); return; }
    fetch('data/players.json').then(function (r) { return r.json(); }).then(function (data) {
      rankedIndexes = data.players.map(function (p) { return p.index; });
      show();
    }).catch(function () {});
  }

  function renderRecord(result) {
    recordList.innerHTML = '';
    var has = result.sorted.length > 0;
    recordEmpty.hidden = has;
    storedNote.hidden = !has;
    var visibleSessions = showAll ? result.sorted : result.sorted.slice(0, Skee.WINDOW);
    allBtn.hidden = result.sorted.length <= Skee.WINDOW;
    allBtn.textContent = showAll ? 'Show latest ' + Skee.WINDOW + ' only' : 'Show all ' + result.sorted.length + ' sessions';
    visibleSessions.forEach(function (s) {
      var rating = Skee.sessionRating(s);
      var avg = Math.round(Skee.sessionAverage(s.games));
      var li = document.createElement('li');
      li.className = 'row' + (result.counted[s.id] ? ' counts' : '');

      var when = document.createElement('span');
      when.className = 'when';
      when.textContent = Skee.apDate(s.date);

      var where = document.createElement('span');
      where.className = 'where';
      where.textContent = s.venue || 'Venue not listed';
      var meta = document.createElement('span');
      meta.className = 'meta';
      meta.textContent = 'Average ' + avg + ' per game' + (result.counted[s.id] ? '. Counts toward your index.' : '');
      where.appendChild(meta);

      var barCell = document.createElement('span');
      barCell.className = 'bar-cell';
      var bar = document.createElement('span');
      bar.className = 'bar';
      bar.setAttribute('aria-hidden', 'true');
      bar.style.width = Math.round(100 * (rating - 7) / 18) + '%';
      bar.style.minWidth = '12px';
      var rate = document.createElement('span');
      rate.className = 'rate';
      rate.textContent = rating.toFixed(1);
      barCell.appendChild(bar);
      barCell.appendChild(rate);

      var tags = document.createElement('span');
      tags.className = 'tags';
      var tag = document.createElement('span');
      if (s.witness) { tag.className = 'tag witnessed'; tag.textContent = 'Witnessed'; }
      else { tag.className = 'tag self'; tag.textContent = 'Self reported'; }
      tags.appendChild(tag);

      var remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'link-button remove';
      remove.textContent = 'Delete';
      remove.setAttribute('aria-label', 'Delete the session from ' + Skee.apDate(s.date));
      remove.addEventListener('click', function () { deleteSession(s.id); });

      li.appendChild(when); li.appendChild(where); li.appendChild(barCell); li.appendChild(tags); li.appendChild(remove);
      recordList.appendChild(li);
    });
  }

  function refresh() { renderRecord(renderIndex()); }

  function say(message, undo) {
    statusEl.textContent = message;
    if (undo) {
      var btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'link-button'; btn.textContent = 'Undo';
      btn.addEventListener('click', function () {
        if (!lastDeleted) return;
        sessions.push(lastDeleted); lastDeleted = null;
        Skee.saveSessions(sessions); refresh(); say('Session restored.');
      });
      statusEl.appendChild(document.createTextNode(' '));
      statusEl.appendChild(btn);
    }
  }

  function deleteSession(id) {
    var keep = [];
    sessions.forEach(function (s) { if (s.id === id) lastDeleted = s; else keep.push(s); });
    sessions = keep;
    Skee.saveSessions(sessions);
    refresh();
    say('Session deleted.', true);
  }

  inputs.forEach(function (input, i) {
    input.addEventListener('input', function () {
      if (input.getAttribute('aria-invalid')) setError(input, errors[i], '');
      updatePreview();
    });
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    var firstBad = null;
    inputs.forEach(function (input, i) {
      var message = Skee.checkScore(input.value, i + 1);
      if (message && message.indexOf('Enter a score') !== 0) message = 'Game ' + (i + 1) + '. ' + message;
      setError(input, errors[i], message);
      if (message && !firstBad) firstBad = input;
    });
    var dateMessage = '';
    if (!dateInput.value) dateMessage = 'Choose the date you played.';
    else if (dateInput.value > todayIso()) dateMessage = 'Choose today or an earlier date.';
    setError(dateInput, dateError, dateMessage);
    if (dateMessage && !firstBad) firstBad = dateInput;
    if (firstBad) { firstBad.focus(); statusEl.textContent = 'Fix the highlighted fields and calculate again.'; return; }

    var session = {
      id: String(Date.now()) + Math.random().toString(36).slice(2, 6),
      date: dateInput.value,
      venue: venueInput.value.trim(),
      witness: witnessInput.value.trim(),
      games: inputs.map(function (i) { return parseInt(i.value, 10); }),
      createdAt: Date.now()
    };
    sessions.push(session);
    var saved = Skee.saveSessions(sessions);
    inputs.forEach(function (i) { i.value = ''; });
    venueInput.value = ''; witnessInput.value = '';
    preview.textContent = '';
    var result = Skee.computeIndex(sessions);
    refresh();
    say(saved
      ? 'Index calculated. This session rates ' + Skee.sessionRating(session).toFixed(1) + '.'
      : 'This session rates ' + Skee.sessionRating(session).toFixed(1) + ', but this browser would not save it.');
    statusEl.focus();
    void result;
  });

  allBtn.addEventListener('click', function () { showAll = !showAll; refresh(); });

  refresh();
})();
