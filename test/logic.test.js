import test from 'node:test';
import assert from 'node:assert/strict';
import { makeThread, solutions, daily, dayNumber, say, why, clashes, asPost, CLAIMS } from '../js/logic.js';
import { postLength } from '../js/share.js';

test('a year of threads: each has exactly one answer', () => {
  for (let d = 1; d <= 366; d++) for (const th of daily(d)) {
    const s = solutions(th.claims); assert.equal(s.length, 1); assert.deepEqual(s[0], th.truth); assert.deepEqual(clashes(th, th.truth), []);
  }
});
test('any wrong answer is caught and pointed at a post', () => {
  const th = makeThread(5, 5);
  for (let m = 0; m < 32; m++) { const T = th.truth.map((_, i) => !(m >> i & 1)); if (T.join() !== th.truth.join()) assert.ok(clashes(th, T).length > 0); }
});
test('the same day gives everyone the same threads', () => assert.deepEqual(daily(12), daily(12)));
test('no two days in a year repeat', () => { const s = new Set(); for (let d = 1; d <= 366; d++) s.add(daily(d).map(t => t.names.map((_, i) => say(t, i)).join()).join('|')); assert.equal(s.size, 366); });
test('nobody talks about themselves, and every line reads properly', () => {
  for (let k = 0; k < 600; k++) { const th = makeThread(k, 4 + k % 3); th.claims.forEach((c, i) => { assert.notEqual(c.j, i); assert.notEqual(c.l, i); for (const t of [say(th, i), why(th, i)]) { assert.doesNotMatch(t, /undefined|none (is|are)/); assert.match(t, /^[A-Z].*\.$/); } }); }
});
test('every kind of claim turns up', () => { const s = new Set(); for (let k = 0; k < 400; k++) makeThread(k, 6).claims.forEach(c => s.add(c.t)); assert.equal(s.size, Object.keys(CLAIMS).length); });
test('a four-bird thread always fits in one post with its link', () => { let worst = 0; for (let k = 0; k < 3000; k++) worst = Math.max(worst, postLength(asPost(makeThread(k, 4))) + 24); assert.ok(worst <= 280, 'worst is ' + worst); });
test('days count from the first one, at local midnight', () => { assert.equal(dayNumber(new Date(2026, 11, 23, 0, 1)), 1); assert.equal(dayNumber(new Date(2026, 11, 24, 23, 59)), 2); assert.equal(dayNumber(new Date(2027, 5, 1)), 161); });
