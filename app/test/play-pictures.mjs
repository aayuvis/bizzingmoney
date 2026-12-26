/* play-pictures.mjs — the games' one look, held (26 Dec 2026, after Bizzing Bee's
   tests/play-pictures.cjs). A game's picture IS the game: its look's colour, read back out
   of the WebP (day and dusk), its own character, and no two cards wearing one picture.
   The look itself: one colour and one character a game, none shared, every character a
   file the app ships, and no hex inside a game's own CSS.
   Run: node test/play-pictures.mjs   (Chromium decodes the WebP; the rest is node) */
import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { chromium } from 'playwright';

globalThis.localStorage = { _s: {}, getItem(k) { return this._s[k] ?? null; }, setItem(k, v) { this._s[k] = String(v); }, removeItem(k) { delete this._s[k]; } };
const { COVERS } = await import('../src/covers-gen.js');
const { LOOKS, lookOf, heroSrc, KIT_CSS } = await import('../src/gamekit.js');
const AR = await import('../src/arcade.js');
const { R } = await import('../src/runtime.js');
const sim = await import('../src/sim.js');
const { GAMES } = await import('../src/gamelist.js');

let pass = 0, fail = 0;
const ok = (label, cond, detail = '') => { const c = !!cond; if (c) pass++; else fail++; console.log((c ? '  ok  ' : '  FAIL ') + label + (detail ? '   ' + detail : '')); };
console.log('\nThe games\' one look · pictures and colours\n' + '─'.repeat(56));

const CARDS = GAMES.map((g) => g.id).concat('m40');
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const file = (u) => fileURLToPath(u);

/* ── the look: one colour and one character a game ── */
ok('every card on Play, and the shifts, has a look: a character and a colour, day and dusk',
  CARDS.concat('shift').every((id) => { const l = LOOKS[lookOf(id)]; return l && l.who && /^#[0-9A-F]{6}$/i.test(l.day[0]) && /^#[0-9A-F]{6}$/i.test(l.dusk[0]); }), CARDS.join(' '));
const days = Object.values(LOOKS).map((l) => l.day[0].toUpperCase()), dusks = Object.values(LOOKS).map((l) => l.dusk[0].toUpperCase());
ok('no two games share a ground, by day or at dusk', new Set(days).size === days.length && new Set(dusks).size === dusks.length);
const whos = Object.values(LOOKS).map((l) => l.who);
ok('no two games share a character', new Set(whos).size === whos.length, whos.join(' '));
const pub = (src) => fileURLToPath(new URL('../public/' + src.replace(/^\.\//, ''), import.meta.url));
ok('every character is a picture the app already ships (Pip, or a free avatar of the town\'s own)',
  Object.keys(LOOKS).every((k) => existsSync(pub(heroSrc(k)))), Object.keys(LOOKS).filter((k) => !existsSync(pub(heroSrc(k)))).join(' '));
{ const { CATALOGUE } = await import('../src/catalogue.js');
  const tier = (w) => (CATALOGUE.find((a) => a.id === w) || {}).tier;
  ok('a character is Pip or a FREE avatar — never one a child has to buy', whos.every((w) => /^pip-/.test(w) || tier(w) === 'common'), whos.map((w) => `${w}:${tier(w) || 'pip'}`).join(' ')); }

/* ── no hex inside a game's own CSS: colours are the look's variables ── */
{
  const src = (f) => readFileSync(new URL('../src/' + f, import.meta.url), 'utf8');
  const cssOf = (f) => (src(f).match(/const CSS = `([\s\S]*?)`;/) || ['', ''])[1];
  const tasks = readFileSync(new URL('../styles/tasks.css', import.meta.url), 'utf8');
  const stall = tasks.slice(tasks.indexOf('/* ── Stall of My Own (stall.js)'), tasks.indexOf('/* ── the Medals tab'));
  const shifts = tasks.slice(tasks.indexOf('/* the Shift engine (docs/12 §3.1)'), tasks.indexOf('/* a game\'s header stays on one line'));
  const app = readFileSync(new URL('../styles/app.css', import.meta.url), 'utf8');
  const arc = app.slice(app.indexOf('/* ── the arcade, drawn and alive'), app.indexOf('/* the road\'s posters'));
  const bad = Object.entries({ 'playstyle.js': cssOf('playstyle.js'), 'trainstyle.js': cssOf('trainstyle.js'), 'tasks.css · stall': stall, 'tasks.css · shifts': shifts, 'app.css · arcade': arc })
    .map(([k, css]) => [k, (css.match(/#[0-9a-fA-F]{3,8}\b/g) || [])]).filter(([k, css]) => !k || css.length);
  ok('no hex inside a game\'s own CSS — every colour is a variable of the look (gamekit.js)', stall.length > 200 && shifts.length > 200 && arc.length > 200 && !bad.length, bad.map(([k, h]) => `${k}: ${h.slice(0, 4).join(',')}`).join(' · '));
  ok('the colours live in the kit, one row a game, light and dusk', Object.keys(LOOKS).every((k) => KIT_CSS.includes(`.gk[data-look="${k}"]`) && KIT_CSS.includes(`html[data-bz-dark] .gk[data-look="${k}"]`)));
}

/* ── the pictures: one a card, its own, in its own colour ── */
const pics = CARDS.map((id) => ({ id, c: COVERS[id] })).filter((x) => x.c);
ok('every card on Play has a picture, day and dusk', pics.length === CARDS.length && pics.every((x) => x.c.src && x.c.night), `${pics.length} of ${CARDS.length}`);
const sums = pics.flatMap((x) => [x.c.src, x.c.night]).map((u) => createHash('sha1').update(readFileSync(file(u))).digest('hex'));
ok('no two pictures are the same picture (twenty, day and dusk)', new Set(sums).size === sums.length, `${new Set(sums).size} of ${sums.length}`);
ok('every picture is WebP, and small', pics.every((x) => [x.c.src, x.c.night].every((u) => { const b = readFileSync(file(u)); return b.slice(8, 12).toString() === 'WEBP' && b.length < 40 * 1024; })));
ok('a retired card wears the picture of the card that absorbed it',
  [['sr', 'so'], ['nw', 'sc'], ['ss', 'sc'], ['bb', 'mp'], ['tt', 'mp'], ['sn', 'cc']].every(([a, b]) => COVERS[a] && COVERS[a].src === COVERS[b].src));

/* read the colour back: the ground at the picture's edge (most common pixel along it) is its
   look's colour — day by day, dusk at dusk */
const exe = process.env.CHROMIUM || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const browser = await chromium.launch({ executablePath: exe });
const page = await browser.newPage();
const groundOf = async (u) => page.evaluate(async (b64) => {
  const img = new Image(); img.src = 'data:image/webp;base64,' + b64; await img.decode();
  const c = document.createElement('canvas'); c.width = img.width; c.height = img.height; const x = c.getContext('2d'); x.drawImage(img, 0, 0);
  const d = x.getImageData(0, 0, c.width, c.height).data, n = {};
  const at = (px, py) => { const i = (py * c.width + px) * 4; const k = [d[i] >> 2, d[i + 1] >> 2, d[i + 2] >> 2].join(','); n[k] = (n[k] || 0) + 1; };
  for (let px = 0; px < c.width; px += 2) { at(px, 2); at(px, c.height - 3); }
  for (let py = 0; py < c.height; py += 2) { at(2, py); at(c.width - 3, py); }
  return Object.entries(n).sort((a, b) => b[1] - a[1])[0][0].split(',').map((v) => (+v << 2) + 2);
}, readFileSync(file(u)).toString('base64'));
const near = (a, b, t = 10) => a.every((v, i) => Math.abs(v - b[i]) <= t);
const off = [];
for (const { id, c } of pics) {
  const L = LOOKS[lookOf(id)];
  const day = await groundOf(c.src), dusk = await groundOf(c.night);
  if (!near(day, hex(L.day[0]))) off.push(`${id} day ${day} ≠ ${L.day[0]}`);
  if (!near(dusk, hex(L.dusk[0]))) off.push(`${id} dusk ${dusk} ≠ ${L.dusk[0]}`);
}
ok('every picture is drawn on its own game\'s colour — read back out of the picture, day and dusk', !off.length, off.join(' · ') || `${pics.length * 2} pictures`);
await browser.close();

/* ── every tile on Play draws its own ── */
{
  R.render = () => {}; R.s = sim.newState(); R.s.kids.push(sim.newChild('Asha', 'builder', 'INR'));
  const v = AR.viewArcade();
  const tiles = [...v.matchAll(/<button class="cover gk-tile[^"]*" data-look="(\w+)" data-act="[^"]+" data-arg="(\w+)"\s+style="--cover:url\(([^)]+)\);--cover-night:url\(([^)]+)\);/g)]
    .map((m) => ({ look: m[1], arg: m[2], day: m[3], night: m[4] }));
  const id = (t) => (t.arg === 'market40' ? 'm40' : t.arg);
  const wrong = tiles.filter((t) => !COVERS[id(t)] || t.day !== COVERS[id(t)].src || t.night !== COVERS[id(t)].night || t.look !== lookOf(id(t)));
  ok('every tile on Play draws its own picture, day and dusk, in its own look', tiles.length === CARDS.length && !wrong.length && new Set(tiles.map((t) => t.day)).size === tiles.length,
    `${tiles.length} tiles${wrong.length ? ' · wrong: ' + wrong.map(id).join(',') : ''}`);
  const starts = GAMES.map((g) => g.id).filter((g) => { const v = AR.introView(g); return !v.includes(`src="${heroSrc(g)}"`) || !v.includes(`./games/scene-${lookOf(g)}-day.webp`) || !v.includes(`./games/scene-${lookOf(g)}-dusk.webp`); });
  ok('every start page stands its own character on its own painted scene, day and dusk — the picture its tile shows', !starts.length, starts.join(','));
  const scenes = Object.keys(LOOKS).flatMap((k) => ['day', 'dusk'].map((t) => `games/scene-${k}-${t}.webp`)).filter((f) => !existsSync(pub(f)));
  ok('every look has its painted scene, day and dusk, as a file the app ships', !scenes.length, scenes.join(' '));
}

console.log('─'.repeat(56) + `\n${pass}/${pass + fail} passed`);
process.exit(fail ? 1 : 0);
