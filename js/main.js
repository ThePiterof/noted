import { makeThread, daily, dayNumber, say, why, clashes, asPost } from './logic.js';
import { pigeon } from './pigeon.js';
import { base, readLink, postUrl, copyText } from './share.js';

const $ = (id) => document.getElementById(id);
const store = { get: (k, d) => { try { return JSON.parse(localStorage.getItem('noted.' + k)) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem('noted.' + k, JSON.stringify(v)); } catch {} } };
const day = dayNumber();
let mode = 'daily', threads, S, at = 0, seen = Date.now(), askSeed;

const blank = (n) => ({ marks: Array(n).fill(null), wrong: 0, won: false });
const keep = () => { if (mode === 'daily') store.set('day', { day, S }); };
const clock = (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

function startDaily() {
  mode = 'daily'; threads = daily(day); const old = store.get('day');
  S = old?.day === day && old.S?.threads?.length === 3 ? old.S : { threads: threads.map(t => blank(t.n)), ms: 0 };
  at = Math.max(0, S.threads.findIndex(t => !t.won)); draw();
}
function startOne(seed, n) { mode = 'single'; threads = [makeThread(seed, n)]; S = { threads: [blank(n)], ms: 0 }; at = 0; draw(); scrollTo(0, 0); }

// only time spent looking at the page counts
setInterval(() => { const now = Date.now(); if (!document.hidden && !S.threads.every(t => t.won)) { S.ms += Math.min(1500, now - seen); if (mode === 'daily') $('day').textContent = `No. ${day}  ·  ${clock(S.ms)}`; } seen = now; }, 1000);
addEventListener('pagehide', keep);

function draw() {
  const th = threads[at], s = S.threads[at], all = S.threads.every(t => t.won);
  $('day').textContent = mode === 'daily' ? `No. ${day}  ·  ${clock(S.ms)}` : 'Random thread';
  $('tabs').hidden = mode !== 'daily';
  $('tabs').innerHTML = threads.map((t, i) => { const open = i === 0 || S.threads[i - 1].won; return `<button data-i="${i}" class="${S.threads[i].won ? 'won' : ''}" aria-current="${i === at}" ${open ? '' : 'disabled'}>${t.n} posts</button>`; }).join('');
  $('thread').innerHTML = th.names.map((n, i) => {
    const m = s.marks[i], lie = s.won && !th.truth[i];
    return `<article class="post ${lie ? 'liar' : ''}" data-i="${i}">${pigeon(n, lie ? 'lie' : '')}<div class="body"><p class="who">${n}</p><p class="said">${say(th, i)}</p>${s.won ? '' : `<div class="pick"><button class="t" data-v="1" aria-pressed="${m === true}">True</button><button class="f" data-v="0" aria-pressed="${m === false}">False</button></div>`}</div>${m === false ? '<p class="note">Readers added a note: <strong>this is false.</strong></p>' : ''}${s.won ? `<p class="why ${th.truth[i] ? '' : 'no'}"><b>${th.truth[i] ? 'True.' : 'False.'}</b> ${why(th, i)}</p>` : ''}</article>`;
  }).join('');
  $('bar').hidden = all; bar(); $('result').hidden = !all; if (all) results();
}
function bar() {
  const s = S.threads[at], left = s.marks.filter(m => m === null).length, notes = s.marks.filter(m => m === false).length;
  $('publish').disabled = !s.won && left > 0;
  $('publish').textContent = s.won ? 'Next thread' : left ? `${left} left to mark` : notes ? `Publish ${notes} note${notes === 1 ? '' : 's'}` : 'Publish with no notes';
}
$('thread').onclick = (e) => {
  const b = e.target.closest('.pick button'); if (!b) return; const el = b.closest('.post'), i = +el.dataset.i, v = b.dataset.v === '1', s = S.threads[at];
  s.marks[i] = s.marks[i] === v ? null : v; $('msg').textContent = '';
  document.querySelectorAll('.clash').forEach(x => x.classList.remove('clash'));
  el.querySelector('.t').setAttribute('aria-pressed', s.marks[i] === true); el.querySelector('.f').setAttribute('aria-pressed', s.marks[i] === false);
  const note = el.querySelector('.note'); if (s.marks[i] === false && !note) el.insertAdjacentHTML('beforeend', '<p class="note">Readers added a note: <strong>this is false.</strong></p>'); else if (s.marks[i] !== false) note?.remove();
  bar(); keep();
};
$('publish').onclick = () => {
  const th = threads[at], s = S.threads[at];
  if (s.won) { at = S.threads.findIndex(t => !t.won); $('msg').textContent = ''; draw(); scrollTo({ top: 0 }); return; }
  const bad = clashes(th, s.marks);
  if (bad.length) {
    s.wrong++; keep(); const i = bad[0], el = $('thread').children[i]; el.classList.add('clash'); el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    $('msg').textContent = `You marked ${th.names[i]} ${s.marks[i] ? 'true' : 'false'}, but your other marks say otherwise.`; return;
  }
  s.won = true; $('msg').textContent = s.wrong ? 'That’s the one answer that fits.' : 'First try. That’s the one answer that fits.'; navigator.vibrate?.(30);
  if (mode === 'daily' && S.threads.every(t => t.won)) { const st = store.get('streak', { last: 0, n: 0 }); if (st.last !== day) store.set('streak', { last: day, n: st.last === day - 1 ? st.n + 1 : 1 }); }
  keep(); draw(); if (S.threads.every(t => t.won)) $('result').scrollIntoView({ behavior: 'smooth', block: 'start' });
};
$('tabs').onclick = (e) => { const b = e.target.closest('button'); if (b && !b.disabled) { at = +b.dataset.i; $('msg').textContent = ''; draw(); } };

function rows() { return threads.map((t, i) => `${t.n} posts ${'❌'.repeat(Math.min(5, S.threads[i].wrong))}✅`).join('\n'); }
function scoreText() { const st = store.get('streak', { n: 1 }); return `Noted no. ${day} in ${clock(S.ms)}\n\n${rows()}${st.n > 1 ? `\n🔥 ${st.n} days` : ''}\n\nSome of these pigeons are lying:`; }
function results() {
  const wrong = S.threads.reduce((a, t) => a + t.wrong, 0), d = mode === 'daily';
  $('headline').textContent = wrong === 0 ? (d ? 'Three threads, no mistakes.' : 'Got them.') : `Got them, after ${wrong} wrong ${wrong === 1 ? 'guess' : 'guesses'}.`;
  $('score').hidden = $('post').hidden = $('copy').hidden = !d; $('score').textContent = rows(); $('post').href = postUrl(scoreText(), base());
  $('more').textContent = d ? 'Keep playing with random threads' : 'Another random thread'; reroll();
}
function reroll() { askSeed = 1e5 + Math.floor(Math.random() * 9e6); const th = makeThread(askSeed, 4); $('riddle').textContent = asPost(th); $('askpost').href = postUrl(asPost(th), `${base()}#t=${askSeed}-4`); }
$('reroll').onclick = reroll; $('copy').onclick = () => copyText(scoreText() + ' ' + base(), $('copy'));
$('more').onclick = () => { history.replaceState(null, '', location.pathname + location.search); startOne(1e5 + Math.floor(Math.random() * 9e6), 5 + Math.floor(Math.random() * 2)); };
setInterval(() => { if ($('result').hidden) return; const n = new Date(), m = new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n, h = Math.floor(m / 36e5); $('next').textContent = `Three new threads in ${h}:${String(Math.floor(m / 6e4) % 60).padStart(2, '0')}:${String(Math.floor(m / 1e3) % 60).padStart(2, '0')}`; if (dayNumber() !== day) location.reload(); }, 1000);

function open() { const m = /^(\d{1,8})-([456])$/.exec(readLink().t || ''); if (m) startOne(+m[1], +m[2]); else startDaily(); }
addEventListener('hashchange', open); open();
window.__game = { get S() { return S; }, get threads() { return threads; }, get at() { return at; }, scoreText };
