(function () {
  var PAGE = 50;
  var REGIONS = [
    { id: 'world', label: 'World', codes: null },
    { id: 'us', label: 'United States', codes: ['US'] },
    { id: 'americas', label: 'Rest of the Americas', codes: ['CA', 'MX', 'BR'] },
    { id: 'europe', label: 'Europe', codes: ['GB', 'DE', 'FI', 'SE', 'NL'] },
    { id: 'apac', label: 'Asia Pacific', codes: ['JP', 'AU', 'PH', 'KR'] }
  ];
  var COUNTRY = { US: 'United States', CA: 'Canada', MX: 'Mexico', BR: 'Brazil', GB: 'United Kingdom', DE: 'Germany',
    FI: 'Finland', SE: 'Sweden', NL: 'Netherlands', JP: 'Japan', AU: 'Australia', PH: 'Philippines', KR: 'South Korea' };
  // AP style: major U.S. cities stand alone, others carry the state.
  var US_STATE = { 'Brooklyn': 'New York', 'Austin': 'Texas', 'Bay Area': 'California', 'Jersey Shore': 'New Jersey',
    'Minneapolis St. Paul': 'Minnesota', 'Cleveland': 'Ohio', 'Indianapolis': 'Indiana', 'Portland': 'Oregon',
    'Columbus': 'Ohio', 'Nashville': 'Tennessee', 'Kansas City': 'Missouri', 'Ann Arbor': 'Michigan' };
  var DISPLAY = { 'Sao Paulo': 'São Paulo' };

  function homeLabel(p) {
    var city = DISPLAY[p.city] || p.city;
    if (p.cc === 'US') return US_STATE[p.city] ? city + ', ' + US_STATE[p.city] : city;
    return city + ', ' + COUNTRY[p.cc];
  }

  var state = { region: 'world', city: '', query: '', shown: PAGE };
  var data = null;

  var regionsEl = document.getElementById('regions');
  var citySel = document.getElementById('city');
  var searchEl = document.getElementById('search');
  var rowsEl = document.getElementById('rows');
  var noneEl = document.getElementById('none');
  var moreBtn = document.getElementById('more');
  var countEl = document.getElementById('count');
  var busiestEl = document.getElementById('busiest');

  function inRegion(p) {
    var r = REGIONS.filter(function (x) { return x.id === state.region; })[0];
    return !r.codes || r.codes.indexOf(p.cc) !== -1;
  }

  function filtered() {
    var q = state.query.trim().toLowerCase();
    return data.players.filter(function (p) {
      return inRegion(p) && (!state.city || p.city === state.city) && (!q || p.name.toLowerCase().indexOf(q) !== -1);
    });
  }

  function buildRegions() {
    REGIONS.forEach(function (r) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = r.label;
      b.setAttribute('aria-pressed', r.id === state.region ? 'true' : 'false');
      b.addEventListener('click', function () {
        state.region = r.id; state.city = ''; state.shown = PAGE;
        Array.prototype.forEach.call(regionsEl.children, function (c, i) {
          c.setAttribute('aria-pressed', REGIONS[i].id === state.region ? 'true' : 'false');
        });
        buildCities(); render();
      });
      regionsEl.appendChild(b);
    });
  }

  function buildCities() {
    var counts = {};
    data.players.filter(inRegion).forEach(function (p) { counts[p.city] = (counts[p.city] || 0) + 1; });
    var names = Object.keys(counts).sort();
    citySel.innerHTML = '';
    var all = document.createElement('option');
    all.value = ''; all.textContent = 'All cities';
    citySel.appendChild(all);
    names.forEach(function (n) {
      var o = document.createElement('option');
      o.value = n; o.textContent = (DISPLAY[n] || n) + ' (' + counts[n] + ')';
      citySel.appendChild(o);
    });
    citySel.value = state.city;
  }

  function buildBusiest() {
    var tally = {};
    data.players.forEach(function (p) { tally[p.city] = (tally[p.city] || 0) + 1; });
    var busiest = Object.keys(tally).map(function (k) { return { city: k, players: tally[k] }; })
      .sort(function (a, b) { return b.players - a.players; }).slice(0, 8);
    busiest.forEach(function (c) {
      var li = document.createElement('li');
      var b = document.createElement('button');
      b.type = 'button';
      var name = document.createElement('span'); name.className = 'city-name'; name.textContent = DISPLAY[c.city] || c.city;
      var n = document.createElement('span'); n.className = 'city-count'; n.textContent = c.players;
      b.appendChild(name); b.appendChild(n);
      b.addEventListener('click', function () {
        var p = data.players.filter(function (x) { return x.city === c.city; })[0];
        var home = REGIONS.filter(function (r) { return r.codes && p && r.codes.indexOf(p.cc) !== -1; })[0];
        state.region = home ? home.id : 'world';
        Array.prototype.forEach.call(regionsEl.children, function (ch, i) {
          ch.setAttribute('aria-pressed', REGIONS[i].id === state.region ? 'true' : 'false');
        });
        buildCities(); state.city = c.city; citySel.value = c.city; state.shown = PAGE; render();
        citySel.focus();
      });
      li.appendChild(b); busiestEl.appendChild(li);
    });
  }

  function cell(tag, className, text) {
    var el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function render() {
    var list = filtered();
    var visible = list.slice(0, state.shown);
    rowsEl.innerHTML = '';
    visible.forEach(function (p) {
      var tr = document.createElement('tr');
      if (p.rank <= 3) tr.className = 'rank-top';
      tr.appendChild(cell('td', 'pos', p.rank));
      var who = cell('td', 'who', p.name);
      tr.appendChild(who);
      tr.appendChild(cell('td', 'col-extra', homeLabel(p)));
      var idx = cell('td');
      var wrap = cell('span', 'index-cell');
      var bar = cell('span', 'bar'); bar.setAttribute('aria-hidden', 'true');
      bar.style.width = Math.round(150 * (p.index - 7) / 18) + 'px';
      bar.style.minWidth = '10px';
      var val = cell('span', 'rate', p.index.toFixed(1));
      wrap.appendChild(bar); wrap.appendChild(val); idx.appendChild(wrap);
      tr.appendChild(idx);
      tr.appendChild(cell('td', 'col-extra num', p.sessions));
      tr.appendChild(cell('td', 'col-extra num', p.witnessed + '%'));
      rowsEl.appendChild(tr);
    });
    noneEl.hidden = list.length > 0;
    var left = list.length - visible.length;
    moreBtn.hidden = left <= 0;
    moreBtn.textContent = 'Show ' + Math.min(PAGE, left) + ' more';
    countEl.textContent = list.length ? 'Showing ' + visible.length + ' of ' + list.length + ' players.' : '';
  }

  citySel.addEventListener('change', function () { state.city = citySel.value; state.shown = PAGE; render(); });
  searchEl.addEventListener('input', function () { state.query = searchEl.value; state.shown = PAGE; render(); });
  moreBtn.addEventListener('click', function () { state.shown += PAGE; render(); });

  fetch('data/players.json').then(function (r) { return r.json(); }).then(function (d) {
    data = d;
    document.getElementById('standfirst').textContent =
      d.meta.players.toLocaleString('en-US') + ' players in ' + d.meta.cities + ' cities and ' + d.meta.countries +
      ' countries. The official WARIO rankings list players with at least 20 sessions, ordered by ARM index.';
    buildRegions(); buildCities(); buildBusiest(); render();
  }).catch(function () {
    countEl.textContent = 'The rankings did not load. Reload the page to try again.';
  });
})();
