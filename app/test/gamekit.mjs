/* gamekit.mjs — the games' one kit, held on the games themselves (26 Dec 2026, after Bee's
   "games' one look"). What a child would notice, each one watched failing first:
   · two ways out of a game, or none, or a way out that is not the X at the top;
   · an end card that is not THE end card — its score not first, no pay line, no "You
     practised", a second dark button, a main button that does not say its key;
   · a game that counts answers "in a row" (the house has no run counters, and some did);
   · a celebration that follows luck: Compound Climb's burst sized by the year's draw.
   Run: node test/gamekit.mjs */
globalThis.localStorage = { _m: {}, getItem(k) { return this._m[k] ?? null; }, setItem(k, v) { this._m[k] = String(v); }, removeItem(k) { delete this._m[k]; } };
globalThis.Image = class {};
const { R } = await import('../src/runtime.js');
const sim = await import('../src/sim.js');
const AR = await import('../src/arcade.js');
const JT = await import('../src/jobtable.js');
const { startJobGame } = await import('../src/jobgames.js');
const { play } = await import('./_bots.mjs');
const F = await import('../src/fmt.js');
const { readFileSync } = await import('node:fs');

let pass = 0, fail = 0;
const ok = (label, cond, detail = '') => { const c = !!cond; if (c) pass++; else fail++; console.log((c ? '  ok  ' : '  FAIL ') + label + (detail ? '   ' + detail : '')); };
R.render = () => {};
const fresh = () => { F.setCurrency('INR'); R.s = sim.newState(); R.s.kids.push(sim.newChild('Asha', 'builder', 'INR')); R.s.kids[0].learn.level = 30; return R.s.kids[0]; };
const IDS = AR.GAMES.map((g) => g.id).filter((id) => id !== 'so');
const count = (v, re) => (v.match(re) || []).length;
console.log('\nThe games\' one kit · gamekit.js\n' + '─'.repeat(56));

/* ── the way out: ONE X, at the left of the top row, on every screen of every game ── */
{
  const bad = [];
  const probe = (id, v, where) => { const n = count(v, /class="gk-x"/g); if (n !== 1 || !/<div class="gk-l"><button type="button" class="gk-x" data-act="(gquit|gback|nav)"/.test(v) || /data-act="gquit">Leave<\/button>/.test(v)) bad.push(`${id}:${where}:${n}`); };
  for (const id of IDS) {
    fresh(); AR.startGame(id, 11, 'standard'); probe(id, AR.viewArcade(), 'start');
    const g = play(id, 11, 'standard'); probe(id, AR.viewArcade(), 'end'); AR.quitGame();
  }
  fresh(); R.gameIntro = 'sc'; probe('sc', AR.viewArcade(), 'title'); R.gameIntro = null;
  ok('every game has ONE way out — the X at the left of the top row — at its start, its title card and its end', !bad.length, bad.join(' '));
}

/* ── ONE end card, and the score is its first, biggest thing ── */
{
  const bad = [];
  for (const id of IDS) {
    fresh(); const g = play(id, 5, 'standard'); const v = g.view();
    const card = (v.match(/<section class="stage endcard gk-end[\s\S]*<\/section>/) || [''])[0];
    const order = ['class="gk-end-h"', 'class="gk-score"', 'class="gk-pay', 'class="practised"', 'class="small muted endpay"', 'class="gk-btns"'].map((k) => card.indexOf(k));
    const main = count(card, /class="gk-btn"/g), alt = count(card, /class="gk-btn alt"/g);
    const why = [];
    if (count(v, /class="stage endcard gk-end/g) !== 1) why.push('cards');
    if (order.some((i) => i < 0) || order.some((i, k) => k && i < order[k - 1] && k !== 3 && k !== 4)) why.push('order ' + order.join(','));
    if (main !== 1 || alt > 1) why.push(`buttons ${main}+${alt}`);
    if (!/class="gk-btn" data-act="[^"]+">[^<]*<span class="kbd">Enter<\/span>/.test(card)) why.push('no Enter on the main button');
    if (/class="btn wide" data-act="gquit"/.test(v)) why.push('an old Back button');
    if (why.length) bad.push(`${id}: ${why.join(', ')}`);
    AR.quitGame();
  }
  ok('every game ends on THE end card: its score first and biggest, the pay, "You practised", ONE dark button that says Enter, and Play again beside it', !bad.length, bad.join(' · '));
  /* the score on the card is the round's own decision score (the first number of what it reports) */
  fresh(); play('cc', 4, 'standard'); const dv = AR.endCard('think', '9.7 of 10', '', 0, '', 'nana');
  const big = (dv.match(/class="gk-score"><b class="tabnum">([\d.]+)<\/b><span>([^<]*)<\/span>/) || []);
  ok('a score with a decimal is one number on the card, not split across it (Compound Climb\'s 9.7 of 10)', big[1] === '9.7' && big[2] === 'of 10', `${big[1]} | ${big[2]}`);
  AR.quitGame();
  /* the head reads the decision, never the luck: a round under half of par never says "Well played" */
  fresh(); const w = play('sc', 3, 'standard', 'wrong'); const hv = w.view();
  ok('a round under half of par says "A hard one", never "Well played"', /<h2 class="gk-end-h">A hard one<\/h2>/.test(hv) && !/Well played/.test(hv));
  AR.quitGame();
  /* Play again is the same game on the same level, with a new seed */
  fresh(); const p = play('mp', 6, 'tricky'); const s0 = R.game.seed; AR.playAgain();
  ok('Play again starts the same game on the same level with a fresh seed', R.game && R.game.id === 'mp' && R.game.st.level === 'tricky' && R.game.seed !== s0 && !R.game.st.done, `${s0} → ${R.game && R.game.seed}`);
  AR.quitGame();
}

/* ── the shifts end on the same card ── */
{
  fresh(); const c = R.s.kids[0];
  const j = sim.jobsToday(c).find((x) => JT.JOB_GAME[x.id]);
  const g = startJobGame(j.id, () => {}, { tier: 'standard', seed: 7 }); R.game = g;
  for (let k = 0; k < 400 && !g.st.done; k++) { const s = g.__st(); if (s.hold) g.act('jgNext'); else if (s.ready && !s.over) g.__answer(s.solution); else g.__tick(400); }
  const v = AR.viewArcade();
  ok('a shift ends on the same end card, in the shifts\' look', /class="gplay gk" data-look="shift"/.test(v) && /class="stage endcard gk-end shiftend"/.test(v) && /class="gk-score"><b class="tabnum">12<\/b>/.test(v) && count(v, /class="gk-btn"/g) === 1);
  R.game = null;
}

/* ── no run counters: no goal and no game counts answers "in a row" ── */
{
  const tables = Object.entries(AR.ARCADE_GOALS).concat(Object.entries(JT.JOB_GOALS));
  const named = tables.flatMap(([id, t]) => (t || []).filter((g) => /in a row|before a single|streak|unbroken|running/i.test(g.name)).map((g) => `${id}.${g.id}`));
  const src = ['arcade.js', 'jobgames.js', 'jobtable.js', 'stall.js', 'smartchoices.js', 'monthplanner.js', 'saveborrow.js', 'board.js', 'marketgame.js']
    .map((f) => [f, readFileSync(new URL('../src/' + f, import.meta.url), 'utf8')]).filter(([, s]) => /\b(bestRun|firstRun|inARow|streak)\b/.test(s.replace(/\/\*[\s\S]*?\*\//g, ''))).map(([f]) => f);
  ok('no goal and no game counts answers in a row — the house has no run counters', !named.length && !src.length, named.concat(src).join(' '));
}

/* ── the juice follows the decision: a steady hold is celebrated, a greedy one never ── */
{
  fresh(); AR.startGame('cc', 21, 'standard'); const g = R.game;
  const hold = (ch) => { g.st.holding = true; g.st.pressAt = null; g.st.charge = ch; g.release(); return g.st.lastSteady; };
  const steady = [40, 55, 65].map(hold), greedy = [85, 95].map(hold);
  ok('Compound Climb celebrates a steady hold whatever the year did, and never a greedy one however tall it grew', steady.every(Boolean) && greedy.every((x) => x === false), `${steady} / ${greedy}`);
  const src = readFileSync(new URL('../src/arcade.js', import.meta.url), 'utf8');
  ok('…and no burst in the Climb is sized by the year\'s draw', !/burst\([^)]*actual/.test(src));
  AR.quitGame();
}

/* ── the start page: its character, three lines of how, ONE button that says Enter ── */
{
  fresh(); const bad = AR.GAMES.map((g) => g.id).filter((id) => { const v = AR.introView(id); return count(v, /class="gk-btn"/g) !== 1 || !/data-act="gbegin"[^>]*>[^<]*<span class="kbd">Enter<\/span>/.test(v) || count(v, /<li><span class="k">/g) !== 3; });
  ok('every start page has its three lines of how and ONE dark button, Start, that says Enter', !bad.length, bad.join(','));
}

console.log('─'.repeat(56) + `\n${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
