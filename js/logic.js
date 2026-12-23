// Truth-and-lies threads. Every post is wholly true or wholly false, and a
// thread is only used if exactly one set of liars fits.
export const BIRDS = ['Mo', 'Bea', 'Gus', 'Ivy', 'Otto', 'Pip', 'Rue', 'Sol'];
export const START = Date.UTC(2026, 11, 23); // day 1

export function rng(seed) { // mulberry32: whole numbers only, so every browser agrees
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const falses = (T) => T.filter(x => !x).length;
const num = ['none', 'one', 'two', 'three', 'four', 'five', 'six'];
const posts = (k) => `${num[k]} post${k === 1 ? '' : 's'}`;
const many = (k) => (k === 1 ? 'is' : 'are');
const cap = (s) => s[0].toUpperCase() + s.slice(1);

// test(T, i, s): is the claim right, given who is honest. why(): the plain facts.
export const CLAIMS = {
  lie: { test: (T, i, s) => !T[s.j], say: (N, s, v) => [`${N[s.j]} is lying.`, `Don’t believe ${N[s.j]}.`, `What ${N[s.j]} posted is false.`][v % 3], why: (T, N, s) => `${N[s.j]} ${T[s.j] ? 'told the truth' : 'lied'}.` },
  tru: { test: (T, i, s) => T[s.j], say: (N, s, v) => [`${N[s.j]} is telling the truth.`, `You can trust ${N[s.j]} on this.`, `What ${N[s.j]} posted is true.`][v % 3], why: (T, N, s) => `${N[s.j]} ${T[s.j] ? 'told the truth' : 'lied'}.` },
  exact: { test: (T, i, s) => falses(T) === s.k, say: (N, s) => `Exactly ${posts(s.k)} here ${many(s.k)} false.`, why: (T) => `There ${many(falses(T))} ${num[falses(T)]}.` },
  least: { test: (T, i, s) => falses(T) >= s.k, say: (N, s) => `At least ${posts(s.k)} here ${many(s.k)} false.`, why: (T) => `There ${many(falses(T))} ${num[falses(T)]}.` },
  most: { test: (T, i, s) => falses(T) <= s.k, say: (N, s) => `No more than ${posts(s.k)} here ${many(s.k)} false.`, why: (T) => `There ${many(falses(T))} ${num[falses(T)]}.` },
  even: { test: (T) => falses(T) % 2 === 0, say: () => 'The number of false posts here is even.', why: (T) => `There ${many(falses(T))} ${num[falses(T)]}.` },
  one: { test: (T, i, s) => T[s.j] !== T[s.l], say: (N, s) => `Out of ${N[s.j]} and ${N[s.l]}, exactly one is lying.`, why: (T, N, s) => pair(T, N, s) },
  same: { test: (T, i, s) => T[s.j] === T[s.l], say: (N, s) => `${N[s.j]} and ${N[s.l]} are both honest or both lying.`, why: (T, N, s) => pair(T, N, s) },
  some: { test: (T, i, s) => !T[s.j] || !T[s.l], say: (N, s) => `At least one of ${N[s.j]} and ${N[s.l]} is lying.`, why: (T, N, s) => pair(T, N, s) },
  above: { test: (T, i) => T.slice(0, i).every(Boolean), say: () => 'Every post above mine is true.', why: (T, N, s, i) => run(T.slice(0, i), 'above') },
  below: { test: (T, i) => T.slice(i + 1).some(x => !x), say: () => 'Somebody below me is lying.', why: (T, N, s, i) => run(T.slice(i + 1), 'below') },
};
const pair = (T, N, s) => T[s.j] && T[s.l] ? `${N[s.j]} and ${N[s.l]} both told the truth.` : !T[s.j] && !T[s.l] ? `${N[s.j]} and ${N[s.l]} both lied.` : `${T[s.j] ? N[s.l] : N[s.j]} lied, ${T[s.j] ? N[s.j] : N[s.l]} didn’t.`;
const run = (A, w) => { const f = falses(A); return f ? `${cap(num[f])} of the posts ${w} ${many(f)} false.` : `All the posts ${w} are true.`; };

export const holds = (thread, T) => thread.claims.every((s, i) => CLAIMS[s.t].test(T, i, s) === T[i]);
export function solutions(claims) {
  const n = claims.length, out = [];
  for (let m = 0; m < 1 << n; m++) { const T = claims.map((_, i) => !(m >> i & 1)); if (holds({ claims }, T)) out.push(T); }
  return out;
}
const POOLS = { 4: ['lie', 'lie', 'tru', 'exact', 'exact', 'one', 'least'], 5: ['lie', 'tru', 'exact', 'least', 'one', 'same', 'above', 'below', 'some'], 6: ['lie', 'tru', 'exact', 'least', 'most', 'even', 'one', 'same', 'above', 'below', 'some'] };

export function makeThread(seed, n) {
  const r = rng(Math.imul(seed + 1, 2654435761) ^ n * 7919), pick = (a) => a[Math.floor(r() * a.length)];
  for (let tries = 0; tries < 20000; tries++) {
    const claims = [], seen = new Set();
    for (let i = 0; i < n; i++) {
      const t = pick(POOLS[n]), others = [...Array(n).keys()].filter(x => x !== i), s = { t, v: Math.floor(r() * 3) };
      if (t === 'lie' || t === 'tru') s.j = pick(others);
      if (t === 'one' || t === 'same' || t === 'some') { s.j = pick(others); s.l = pick(others.filter(x => x !== s.j)); if (s.j > s.l) [s.j, s.l] = [s.l, s.j]; }
      if (t === 'exact') s.k = 1 + Math.floor(r() * (n - 1));
      if (t === 'least') s.k = 2 + Math.floor(r() * (n - 2));
      if (t === 'most') s.k = 1 + Math.floor(r() * (n - 3));
      claims.push(s);
    }
    const key = (s) => [s.t, s.j, s.l, s.k].join(); claims.forEach(s => seen.add(key(s)));
    if (seen.size < n || new Set(claims.map(s => s.t)).size < Math.min(4, n - 1)) continue;
    if (claims[0].t === 'above' || claims[n - 1].t === 'below' || claims.filter(s => s.t === 'exact').length > 2) continue;
    const sol = solutions(claims); if (sol.length !== 1) continue;
    const lies = falses(sol[0]); if (lies < 1 || lies > n - 1) continue;
    const names = [...BIRDS]; for (let i = names.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [names[i], names[j]] = [names[j], names[i]]; }
    return { seed, n, names: names.slice(0, n), claims, truth: sol[0] };
  }
  throw new Error('no thread for seed ' + seed);
}
export const say = (th, i) => { const s = th.claims[i]; return CLAIMS[s.t].say(th.names, s, s.v); };
export const why = (th, i) => CLAIMS[th.claims[i].t].why(th.truth, th.names, th.claims[i], i);
export const dayNumber = (d = new Date()) => Math.max(1, Math.round((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - START) / 864e5) + 1);
export const daily = (day) => [4, 5, 6].map((n, k) => makeThread(day * 10 + k, n));
// With these notes, which posts contradict the picture they paint?
export const clashes = (th, T) => th.claims.map((s, i) => i).filter(i => CLAIMS[th.claims[i].t].test(T, i, th.claims[i]) !== T[i]);
export const asPost = (th) => `Some of these pigeons are lying. Who?\n\n${th.names.map((n, i) => `${n}: ${say(th, i)}`).join('\n')}\n\nAnswers in the replies 👇`;
