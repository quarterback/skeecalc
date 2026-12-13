const assert = require('assert');
const S = require('../assets/rating.js');

assert.strictEqual(S.ratingForAverage(100), 7);
assert.strictEqual(S.ratingForAverage(300), 15);
assert.strictEqual(S.ratingForAverage(550), 25);
assert.strictEqual(S.ratingForAverage(40), 7, 'floors at 7.0');
assert.strictEqual(S.ratingForAverage(900), 25, 'caps at 25.0');

assert.strictEqual(S.checkScore('270', 1), '');
assert.notStrictEqual(S.checkScore('', 2), '');
assert.notStrictEqual(S.checkScore('275', 1), '');
assert.notStrictEqual(S.checkScore('910', 1), '');
assert.notStrictEqual(S.checkScore('2a0', 1), '');

assert.strictEqual(S.apDate('2026-12-12'), 'Dec. 12');
assert.strictEqual(S.apDate('2026-03-04'), 'March 4');
assert.strictEqual(S.apNumber(5), 'five');
assert.strictEqual(S.apNumber(15), '15');

function make(n, avg) {
  const list = [];
  for (let i = 0; i < n; i++) {
    const day = String(28 - (i % 28)).padStart(2, '0');
    list.push({ id: 's' + i, date: '2026-11-' + day, games: [avg, avg, avg, avg, avg], createdAt: i });
  }
  return list;
}
assert.strictEqual(S.computeIndex([]).index, null);
const flat = S.computeIndex(make(20, 300));
assert.strictEqual(flat.index, 15);
assert.strictEqual(flat.provisional, false);
assert.strictEqual(Object.keys(flat.counted).length, 8);

const few = S.computeIndex(make(5, 300));
assert.strictEqual(few.provisional, true);
assert.strictEqual(Object.keys(few.counted).length, 2, 'five sessions count the best two');

// best eight of twenty: eight at 400 and twelve at 200 gives an index of 19.0
const mixed = make(8, 400).concat(make(12, 200).map((s, i) => Object.assign(s, { id: 'm' + i, date: '2026-10-' + String(i + 1).padStart(2, '0') })));
assert.strictEqual(S.computeIndex(mixed).index, 19);
// sessions older than the latest 20 are ignored
const old = make(20, 200).concat([{ id: 'ancient', date: '2025-01-01', games: [900, 900, 900, 900, 900], createdAt: 1 }]);
assert.strictEqual(S.computeIndex(old).index, 11);
console.log('rating tests passed');
