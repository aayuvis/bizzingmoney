/* layout.mjs — the five tabs (owner, 26 Dec 2026: exactly Bizzing Bee's Today · Learn · Review ·
   Explore · Me, replacing the old layout outright). Bee's tests/simple-layout.cjs, for Money.
   Drives the BUILT app in Chromium; run `npm run build` first.

     draw    all five tabs draw: one h1 that is the tab's name, its tab lit, at most one honey
             (filled) button on each — exactly one on Today — and nothing threw
     swipe   a swipe turns the tabs on touch, ← → on a keyboard; an edge start is the browser's
             Back; nothing past either end; never inside an activity, a dialog or a field
     frame   every activity opens full screen with ONE close and no tabs, and the close comes
             back to the tab it was opened from
     doors   Explore has a door for every game, Library tool, building and story — read from
             the app's own lists (GAMES, LIB_TOOLS, PLACES, WORLDS), so a new one fails here
             until it has a door — plus My Feed, both shops, the Town and search
     fit     text fits at 360 · 390 · 768 · 1280, light and dark: no box narrower than its
             text, no word broken across lines, no page wider than the screen, nothing under
             13px, every control at least 44px, one font family on the tabs
     routes  every old route lands on the right thing (#/home → Today, #/atlas → Learn,
             #/play → Explore, #/me/rank → My progress …), and back leaves an activity
     big     Large text still grows the tabs, and the fit holds there too
     worlds  text on every tab meets WCAG AA in all six worlds, light and dark

   Every check was watched failing: BREAK=<name> injects the fault named in its section
   (an extra honey button, a lost data-swipe, a close that goes home, a missing door, a
   broken word / a 30px button / an overflowing label, a dead route, a shrunken title, a
   pale label) and
   the run must exit 1. ONLY=<section,...> runs a part; it never exits 0. */
import { chromium } from 'playwright';
import { serve, BASE } from './serve.mjs';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const ROOT = fileURLToPath(new URL('../build', import.meta.url));
const srv = await serve(ROOT);
const URL0 = `http://localhost:${srv.address().port}${BASE}`;
const BREAK = process.env.BREAK || '', ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
const exe = process.env.CHROMIUM || (existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined);
const browser = await chromium.launch({ executablePath: exe });
let pass = 0, fail = 0;
const ok = (name, cond, extra = '') => { if (cond) pass++; else fail++; console.log(`${cond ? '  ok  ' : '  FAIL'} ${name}${extra ? '   ' + extra : ''}`); };
const TABS = [['today', 'Today'], ['learn', 'Learn'], ['review', 'Review'], ['explore', 'Explore'], ['me', 'Me']];

async function open(vp, { mobile = false, scheme = 'light', q = '?demo', text = null } = {}) {
  const ctx = await browser.newContext({ viewport: vp, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1, colorScheme: scheme });
  if (text) await ctx.addInitScript((t) => { try { localStorage.setItem('bzf_device_text', JSON.stringify(t)); } catch (e) {} }, text);
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL0 + q + '#/today'); await page.waitForSelector('.n5-page[data-page="today"]');
  await page.evaluate(() => { const o = document.querySelector('.ov [data-act="closeOv"]'); if (o) o.click(); });
  return { ctx, page, errors };
}
const go = async (page, h, wait = 450) => { await page.evaluate((x) => { location.hash = x; }, h); await page.waitForTimeout(wait); };
const at = (page) => page.evaluate(() => ({ hash: location.hash, page: (document.querySelector('.n5-page') || { dataset: {} }).dataset.page || '', focus: !!document.querySelector('.n5-focus') }));

/* ── draw ── */
async function draw() {
  for (const [label, vp, mobile] of [['phone', { width: 390, height: 844 }, true], ['desk', { width: 1280, height: 860 }, false]]) {
    const { ctx, page, errors } = await open(vp, { mobile });
    const bad = [];
    for (const [k, name] of TABS) {
      await go(page, '#/' + k, k === 'explore' ? 900 : 450);
      if (BREAK === 'honey' && k === 'review') await page.evaluate(() => document.querySelector('.n5-page').insertAdjacentHTML('beforeend', '<button class="n5-go">Go</button>'));
      const v = await page.evaluate(() => ({ page: (document.querySelector('.n5-page') || { dataset: {} }).dataset.page, h1: [...document.querySelectorAll('main h1')].map((h) => h.textContent.trim()),
        lit: [...document.querySelectorAll('.n5-tab[aria-current="page"]')].filter((t) => t.offsetParent).map((t) => t.dataset.n5tab),
        honey: [...document.querySelectorAll('.n5-go, main .btn:not(.ghost)')].filter((b) => b.offsetParent && !b.disabled).length, focus: !!document.querySelector('.n5-focus') }));
      const want = k === 'today' ? v.honey === 1 : v.honey <= 1;
      if (v.page !== k || v.h1.join() !== name || v.lit.join() !== k || !want || v.focus) bad.push(k + ' ' + JSON.stringify(v));
    }
    ok(`draw ${label}: all five tabs draw — their name as the one h1, their tab lit, one honey button on Today and at most one on the rest`, !bad.length, bad.join(' | '));
    ok(`draw ${label}: nothing threw`, !errors.length, errors.slice(0, 2).join(' | '));
    await ctx.close();
  }
}

/* ── swipe ── */
const swipe = (page, x0, x1, y = 420) => page.evaluate(([a, b, yy]) => {
  const el = document.elementFromPoint(a, yy) || document.querySelector('.n5-main');
  const t = (x) => new Touch({ identifier: 7, target: el, clientX: x, clientY: yy });
  el.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [t(a)], changedTouches: [t(a)] }));
  el.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], changedTouches: [t(b)] }));
}, [x0, x1, y]);
async function swipes() {
  const { ctx, page, errors } = await open({ width: 390, height: 844 }, { mobile: true });
  if (BREAK === 'swipe') await page.evaluate(() => { const ob = new MutationObserver(() => document.querySelectorAll('[data-swipe]').forEach((e) => e.removeAttribute('data-swipe'))); ob.observe(document.body, { childList: true, subtree: true }); document.querySelectorAll('[data-swipe]').forEach((e) => e.removeAttribute('data-swipe')); });
  const seen = [];
  const step = async (a, b) => { await swipe(page, a, b); await page.waitForTimeout(400); seen.push((await at(page)).page); };
  await step(300, 90);  /* left: next */
  await step(300, 90);
  await step(90, 300);  /* right: back */
  await step(10, 260);  /* from the very edge: the browser's Back, not ours */
  await step(300, 270); /* too short */
  await go(page, '#/me'); await step(300, 90);   /* past the end: nothing */
  ok('swipe: left turns to the next tab, right to the one before; an edge start, a short drag and the end turn nothing', seen.join() === 'learn,review,learn,learn,learn,me', seen.join());
  await go(page, '#/town'); await swipe(page, 300, 90); await page.waitForTimeout(400);
  ok('swipe: never inside an activity (the Town stays put)', (await at(page)).hash === '#/town');
  ok('swipe: nothing threw', !errors.length, errors.slice(0, 2).join(' | '));
  await ctx.close();
  const d = await open({ width: 1280, height: 860 });
  const keys = [];
  const key = async (k) => { await d.page.keyboard.press(k); await d.page.waitForTimeout(350); keys.push((await at(d.page)).page || (await at(d.page)).hash); };
  if (BREAK === 'swipe') await d.page.evaluate(() => { const ob = new MutationObserver(() => document.querySelectorAll('[data-swipe]').forEach((e) => e.removeAttribute('data-swipe'))); ob.observe(document.body, { childList: true, subtree: true }); });
  await key('ArrowRight'); await key('ArrowRight'); await key('ArrowLeft'); await key('ArrowLeft'); await key('ArrowLeft');
  ok('keys: → and ← turn the tabs, nothing before Today', keys.join() === 'learn,review,learn,today,today', keys.join());
  await d.page.evaluate(() => window.BZF.fire('search')); await d.page.waitForSelector('#srch');
  await d.page.focus('#srch'); await d.page.keyboard.press('ArrowRight'); await d.page.waitForTimeout(300);
  const inField = await at(d.page);
  await d.page.evaluate(() => window.BZF.fire('closeOv'));
  await go(d.page, '#/town'); await d.page.keyboard.press('ArrowRight'); await d.page.waitForTimeout(350);
  const inAct = await at(d.page);
  ok('keys: never in a field or a dialog, and never inside an activity', inField.page === 'today' && inAct.hash === '#/town', JSON.stringify({ inField, inAct }));
  await d.ctx.close();
}

/* ── frame ── */
const DOORS = [
  ['today', '[data-n5=go]'], ['today', '[data-n5=ring]'],
  ['learn', '.upnext'], ['learn', '.n5-tile[data-door="story:market"]'],
  ['review', '[data-door="coach"]'], ['review', '[data-door="mistakes"], [data-n5="tryagain"] [data-arg="mistakes"]'], ['review', '.n5-row[href="#/sprint"]'],
  ['explore', '[data-door="town"]'], ['explore', '[data-door="game:sc"]'], ['explore', '[data-door="game:m40"]'], ['explore', '[data-door="place:wallet"]'],
  ['explore', '[data-door="tool:loan"]'], ['explore', '[data-door="store"]'], ['explore', '[data-door="shop"]'], ['explore', '[data-door="feed"]'],
  ['me', '.n5-row[href="#/progress"]'], ['me', '.n5-row[href="#/collection/medals"]'], ['me', '.n5-row[href="#/parents"]'],
];
async function frame() {
  for (const [label, vp, mobile] of [['phone', { width: 390, height: 844 }, true], ['desk', { width: 1280, height: 860 }, false]]) {
    const { ctx, page, errors } = await open(vp, { mobile });
    const bad = [];
    for (const [tab, sel] of DOORS) {
      await go(page, '#/' + tab, tab === 'explore' ? 900 : 450);
      const el = page.locator(sel).first();
      if (!(await el.count())) { bad.push(`${tab}: no ${sel}`); continue; }
      await el.scrollIntoViewIfNeeded(); await el.click(); await page.waitForTimeout(650);
      const f = await page.evaluate(() => ({ focus: !!document.querySelector('.n5-focus'), x: [...document.querySelectorAll('.n5-x, .gk-x')].filter((e) => e.offsetParent).length,
        tabs: [...document.querySelectorAll('.n5-tab')].filter((e) => e.offsetParent).length, h1: document.querySelectorAll('main h1').length, say: ([...document.querySelectorAll('.n5-x, .gk-x')].find((e) => e.offsetParent) || { getAttribute: () => '' }).getAttribute('aria-label'),
        game: !!document.querySelector('.gk-x') }));
      if (!f.focus || f.x !== 1 || f.tabs || f.h1 !== 1) { bad.push(`${tab} ${sel} → ${JSON.stringify(f)}`); await go(page, '#/today'); continue; }
      if (BREAK === 'frame') await page.evaluate(() => { const x = [...document.querySelectorAll('.n5-x, .gk-x')].find((e) => e.offsetParent); x.dataset.act = 'nav'; x.dataset.arg = 'home'; });
      await page.locator('.n5-x:visible, .gk-x:visible').first().click(); await page.waitForTimeout(450);
      const back = await at(page);
      if (back.focus || back.page !== tab || back.hash !== '#/' + tab || !(new RegExp('back to ' + TABS.find((t) => t[0] === tab)[1] + '$').test(f.say) || (f.game && /^Leave /.test(f.say)))) bad.push(`${tab} ${sel} close → ${JSON.stringify({ ...back, say: f.say })}`);
    }
    ok(`frame ${label}: every activity opens full screen with one close and no tabs, and the close comes back to its tab (${DOORS.length} doors)`, !bad.length, bad.slice(0, 4).join(' | '));
    /* a game: its title card, then the game itself, in the frame; the close ends it and comes back */
    await go(page, '#/explore', 900); await page.click('[data-door="game:cr"]'); await page.waitForSelector('.gintro');
    await page.click('[data-act="gbegin"]'); await page.waitForTimeout(800);
    const g = await page.evaluate(() => ({ game: !!window.BZF.R.game, focus: !!document.querySelector('.n5-focus .gplay'), x: [...document.querySelectorAll('.n5-x, .gk-x')].filter((e) => e.offsetParent).length }));
    await page.locator('.n5-x:visible, .gk-x:visible').first().click(); await page.waitForTimeout(450);
    const gb = await page.evaluate(() => ({ game: !!window.BZF.R.game, page: (document.querySelector('.n5-page') || { dataset: {} }).dataset.page }));
    ok(`frame ${label}: a game plays in the frame, and its close ends it and comes back to Explore`, g.game && g.focus && g.x === 1 && !gb.game && gb.page === 'explore', JSON.stringify({ g, gb }));
    ok(`frame ${label}: nothing threw`, !errors.length, errors.slice(0, 2).join(' | '));
    await ctx.close();
  }
}

/* ── doors ── */
async function doors() {
  const { ctx, page, errors } = await open({ width: 1280, height: 860 });
  await go(page, '#/explore'); await page.waitForFunction(() => document.querySelectorAll('[data-door^="game:"] img').length >= 10, null, { timeout: 8000 }).catch(() => {});
  if (BREAK === 'doors') await page.evaluate(() => document.querySelector('[data-door="tool:grow"]').remove());
  const r = await page.evaluate(() => {
    const L = window.BZF.doors(), has = (d) => !!document.querySelector(`[data-door="${d}"]`), pic = (d) => { const e = document.querySelector(`[data-door="${d}"] img`); return !!e && !!e.getAttribute('src'); };
    const want = [...L.games.map((x) => 'game:' + x), ...L.tools.map((x) => 'tool:' + x), ...L.places.map((x) => 'place:' + x), ...L.worlds.map((x) => 'story:' + x), 'feed', 'store', 'shop', 'town', 'search'];
    return { n: want.length, missing: want.filter((d) => !has(d)), bare: want.filter((d) => /^(game|tool|place|story):/.test(d) && has(d) && !pic(d)),
      groups: [...document.querySelectorAll('.n5-h3[data-group]')].map((h) => h.dataset.group).join() };
  });
  ok(`doors: Explore has a door for every game, Library tool, building and story in the app's own lists, and My Feed, both shops, the Town and search (${r.n})`, !r.missing.length, r.missing.join(' '));
  ok('doors: every game, tool, building and story door wears a picture (the games\' are arcade.js coverOf)', !r.bare.length, r.bare.join(' '));
  ok('doors: the games keep their Flagships · Train · Play grouping', r.groups === 'flagship,train,play', r.groups);
  ok('doors: nothing threw', !errors.length, errors.slice(0, 2).join(' | '));
  await ctx.close();
}

/* ── fit ── */
const FIT = () => {
  const out = { over: [], broken: [], small: [], tiny: [], faces: new Set(), wide: document.scrollingElement.scrollWidth > innerWidth + 1 ? document.scrollingElement.scrollWidth : 0 };
  const root = document.querySelector('.n5'); if (!root) return { ...out, faces: [] };
  const vis = (e) => { const r = e.getBoundingClientRect(), st = getComputedStyle(e); return r.width > 0 && r.height > 0 && st.visibility !== 'hidden' && st.display !== 'none'; };
  const name = (e) => (e.textContent || e.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 24);
  /* a box narrower than its text */
  root.querySelectorAll('*').forEach((e) => {
    if (!vis(e) || e.closest('svg') || !e.firstChild) return;
    const ox = getComputedStyle(e).overflowX;
    if ((ox === 'hidden' || ox === 'clip' || ox === 'visible') && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim()) && e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0) out.over.push(name(e) + ' ' + e.scrollWidth + '>' + e.clientWidth);
  });
  /* each text: no word on two lines, nothing under 13px, the family named */
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) {
    const el = n.parentElement; if (!n.textContent.trim() || !el || !vis(el) || el.closest('svg, .demobar')) continue;
    const st = getComputedStyle(el);
    if (parseFloat(st.fontSize) < 12.95) out.small.push(n.textContent.trim().slice(0, 20) + ' ' + st.fontSize);
    if (!el.closest('.n5-focus')) out.faces.add(st.fontFamily.split(',')[0].replace(/["']/g, '').trim());
    const re = /\S+/g; let m;
    while ((m = re.exec(n.textContent))) {
      if (/[-/·–—]/.test(m[0]) || m[0].length < 2) continue;
      const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
      const tops = new Set([...r.getClientRects()].filter((q) => q.width > 0.5).map((q) => Math.round(q.top)));
      if (tops.size > 1) out.broken.push(m[0]);
    }
  }
  /* every control at least 44px */
  root.querySelectorAll('a[href], button, input, select, [role=button]').forEach((e) => {
    if (!vis(e) || e.closest('.n5-focus')) return; const r = e.getBoundingClientRect();
    if (r.width < 43.5 || r.height < 43.5) out.tiny.push(name(e) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height));
  });
  return { ...out, faces: [...out.faces] };
};
async function fits() {
  const sizes = [['360', { width: 360, height: 780 }, true], ['390', { width: 390, height: 844 }, true], ['768', { width: 768, height: 1024 }, true], ['1280', { width: 1280, height: 860 }, false]];
  for (const [w, vp, mobile] of sizes) for (const scheme of ['light', 'dark']) {
    const { ctx, page, errors } = await open(vp, { mobile, scheme });
    const bad = { over: [], broken: [], small: [], tiny: [], wide: [], faces: new Set() };
    for (const [k] of TABS) {
      await go(page, '#/' + k, k === 'explore' ? 1000 : 500);
      if (BREAK === 'fit' && k === 'me') await page.evaluate(() => document.querySelector('.n5-stats').insertAdjacentHTML('afterbegin',
        '<div class="n5-stat"><b style="font-size:44px!important">Supercalifragilistic</b><span style="overflow-wrap:anywhere;width:40px;display:block">Extraordinarily</span><button style="height:30px">x</button><span style="font-size:11px">tiny</span></div>'));
      const r = await page.evaluate(FIT);
      for (const key of ['over', 'broken', 'small', 'tiny']) r[key].forEach((x) => bad[key].push(k + ': ' + x));
      if (r.wide) bad.wide.push(k + ' ' + r.wide);
      r.faces.forEach((f) => bad.faces.add(f));
    }
    const tag = `fit ${w} ${scheme}`;
    ok(`${tag}: no label wider than its box, and no page wider than the screen`, !bad.over.length && !bad.wide.length, bad.over.concat(bad.wide).slice(0, 4).join(' | '));
    ok(`${tag}: no word broken across lines`, !bad.broken.length, bad.broken.slice(0, 6).join(' | '));
    ok(`${tag}: nothing under 13px`, !bad.small.length, bad.small.slice(0, 4).join(' | '));
    ok(`${tag}: every control at least 44px`, !bad.tiny.length, bad.tiny.slice(0, 5).join(' | '));
    ok(`${tag}: one font family on the five tabs (Hanken Grotesk, three roles)`, [...bad.faces].join() === 'Hanken Grotesk', [...bad.faces].join());
    ok(`${tag}: nothing threw`, !errors.length, errors.slice(0, 2).join(' | '));
    await ctx.close();
  }
}

/* ── routes ── */
const ROUTES = [
  ['#/home', 'page', 'today'], ['#/today', 'page', 'today'], ['#/atlas', 'page', 'learn'], ['#/learn', 'page', 'learn'], ['#/review', 'page', 'review'],
  ['#/explore', 'page', 'explore'], ['#/play', 'page', 'explore'], ['#/arcade', 'page', 'explore'], ['#/me', 'page', 'me'],
  ['#/town', 'sel', '.n5-focus .townpage'], ['#/worlds', 'sel', '.n5-focus .townpage'], ['#/money/jars', 'nav', 'money'], ['#/money/wallet', 'nav', 'money'],
  ['#/feed', 'sel', '.n5-focus .bzf-card'], ['#/collection', 'sel', '.n5-focus .col-tabs'], ['#/collection/medals', 'sel', '.n5-focus .mgroup'], ['#/medals', 'nav', 'medals'],
  ['#/progress', 'sel', '.n5-focus .pcard'], ['#/me/rank', 'sel', '.n5-focus .pcard'], ['#/me/metrics', 'sel', '.n5-focus #metrics'],
  ['#/words', 'nav', 'words'], ['#/words/Interest', 'nav', 'words'], ['#/library', 'nav', 'library'], ['#/library/loan', 'sel', '.n5-focus .ltool'], ['#/coach', 'nav', 'coach'], ['#/mistakes', 'nav', 'mistakes'],
  ['#/sprint', 'nav', 'sprint'], ['#/store', 'nav', 'store'], ['#/shop', 'nav', 'shop'], ['#/market40', 'nav', 'market40'], ['#/story/market', 'sel', '.story'],
  ['#/play/sc', 'sel', '.n5-focus .gintro'], ['#/play/nw', 'sel', '.n5-focus .gintro'], ['#/atlas/c1b', 'card', 'c1b'], ['#/learn/c1b', 'card', 'c1b'], ['#/parents', 'nav', 'parents'],
];
async function routes() {
  const { ctx, page, errors } = await open({ width: 390, height: 844 }, { mobile: true });
  const bad = [];
  for (const [h, how, want] of (BREAK === 'routes' ? ROUTES.concat([['#/nowhere', 'page', 'explore']]) : ROUTES)) {
    await go(page, '#/today', 250); await go(page, h, 600);
    const v = await page.evaluate(() => ({ page: (document.querySelector('.n5-page') || { dataset: {} }).dataset.page || '', nav: window.BZF.R.s.ui.nav, card: window.BZF.R.s.kids[window.BZF.R.s.active].learn.openCard, h1: document.querySelectorAll('main h1').length }));
    const hit = how === 'page' ? v.page === want : how === 'nav' ? v.nav === want && v.h1 === 1 : how === 'card' ? v.card === want : await page.evaluate((s) => !!document.querySelector(s), want);
    if (!hit) bad.push(`${h} → ${JSON.stringify(v)}`);
    await page.evaluate(() => { window.BZF.fire('closeOv'); if (window.BZF.R.game) window.BZF.quitGame(); });
  }
  ok(`routes: every old route lands on its own thing (${ROUTES.length})`, !bad.length, bad.slice(0, 4).join(' | '));
  /* back: an activity opened from Today closes with the back button, onto Today; the arrival spelling is replaced, not stacked */
  await go(page, '#/today'); await page.click('[data-n5=go]'); await page.waitForTimeout(500);
  const inStop = await at(page);
  await page.goBack(); await page.waitForTimeout(500);
  const afterBack = await at(page);
  ok('routes: back leaves an activity for the tab it was opened from', inStop.focus && !afterBack.focus && afterBack.page === 'today', JSON.stringify({ inStop, afterBack }));
  ok('routes: nothing threw', !errors.length, errors.slice(0, 2).join(' | '));
  await ctx.close();
}

/* ── big: Large text ── */
async function big() {
  const sizes = [];
  for (const t of [null, 'large']) {
    const { ctx, page } = await open({ width: 390, height: 844 }, { mobile: true });
    if (t) { await page.evaluate(() => window.BZF.fire('text', 'large')); await page.waitForTimeout(300); }
    if (BREAK === 'big' && t) await page.addStyleTag({ content: 'html[data-text="large"] #app{zoom:1!important}' });
    sizes.push(await page.evaluate(() => Math.round(document.querySelector('.n5-page h1').getBoundingClientRect().height)));
    const r = await page.evaluate(FIT);
    if (t) ok('big: with Large text the tabs fit too — nothing over its box, no page wider than the phone, no broken word', !r.over.length && !r.wide && !r.broken.length, JSON.stringify({ over: r.over.slice(0, 3), wide: r.wide, broken: r.broken.slice(0, 3) }));
    await page.evaluate(() => window.BZF.fire('text', 'normal'));
    await ctx.close();
  }
  ok('big: Large text grows the tab pages (the setting wins over the layout)', sizes[1] > sizes[0], sizes.join(' → '));
}

/* ── worlds: AA on every tab, six worlds, light and dark (browser.mjs's CONTRAST, the same skips:
   text on a painting carries its own veil — the Atlas's map pins too) ── */
const CONTRAST = () => {
  const lum = (c) => { const v = c.map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
  const rgb = (s) => { const n = (s.match(/[\d.]+/g) || []).map(Number); return /^color\(srgb/.test(s) ? n.map((x, i) => i < 3 ? x * 255 : x) : n; };
  const bgOf = (el) => { for (let p = el; p; p = p.parentElement) { const c = rgb(getComputedStyle(p).backgroundColor); if (c.length >= 3 && (c.length < 4 || c[3] > 0.9)) return c.slice(0, 3); if (getComputedStyle(p).backgroundImage !== 'none') return null; } return rgb(getComputedStyle(document.body).backgroundColor).slice(0, 3); };
  const bad = [];
  const walker = document.createTreeWalker(document.querySelector('.n5'), NodeFilter.SHOW_TEXT);
  for (let n; (n = walker.nextNode());) {
    const el = n.parentElement; if (!n.textContent.trim() || !el.offsetParent) continue;
    if (el.closest('.continue,.cover,.poster,.actban,.town,svg,.aboard,.demobar,details:not([open]) > :not(summary)')) continue;
    const st = getComputedStyle(el); if (+st.opacity < 1) continue;
    const bg = bgOf(el); if (!bg) continue;
    const fg = rgb(st.color); const a = fg[3] == null ? 1 : fg[3];
    const mix = fg.slice(0, 3).map((x, i) => x * a + bg[i] * (1 - a));
    const L1 = lum(mix), L2 = lum(bg), cr = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const big = parseFloat(st.fontSize) >= 18.66 || (parseFloat(st.fontSize) >= 14 && +st.fontWeight >= 700);
    if (cr < (big ? 3 : 4.5)) bad.push(`${n.textContent.trim().slice(0, 24)} ${cr.toFixed(2)}`);
  }
  return bad;
};
async function worlds() {
  for (const scheme of ['light', 'dark']) {
    const { ctx, page, errors } = await open({ width: 390, height: 844 }, { mobile: true, scheme });
    await page.evaluate(() => { window.BZF.R.s.settings.plan = 'family'; window.BZF.R.s.settings.tester = true; });
    const bad = [];
    for (const w of await page.evaluate(() => window.BZF.looks.map((x) => x.id))) {
      await page.evaluate((id) => window.BZF.fire('look', id), w); await page.waitForTimeout(150);
      for (const [k] of TABS) {
        await go(page, '#/' + k, k === 'explore' ? 700 : 350);
        if (BREAK === 'worlds' && k === 'review') await page.evaluate(() => document.querySelector('.n5-page').insertAdjacentHTML('beforeend', '<p class="n5-tag" style="color:#ddd">pale</p>'));
        const r = await page.evaluate(CONTRAST); if (r.length) bad.push(`${w}/${k}: ${r.slice(0, 2).join(', ')}`);
      }
    }
    ok(`worlds ${scheme}: text on all five tabs meets AA in every world (tester's chip on)`, !bad.length, bad.slice(0, 4).join(' | '));
    ok(`worlds ${scheme}: nothing threw`, !errors.length, errors.slice(0, 2).join(' | '));
    await ctx.close();
  }
}

const PARTS = { draw, swipe: swipes, frame, doors, fit: fits, routes, big, worlds };
for (const [k, f] of Object.entries(PARTS)) {
  if (ONLY && !ONLY.includes(k)) continue;
  try { await f(); } catch (e) { ok(`${k}: the run completed`, false, String(e.message || e).split('\n')[0]); }
}
await browser.close(); srv.close();
console.log(`\n${pass}/${pass + fail} passed${BREAK ? ' (BREAK=' + BREAK + ')' : ''}`);
if (fail || ONLY) process.exit(1);
