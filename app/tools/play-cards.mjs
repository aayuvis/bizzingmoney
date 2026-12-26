/* play-cards.mjs — THE GAMES' PICTURES (owner, 26 Dec 2026, after Bizzing Bee's play-cards.cjs).
   A game's picture is the game: its own solid colour and honeycomb, READ from gamekit.js LOOKS
   (never typed here), its own character (the same LOOKS row), and one thing drawn in code that
   says what is played — a coin tower, a storm over a falling line, a board with a die. Two
   pictures a game, day and dusk. No word is on any of them, no currency sign (currency is a
   setting), no person, and no generated art: the characters are the town's own avatars.

     node tools/play-cards.mjs [id …]     → src/art/play-<id>[-night]-<hash>.webp and src/covers-gen.js

   RUN IT AGAIN when a look's colour or a character changes: test/play-pictures.mjs reads the
   colour back out of every picture and fails a picture that is not its game's. The WebP is
   written by Pillow (as Bee's is), from a 2× render downscaled. */
import { chromium } from 'playwright';
import { readFileSync, writeFileSync, readdirSync, unlinkSync, mkdtempSync, rmSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';

const APP = join(dirname(fileURLToPath(import.meta.url)), '..'), SRC = join(APP, 'src'), ART = join(SRC, 'art');
const W = 576, H = 324;
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {} };
const { LOOKS } = await import('../src/gamekit.js');
/* the cards on Play (and every old card that forwards to one) */
export const CARDS = ['so', 'm40', 'sc', 'mp', 'cc', 'sb', 'cr', 'st', 'mc', 'mn'];
const ALIAS = { sr: 'so', nw: 'sc', ss: 'sc', bb: 'mp', tt: 'mp', sn: 'cc' };

const uri = (f) => 'data:image/webp;base64,' + readFileSync(join(APP, 'public', f)).toString('base64');
const heroFile = (who) => (/^pip-/.test(who) ? `mascot/${who}.webp` : `avatars/fin/${who}.webp`);

/* ── the parts: solid blocks with a thick lower edge, as in the games themselves ── */
const INK = '#14161A', PAPER = '#FFFDF8', K = { y: '#FFC233', p: '#FF8FB1', b: '#9DB8FF', g: '#C6F065', o: '#FFB07A', v: '#C9A7FF', a: '#7FE3F2', ok: '#8BE04E', red: '#F0503C' };
const EDGE = 'rgba(20,22,26,.24)';
const block = (x, y, w, h, fill, o = {}) => { const r = o.r ?? 16, e = o.e ?? 7;
  return `<g transform="rotate(${o.rot || 0} ${x + w / 2} ${y + h / 2})"><rect x="${x}" y="${y + e}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/><rect x="${x}" y="${y + e}" width="${w}" height="${h}" rx="${r}" fill="${EDGE}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>${o.in || ''}</g>`; };
const hero = (src, x, y, s, o = {}) => `<g transform="rotate(${o.rot || 0} ${x} ${y})"><image href="${src}" x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" filter="url(#sh)"/></g>`;
const star = (x, y, r, c) => `<path transform="translate(${x} ${y}) scale(${r / 10})" fill="${c}" d="M0-10C1.4-2.8 2.8-1.4 10 0 2.8 1.4 1.4 2.8 0 10-1.4 2.8-2.8 1.4-10 0-2.8-1.4-1.4-2.8 0-10Z"/>`;
const floor = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.1}" fill="rgba(20,22,26,.2)"/>`;
/* a coin seen face on, and a coin seen edge on in a stack — drawn, never a currency sign */
const coin = (x, y, r, d) => `<circle cx="${x}" cy="${y + r * 0.16}" r="${r}" fill="#B57E10"/><circle cx="${x}" cy="${y}" r="${r}" fill="#F7C948"/><circle cx="${x}" cy="${y}" r="${r * 0.68}" fill="none" stroke="#C98A08" stroke-width="${r * 0.12}"/><circle cx="${x - r * 0.3}" cy="${y - r * 0.3}" r="${r * 0.18}" fill="#FFF3C4"/>`;
const disc = (x, y, w) => `<ellipse cx="${x}" cy="${y + 4}" rx="${w}" ry="${w * 0.28}" fill="#B57E10"/><ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.28}" fill="#F7C948"/><ellipse cx="${x}" cy="${y}" rx="${w * 0.72}" ry="${w * 0.18}" fill="none" stroke="#C98A08" stroke-width="2"/>`;
const tick = (x, y, s, c = INK) => `<path d="M${x - s * 0.5} ${y}l${s * 0.35} ${s * 0.35} ${s * 0.65}-${s * 0.75}" fill="none" stroke="${c}" stroke-width="${s * 0.22}" stroke-linecap="round" stroke-linejoin="round"/>`;
const lines = (x, y, w, n, c = '#D9D2C2', gap = 16) => Array.from({ length: n }, (_, i) => `<rect x="${x}" y="${y + i * gap}" width="${i === n - 1 ? w * 0.6 : w}" height="7" rx="3.5" fill="${c}"/>`).join('');

/* ── one scene a game: (dusk, character) → svg inside 576 × 324 ── */
const SCENE = {
  /* Stall of My Own: an awning over a counter of crates, the mango behind it */
  so: (d, h) => `${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${40 + i * 70} 34h70v46a35 22 0 0 1-70 0Z" fill="${i % 2 ? PAPER : K.red}"/>`).join('')}
    <rect x="34" y="26" width="508" height="14" rx="7" fill="${d ? '#C9CED8' : INK}"/>
    ${hero(h, 288, 178, 230)}
    ${[[52, K.y], [148, K.g], [384, K.o], [480, K.p]].map(([x, c]) => block(x, 226, 92, 66, '#C98A4B', { r: 12, in: [0, 1, 2].map((k) => `<circle cx="${x + 20 + k * 26}" cy="222" r="15" fill="${c}"/>`).join('') })).join('')}`,
  /* the Market Game: three company sheets fanned out, a magnifying glass, Pip reading */
  m40: (d, h) => `${[[36, -8, K.b], [112, -2, K.y], [394, 6, K.g]].map(([x, r, c]) => block(x, 60, 128, 172, PAPER, { r: 18, rot: r, in: `<rect x="${x + 16}" y="78" width="54" height="16" rx="8" fill="${c}"/>${lines(x + 16, 108, 96, 5)}` })).join('')}
    <g transform="translate(470 222) rotate(-30)"><rect x="-8" y="34" width="16" height="60" rx="8" fill="${d ? '#C9CED8' : INK}"/><circle r="40" fill="rgba(255,255,255,.35)" stroke="${d ? '#C9CED8' : INK}" stroke-width="12"/></g>
    ${floor(270, 306, 90)}${hero(h, 270, 176, 270)}${star(214, 40, 12, '#fff')}${star(330, 30, 9, '#fff')}`,
  /* Smart Choices: a message with a hook, two shelf tags, the postie between */
  sc: (d, h) => `<g><path d="M40 46h150a20 20 0 0 1 20 20v58a20 20 0 0 1-20 20h-96l-30 26 6-26H40a20 20 0 0 1-20-20V66a20 20 0 0 1 20-20Z" fill="${EDGE}" transform="translate(0 7)"/><path d="M40 46h150a20 20 0 0 1 20 20v58a20 20 0 0 1-20 20h-96l-30 26 6-26H40a20 20 0 0 1-20-20V66a20 20 0 0 1 20-20Z" fill="${PAPER}"/>${lines(40, 70, 148, 3)}<circle cx="190" cy="52" r="18" fill="${K.red}"/><rect x="186" y="40" width="8" height="15" rx="4" fill="#fff"/><circle cx="190" cy="62" r="4" fill="#fff"/></g>
    ${[[392, 70, K.y, -6], [470, 120, K.ok, 7]].map(([x, y, c, r]) => block(x, y, 86, 120, PAPER, { r: 14, rot: r, in: `<circle cx="${x + 43}" cy="${y + 14}" r="7" fill="${c}" stroke="${EDGE}" stroke-width="2"/>${[0, 1, 2].map((k) => `<rect x="${x + 16 + k * 20}" y="${y + 34}" width="14" height="24" rx="5" fill="${c}"/>`).join('')}<rect x="${x + 16}" y="${y + 74}" width="54" height="22" rx="8" fill="${INK}"/>` })).join('')}
    ${floor(282, 306, 86)}${hero(h, 282, 178, 262)}`,
  /* the Month Planner: a calendar page, bills ticked off, the watch */
  mp: (d, h) => { const q = d ? '#4A525E' : '#EFE8DA', s = d ? '#2F353E' : PAPER; return `
    ${block(316, 40, 228, 240, s, { r: 26, rot: 4, in: `<path d="M316 100V66a26 26 0 0 1 26-26h176a26 26 0 0 1 26 26v34Z" fill="${K.red}"/>${[370, 490].map((x) => `<rect x="${x - 7}" y="22" width="14" height="44" rx="7" fill="${d ? '#F7F5EF' : INK}"/>`).join('')}
      ${[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => { const x = 336 + c * 50, y = 116 + r * 50, on = r < 1 || (r === 1 && c < 2); return `<rect x="${x}" y="${y}" width="40" height="40" rx="12" fill="${on ? K.ok : q}"/>${on ? tick(x + 18, y + 22, 18) : ''}`; }).join('')).join('')}` })}
    ${floor(160, 306, 92)}${hero(h, 160, 168, 290, { rot: -4 })}${star(300, 40, 12, '#fff')}${star(40, 70, 11, '#fff')}`; },
  /* Compound Climb: a coin tower climbing towards its line, the crane beside it */
  cc: (d, h) => `<line x1="300" y1="70" x2="560" y2="70" stroke="#fff" stroke-width="6" stroke-dasharray="16 12" stroke-linecap="round" opacity=".9"/>
    <rect x="544" y="34" width="6" height="40" fill="${d ? '#F7F5EF' : INK}"/><path d="M550 34l26 10-26 10Z" fill="${K.red}"/>
    ${floor(420, 300, 86)}${Array.from({ length: 15 }, (_, i) => disc(420, 288 - i * 13, 54)).join('')}
    ${coin(330, 110, 18)}${coin(500, 140, 14)}${coin(352, 196, 12)}
    ${floor(170, 306, 96)}${hero(h, 170, 178, 290)}${star(300, 40, 12, '#fff')}${star(60, 60, 10, '#fff')}`,
  /* Save or Borrow?: the weeks as a strip, coins dropping into the bank */
  sb: (d, h) => `${block(28, 232, 520, 60, d ? '#2F353E' : PAPER, { r: 18, in: Array.from({ length: 8 }, (_, i) => `<rect x="${44 + i * 63}" y="246" width="50" height="32" rx="9" fill="${i < 5 ? K.ok : i === 5 ? K.y : d ? '#4A525E' : '#EFE8DA'}"/>${i < 5 ? tick(66 + i * 63, 263, 14) : ''}`).join('') })}
    ${coin(118, 60, 20)}${coin(170, 106, 16)}${coin(420, 72, 18)}${coin(470, 128, 14)}
    ${hero(h, 290, 132, 236)}${star(60, 140, 11, '#fff')}${star(530, 40, 12, '#fff')}`,
  /* Change Rush: coins falling down four lanes into the jar */
  cr: (d, h) => `${[0, 1, 2, 3].map((l) => `<rect x="${40 + l * 130}" y="0" width="110" height="324" rx="20" fill="rgba(255,255,255,${d ? 0.06 : 0.16})"/>`).join('')}
    ${[[95, 52, 22], [225, 120, 17], [355, 30, 20], [485, 90, 24], [95, 180, 14], [485, 210, 16]].map(([x, y, r]) => coin(x, y, r)).join('')}
    ${floor(288, 312, 100)}${hero(h, 288, 214, 210)}`,
  /* Market Storm: a cloud raining over a line that falls and holds, the duck riding it out */
  st: (d, h) => `<g transform="translate(330 44)"><circle cx="40" cy="40" r="34" fill="#E8ECF4"/><circle cx="92" cy="28" r="42" fill="#F3F5FA"/><circle cx="150" cy="44" r="32" fill="#E8ECF4"/><rect x="20" y="40" width="160" height="38" rx="19" fill="#F3F5FA"/>
      ${[30, 70, 110, 150].map((x, i) => `<path d="M${x} ${92 + (i % 2) * 8}l-8 22" stroke="${d ? '#9DB8FF' : '#fff'}" stroke-width="6" stroke-linecap="round"/>`).join('')}<path d="M98 82l-20 40h18l-12 34 34-48H98l12-26Z" fill="${K.y}"/></g>
    ${block(24, 188, 250, 110, PAPER, { r: 20, in: `<polyline points="44,214 84,226 116,252 150,272 184,262 216,266 252,258" fill="none" stroke="${K.red}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/><line x1="44" y1="214" x2="252" y2="214" stroke="${INK}" stroke-width="3" stroke-dasharray="8 7" opacity=".5"/>` })}
    ${hero(h, 200, 110, 210)}`,
  /* the Market Cup: a cup on a podium of four bars, the calf beside it */
  mc: (d, h) => `${[[332, 120, K.b], [392, 80, K.y], [452, 150, K.g], [512, 170, K.p]].map(([x, y, c]) => block(x, y, 48, 292 - y, c, { r: 12 })).join('')}
    <g transform="translate(396 10)"><path d="M6 14h48v18a24 24 0 0 1-48 0Z" fill="${K.y}" stroke="#C98A08" stroke-width="4"/><path d="M6 20H-6a12 12 0 0 0 12 16M54 20h12a12 12 0 0 1-12 16" fill="none" stroke="#C98A08" stroke-width="4"/><rect x="24" y="54" width="12" height="10" fill="#C98A08"/><rect x="14" y="62" width="32" height="8" rx="3" fill="#C98A08"/></g>
    ${floor(170, 306, 100)}${hero(h, 170, 174, 290)}${star(300, 46, 12, '#fff')}${star(560, 60, 10, '#fff')}`,
  /* Main Street: a ring of shopfronts round the road, a die, the brick */
  mn: (d, h) => { const sq = []; const cs = [K.g, K.y, K.p, K.b, K.o, K.v];
    for (let i = 0; i < 6; i++) sq.push([300 + i * 44, 30]); for (let i = 1; i < 5; i++) sq.push([520, 30 + i * 52]); for (let i = 4; i >= 0; i--) sq.push([300 + i * 44, 238]); for (let i = 4; i >= 1; i--) sq.push([300, 30 + i * 52]);
    return `<rect x="330" y="68" width="182" height="164" rx="12" fill="${d ? '#2F353E' : '#4A4E55'}"/><rect x="340" y="78" width="162" height="144" rx="10" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="10 8"/>
      ${sq.map(([x, y], i) => block(x, y, 40, 46, PAPER, { r: 8, e: 5, in: `<rect x="${x}" y="${y}" width="40" height="10" rx="5" fill="${cs[i % cs.length]}"/>` })).join('')}
      ${block(384, 116, 64, 64, PAPER, { r: 14, rot: 12, in: [[400, 132], [432, 132], [416, 148], [400, 164], [432, 164]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="${INK}"/>`).join('') })}
      ${floor(150, 306, 96)}${hero(h, 150, 176, 280)}${star(270, 50, 10, '#fff')}`; },
};

const comb = (op) => `<pattern id="comb" width="69.28" height="120" patternUnits="userSpaceOnUse" patternTransform="scale(.75)"><path d="M34.64 0L69.28 20V60L34.64 80L0 60V20ZM34.64 80V120" fill="none" stroke="#fff" stroke-width="2.4" stroke-opacity="${op}"/></pattern>`;
function svgFor(id, dusk) {
  const L = LOOKS[id], [g, g2] = dusk ? L.dusk : L.day;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${comb(dusk ? 0.055 : 0.2)}
    <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="7" stdDeviation="5" flood-color="#14161A" flood-opacity=".3"/></filter></defs>
    <rect width="${W}" height="${H}" fill="${g}"/><circle cx="${W / 2}" cy="${H * 0.52}" r="150" fill="${g2}"/><rect width="${W}" height="${H}" fill="url(#comb)"/>
    ${SCENE[id](dusk, uri(heroFile(L.who)))}</svg>`;
}

const want = process.argv.slice(2), ids = CARDS.filter((k) => !want.length || want.includes(k));
const b = await chromium.launch({ executablePath: process.env.CHROMIUM || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined) });
const pg = await (await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })).newPage();
const tmp = mkdtempSync(join(tmpdir(), 'bz-play-'));
for (const id of ids) for (const dusk of [false, true]) {
  await pg.setContent(`<!doctype html><html><body style="margin:0;overflow:hidden">${svgFor(id, dusk)}</body></html>`);
  await pg.evaluate(() => Promise.all([...document.querySelectorAll('image')].map((i) => { const m = new Image(); m.src = i.getAttribute('href'); return m.decode(); })));
  await pg.waitForTimeout(40);
  await pg.screenshot({ path: join(tmp, `${id}${dusk ? '-night' : ''}.png`), clip: { x: 0, y: 0, width: W, height: H } });
}
await b.close();
/* to WebP by Pillow, named by content (the old file for a picture goes when its new one lands) */
const out = execFileSync('python3', ['-I', '-c', `
import sys,glob,os,hashlib,io
from PIL import Image
for f in sorted(glob.glob(sys.argv[1]+'/*.png')):
    b=io.BytesIO(); Image.open(f).convert('RGB').resize((${W},${H}),Image.LANCZOS).save(b,'WEBP',quality=78,method=6)
    d=b.getvalue(); h=hashlib.sha1(d).hexdigest()[:10]; n='play-'+os.path.basename(f)[:-4]+'-'+h+'.webp'
    open(os.path.join(sys.argv[2],n),'wb').write(d); print(os.path.basename(f)[:-4]+' '+n+' '+str(len(d)))
`, tmp, ART]).toString().trim().split('\n');
rmSync(tmp, { recursive: true });
const made = Object.fromEntries(out.map((l) => { const [k, n, sz] = l.split(' '); console.log(`${n.padEnd(36)} ${(sz / 1024).toFixed(1)} KB`); return [k, n]; }));
/* keep the pictures of cards not re-drawn this run; drop every file no card names any more */
const prev = existsSync(join(SRC, 'covers-gen.js')) ? readFileSync(join(SRC, 'covers-gen.js'), 'utf8') : '';
const named = (k) => made[k] || ((prev.match(new RegExp(`'${k}': \\{[^}]*?\\./art/(play-${k}-[0-9a-f]{10}\\.webp)`)) || [])[1]) || null;
const nightNamed = (k) => made[k + '-night'] || ((prev.match(new RegExp(`\\./art/(play-${k}-night-[0-9a-f]{10}\\.webp)`)) || [])[1]) || null;
const rows = [...CARDS.map((k) => [k, k]), ...Object.entries(ALIAS)].map(([k, v]) => {
  const d = named(v), n = nightNamed(v); if (!d || !n) throw new Error('no picture for ' + v);
  return `  '${k}': { w: ${W}, h: ${H}, look: '${v}', src: new URL('./art/${d}', import.meta.url).href, night: new URL('./art/${n}', import.meta.url).href },`;
});
writeFileSync(join(SRC, 'covers-gen.js'), `/* covers-gen.js — the games' pictures on Play, Explore and My Feed: one a game, day and dusk,
   drawn in code from the game's own look (gamekit.js LOOKS: its colour and its character).
   Generated by tools/play-cards.mjs, never hand-edit. An old card's id (a retired game) wears
   the picture of the card that absorbed it. */

export const COVERS = {
${rows.join('\n')}
};
`);
const keep = new Set([...CARDS.map(named), ...CARDS.map(nightNamed)]);
for (const f of readdirSync(ART)) if ((/^play-/.test(f) && !keep.has(f)) || /^covers-gen-[0-9a-f]+\.webp$/.test(f)) { unlinkSync(join(ART, f)); console.log('removed', f); }
console.log(`${Object.keys(made).length} pictures · src/covers-gen.js`);
