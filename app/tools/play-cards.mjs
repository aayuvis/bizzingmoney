/* play-cards.mjs — THE GAMES' PICTURES (owner, 26 Dec 2026, after Bizzing Bee's play-cards.cjs).
   A game's picture is the game: its own solid colour and honeycomb, READ from gamekit.js LOOKS
   (never typed here), its own character (the same LOOKS row, the town's own avatar file), and
   its painted scene that says what is played — a coin tower, a storm over a falling line, a
   board with a die — drawn with an AI image model from a written brief (tools/gemini-art.py,
   which also re-lights it for dusk). Two pictures a game, day and dusk. No word is on any of
   them, no currency sign (currency is a setting), no person.

     node tools/play-cards.mjs [id …]     → src/art/play-<id>[-night]-<hash>.webp and src/covers-gen.js

   RUN IT AGAIN when a look's colour, a character or a scene changes: test/play-pictures.mjs reads the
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
const { LOOKS, HERO_AT } = await import('../src/gamekit.js');
/* the cards on Play (and every old card that forwards to one) */
export const CARDS = ['so', 'm40', 'sc', 'mp', 'cc', 'sb', 'cr', 'st', 'mc', 'mn', 'shift'];
const ALIAS = { sr: 'so', nw: 'sc', ss: 'sc', bb: 'mp', tt: 'mp', sn: 'cc' };

const uri = (f) => 'data:image/webp;base64,' + readFileSync(join(APP, 'public', f)).toString('base64');
const heroFile = (who) => (/^pip-/.test(who) ? `mascot/${who}.webp` : `avatars/fin/${who}.webp`);

/* ── the picture: the game's painted scene (public/games/scene-<id>-{day,dusk}.webp, drawn by an AI
   image model from tools/gemini-art.py's brief, cut off its ground) on the look's own field, and the
   game's character stood on the left from its own file — the same parts, in the same places, as
   the game's start page (gamekit.js HERO_AT, sceneBox) ── */
const floor = (x, y, w) => `<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${w * 0.1}" fill="rgba(20,22,26,.2)"/>`;
const scene = (id, dusk) => `<image href="${uri(`games/scene-${id}-${dusk ? 'dusk' : 'day'}.webp`)}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>`;
const hero = (src) => { const s = H * HERO_AT.s, x = W * HERO_AT.x, y = H * HERO_AT.y;
  return `${floor(x + s / 2, y + s * 0.97, s * 0.34)}<image href="${src}" x="${x}" y="${y}" width="${s}" height="${s}" filter="url(#sh)"/>`; };

const comb = (op) => `<pattern id="comb" width="69.28" height="120" patternUnits="userSpaceOnUse" patternTransform="scale(.75)"><path d="M34.64 0L69.28 20V60L34.64 80L0 60V20ZM34.64 80V120" fill="none" stroke="#fff" stroke-width="2.4" stroke-opacity="${op}"/></pattern>`;
function svgFor(id, dusk) {
  const L = LOOKS[id], [g, g2] = dusk ? L.dusk : L.day;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${comb(dusk ? 0.055 : 0.2)}
    <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="7" stdDeviation="5" flood-color="#14161A" flood-opacity=".3"/></filter></defs>
    <rect width="${W}" height="${H}" fill="${g}"/><circle cx="${W / 2}" cy="${H * 0.52}" r="150" fill="${g2}"/><rect width="${W}" height="${H}" fill="url(#comb)"/>
    ${scene(id, dusk)}${hero(uri(heroFile(L.who)))}</svg>`;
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
    im=Image.open(f).convert('RGB').resize((${W},${H}),Image.LANCZOS); q=80
    while True:
        b=io.BytesIO(); im.save(b,'WEBP',quality=q,method=6)
        if b.tell()<=38*1024 or q<=40: break
        q-=4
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
   its painted scene (public/games, tools/gemini-art.py) and its character on the game's own
   look (gamekit.js LOOKS: its colour and its character).
   Generated by tools/play-cards.mjs, never hand-edit. An old card's id (a retired game) wears
   the picture of the card that absorbed it. */

export const COVERS = {
${rows.join('\n')}
};
`);
const keep = new Set([...CARDS.map(named), ...CARDS.map(nightNamed)]);
for (const f of readdirSync(ART)) if ((/^play-/.test(f) && !keep.has(f)) || /^covers-gen-[0-9a-f]+\.webp$/.test(f)) { unlinkSync(join(ART, f)); console.log('removed', f); }
console.log(`${Object.keys(made).length} pictures · src/covers-gen.js`);
