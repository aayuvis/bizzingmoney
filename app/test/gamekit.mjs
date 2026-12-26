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

/* ── the review's fixes, each held on the game (26 Dec 2026) ── */
{
  /* the Month Planner shows the month's bills in order — names and amounts, never which are needs */
  fresh(); AR.startGame('mp', 9, 'standard'); const g = R.game, L = g.ledger;
  const v0 = g.view(), chips = (v0.match(/<span class="mpq [a-z]+" role="listitem">/g) || []).length;
  const names = L.queue.every((b) => v0.includes(b.n));
  if (g.st.step === 'yearly') { for (const ch of String(g.st.round.yearly.want)) g.act('mpKey', ch); g.act('mpCheck'); g.act('mpCheck'); }
  g.act('mpPay'); const v1 = g.view();
  ok('the Month Planner shows the whole month\'s bills in order, the one in front of you marked, what is paid ticked', chips === L.queue.length && names && /class="mpq now"/.test(v0) && /class="mpq paid"/.test(v1),
    `${chips} of ${L.queue.length}`);
  ok('…and never says which bill is a need (that is the decision)', !/\b(need|want)\b/i.test((v0.match(/<div class="mpqueue"[\s\S]*?<\/div>/) || [''])[0]));
  AR.quitGame();
}
{
  /* the stall's plan: the pill is what the plan LEAVES in the box on market morning, and it moves as you buy */
  fresh(); const { stallGame } = await import('../src/stall.js'); const SS = await import('../src/stallsim.js');
  AR.startGame('so', 5, 'standard'); await new Promise((r) => setTimeout(r, 30)); const g = R.game; g.act('soGoal', 'cart');
  const pill = () => (g.view().match(/class="gk-pill"[^>]*><b class="tabnum"><span class="[^"]*">([^<]+)<\/span>/) || [])[1];
  const p0 = pill(), after0 = SS.planSummary(g.season).after;
  const id = SS.level(g.season).products[0]; g.act('soBuy', id + ':1'); g.act('soBuy', id + ':1');
  const p1 = pill(), after1 = SS.planSummary(g.season).after;
  const F2 = await import('../src/fmt.js');
  ok('Stall of My Own: the plan\'s pill is what it leaves in the box on market morning, and it moves as you buy', p0 === F2.stallMoney(after0) && p1 === F2.stallMoney(after1) && after1 < after0 && /so-dock/.test(g.view()), `${p0} → ${p1}`);
  AR.quitGame();
}
{
  /* the Cup says what each week did, and draws how spread out you are */
  fresh(); AR.startGame('mc', 4, 'standard'); const g = R.game;
  ['basket:10', 'basket:10', 'grain:10', 'grain:10'].forEach((a) => g.act('mcAdj', a)); const v0 = g.view(); g.act('mcNext'); const v1 = g.view();
  ok('the Market Cup says what last week did to your money and to each company, and how spread you were', !/class="gk-panel cuplast"/.test(v0) && /class="gk-panel cuplast" role="status"><b>Week 1:<\/b>/.test(v1) && (v1.match(/class="cupmv (up|down)"/g) || []).length === 4
    && /aria-label="Spread out: 4 of 4"/.test(v1));
  AR.quitGame();
}
{
  /* Market Storm keeps a count of storms ridden and plans kept — a count, never a run */
  fresh(); const { storm } = await import('./_bots.mjs');
  storm(3, 'plan'); AR.quitGame(); const g = storm(4, 'plan'); const v = g.view();
  ok('Market Storm counts the storms you have ridden and the plans you kept, and says so on the card', R.s.kids[0].storms.n === 2 && /Storms you have ridden: <b class="tabnum">2<\/b>/.test(v));
  AR.quitGame();
}
{
  /* Smart Choices keeps a best for each table, and the pick screen shows it */
  fresh(); play('sc', 3, 'standard', 'best', { mode: 'ss' }); AR.quitGame();
  AR.startGame('sc', 4, 'standard'); const v = R.game.view(); const k = R.s.kids[0];
  ok('Smart Choices keeps a best for each table and shows it on the pick screen', (k.bests || {})['sc:ss'] > 0 && (k.bests || {})['sc:nw'] == null && /class="small scbest">Your best: <b class="tabnum">\d+/.test(v) && (v.match(/scbest/g) || []).length === 1);
  AR.quitGame();
}


/* ── the canvas games' scenes are drawn in the look, never on the town's painting (owner, 26 Dec
   2026: "redraw the canvas game scenes in the new look too") ── */
{
  const src = (p) => readFileSync(new URL('../src/' + p, import.meta.url), 'utf8');
  const AR_S = src('arcade.js'), JG = src('jobgames.js'), BD = src('board.js');
  const painted = [['arcade.js', AR_S], ['jobgames.js', JG], ['board.js', BD]].filter(([, t]) => /\bbackdrop\(|\bplate\(|\bplateCss\(/.test(t)).map(([n]) => n);
  const fields = [/stageField\(ctx, W, H, 'cc'/.test(AR_S), /stageField\(ctx, W, H, 'cr'/.test(AR_S), /stageField\(ctx, W, H, 'shift'/.test(JG), /id="msBoard" class="msboard" style="background:var\(--g2\)/.test(BD)];
  ok('the Climb, Change Rush, the shifts and Main Street draw their scene on the game\'s own field — none on the town\'s painting', !painted.length && fields.every(Boolean), JSON.stringify({ painted, fields }));
  /* and the field IS the look: its ground is the game's lighter colour, day and dusk */
  const KIT = await import('../src/gamekit.js');
  const fillOf = (look, dark) => { const fills = []; let fs = '';
    const ctx = new Proxy({}, { get: (o, k) => k === 'fillRect' ? () => fills.push(fs) : k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : k === 'createPattern' ? () => null : typeof k === 'string' && k in o ? o[k] : () => {},
      set: (o, k, v) => { if (k === 'fillStyle') fs = v; o[k] = v; return true; } });
    KIT.stageField(ctx, 400, 300, look, { dark }); return fills[0]; };
  const wrong = ['cc', 'cr', 'shift'].flatMap((l) => [[l, false], [l, true]]).filter(([l, d]) => fillOf(l, d) !== KIT.LOOKS[l][d ? 'dusk' : 'day'][1]).map(([l, d]) => `${l}:${d ? 'dusk' : 'day'}=${fillOf(l, d)}`);
  ok('a canvas game\'s field is its own look\'s colour, day and dusk', !wrong.length, wrong.join(' '));
}

/* ── the painted scenes (owner, 26 Dec 2026: "Graphics are shit. use gemini"): every canvas game
   draws its own painted backdrop over its field once the file has loaded, day and dusk, and its
   painted props — and the field alone (never a blank) until then ── */
{
  const { existsSync } = await import('node:fs');
  const loaded = [];
  /* a picture that loads at once, as a browser's would a moment later */
  globalThis.Image = class { set src(v) { this._src = v; this.naturalWidth = 720; this.naturalHeight = 600; loaded.push(v); Promise.resolve().then(() => this.onload && this.onload()); } get src() { return this._src; } };
  const recorder = () => { const draws = [];
    const grad = () => ({ addColorStop() {} });
    const ctx = new Proxy({}, { get: (o, k) => k === 'drawImage' ? (im, ...a) => draws.push([im && im._src, ...a]) : k === 'measureText' ? () => ({ width: 10 })
      : k === 'createRadialGradient' || k === 'createLinearGradient' ? grad : k === 'createPattern' ? () => null : typeof k === 'string' && k in o ? o[k] : () => {},
    set: (o, k, v) => { o[k] = v; return true; } });
    return { ctx, draws }; };
  const frame = async (g) => { g.__paint(recorder().ctx); await new Promise((r) => setTimeout(r, 0)); const r = recorder(); g.__paint(r.ctx); return r.draws; };
  const plateOf = (d, name, W, H) => d.find((x) => x[0] === `./games/${name}.webp` && x[1] === 0 && x[2] === 0 && x[3] === W && x[4] === H);
  const has = (d, re) => d.some((x) => re.test(x[0] || ''));
  const bad = [];
  for (const dark of [false, true]) {
    R.dark = dark; const t = dark ? 'dusk' : 'day';
    fresh(); AR.startGame('cc', 5, 'standard'); let d = await frame(R.game);
    if (!plateOf(d, `plate-cc-${t}`, 360, 350)) bad.push(`cc:${t}`);
    if (!has(d, /sprite-crate-/)) bad.push(`cc:${t}:plinth`);
    AR.quitGame();
    fresh(); AR.startGame('cr', 5, 'standard'); d = await frame(R.game);
    if (!plateOf(d, `plate-cr-${t}`, 360, 300)) bad.push(`cr:${t}`);
    if (!has(d, /sprite-pouch-0/)) bad.push(`cr:${t}:pouch`);
    AR.quitGame();
    for (const [job, scene, prop] of [['crates', 'yard', /sprite-crate-/], ['haul', 'yard', /sprite-sack-/], ['cargo', 'dock', /sprite-barrel-/], ['counter', 'shop', /sprite-person-/], ['books', 'desk', null], ['errands', 'map', null]]) {
      fresh(); const g = startJobGame(job, () => {}, { tier: 'standard', seed: 11 }); d = await frame(g);
      if (!plateOf(d, `plate-${scene}-${t}`, 360, 300)) bad.push(`${job}:${scene}:${t}`);
      if (prop && !has(d, prop)) bad.push(`${job}:${t}:${prop.source}`);
      if (g.stop) g.stop();
    }
    fresh(); const { mainStreet } = await import('../src/board.js'); const v = mainStreet({ seed: 3 }).view();
    if (!v.includes(`./games/plate-street-${t}.webp`)) bad.push(`mn:${t}`);
  }
  R.dark = false;
  const files = [...new Set(loaded)].filter((u) => !existsSync(new URL('../public/' + u.replace(/^\.\//, ''), import.meta.url)));
  ok('every canvas game draws its own painted backdrop once it has loaded, day and dusk, with its painted props (and Main Street paints its square)', !bad.length && loaded.length > 0, bad.join(' '));
  ok('…and every painted file a game asks for is one the app ships', !files.length, files.join(' '));
  /* and until a picture loads, the field stands alone: a scene never blanks */
  globalThis.Image = class {};
  const KIT = await import('../src/gamekit.js');
  const r0 = recorder(); const got = KIT.stageField(r0.ctx, 360, 300, 'cr', { scene: 'not-loaded-yet' });
  ok('…and before its backdrop has loaded a game draws its field, never a blank', got === null && !r0.draws.length);
}

console.log('─'.repeat(56) + `\n${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
