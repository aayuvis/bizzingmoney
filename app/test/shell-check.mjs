/* shell-check.mjs — hold Bizzing Money's chrome and Today to Bizzing Bee's FIVE-TAB layout,
   by measurement (re-measured 26 Dec 2026, when the owner chose exactly Bee's five tabs and
   replaced the old layout outright).

   The owner's note that started this file (2 Oct 2026): "the top nav is not spaced and does
   not operate like Bizzing Bee." Prose let five apps drift five ways; this measures instead.
   The old reference (Bee's family top bar, its tab row and the three Home rows) went with
   the layout it measured. REF below was measured from Bee's live five-tab build ("Bee
   Simple": .sbs-rail, .sbs-bar, .sbs-page, .sbs-now, .sbs-go, .sbs-x) at 1280×800 and
   390×844, and is kept in CSS pixels: Bee draws #root at a zoom (1.09), so every number is
   divided by the zoom of the box it was measured in.

   In an app's browser check, on Today with a child:
     import { checkShell } from './shell-check.mjs';
     const fails = await checkShell(page, { phone: false });   // [] or what drifted, in words
   It also opens the next step and closes it: the frame, one close, back to Today.

   CLI (re-measure Bee, or check any URL):  node shell-check.mjs <url> [--bee]  */

/* Bee's numbers, CSS px. */
export const REF = {
  desk: { railW: 240, railX: 0, tabX: 16, tabW: 208, tabH: 48, tabStep: 52, tabs: 5, pad: 44, maxW: 1000, h1fs: 60, seek: 50 },
  phone: { barH: 68, tabH: 56, tabs: 5, pageX: 20, h1fs: 40, seek: 50 },
};
const KIT = { rail: '.n5-rail', bar: '.n5-bar', railTab: '.n5-rail .n5-tab', barTab: '.n5-bar .n5-tab', brand: '.n5-rail .n5-brand', page: '.n5-page', h1: '.n5-page h1', seek: '.n5-head .n5-seek',
  now: '.n5-page .n5-now', go: '.n5-go', zoom: '#app', focus: '.n5-focus', x: '.n5-focus .n5-x' };
export const BEE = { rail: '.sbs-rail', bar: '.sbs-bar', railTab: '.sbs-rail .sbs-tab', barTab: '.sbs-bar .sbs-tab', brand: '.sbs-rail .sbs-brand', page: '.sbs-page', h1: '.sbs-page h1', seek: '.sbs-head .sbs-seek',
  now: '.sbs-page .sbs-now', go: '.sbs-go', zoom: '#root', focus: '.sbs-focus', x: '.sbs-focus .sbs-x' };

async function measure(page, sel) {
  return page.evaluate((sel) => {
    const zEl = document.querySelector(sel.zoom), z = (zEl && parseFloat(getComputedStyle(zEl).zoom)) || 1;
    const vis = (e) => { const st = getComputedStyle(e), r = e.getBoundingClientRect(); return st.display !== 'none' && st.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
    const box = (e) => { const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((v) => Math.round(v / z)); };
    const R = (s) => { const e = document.querySelector(s); return e && vis(e) ? box(e) : null; };
    const A = (s) => [...document.querySelectorAll(s)].filter(vis).map(box);
    const h1 = document.querySelector(sel.h1);
    return { z, W: Math.round(innerWidth / z), H: Math.round(innerHeight / z), rail: R(sel.rail), bar: R(sel.bar), railTabs: A(sel.railTab), barTabs: A(sel.barTab), brand: R(sel.brand),
      page: R(sel.page), h1: R(sel.h1), h1fs: h1 ? parseFloat(getComputedStyle(h1).fontSize) : 0, seek: R(sel.seek), now: R(sel.now), go: A(sel.go).length,
      scrollW: Math.round(document.scrollingElement.scrollWidth / z) };
  }, sel);
}
const near = (a, b, t) => Math.abs(a - b) <= t;

export async function checkShell(page, { phone = false, bee = false } = {}) {
  const sel = bee ? BEE : KIT, fails = [];
  await page.evaluate(() => window.scrollTo(0, 0));
  const m = await measure(page, sel);
  if (!phone) {
    const D = REF.desk;
    if (!m.rail) fails.push('no left rail on a desk');
    else {
      if (!near(m.rail[0], D.railX, 1) || !near(m.rail[2], D.railW, 3)) fails.push(`rail at x ${m.rail[0]}, ${m.rail[2]}px wide; Bee's at ${D.railX}, ${D.railW}px`);
      if (!near(m.rail[1] + m.rail[3], m.H, 3)) fails.push(`rail ends at ${m.rail[1] + m.rail[3]}px, not the window's foot (${m.H})`);
    }
    if (!m.brand) fails.push('no brand at the rail\'s top');
    const T = m.railTabs;
    if (T.length !== D.tabs) fails.push(`${T.length} tabs in the rail (Bee's ${D.tabs})`);
    else {
      if (T.some((t) => !near(t[0], D.tabX, 2) || !near(t[2], D.tabW, 3) || !near(t[3], D.tabH, 2))) fails.push(`rail tabs ${JSON.stringify(T[0])}, Bee's x ${D.tabX} · ${D.tabW}×${D.tabH}`);
      if (T.some((t, i) => i && !near(t[1] - T[i - 1][1], D.tabStep, 2))) fails.push(`rail tabs ${T[1][1] - T[0][1]}px apart, Bee's ${D.tabStep}`);
      if (m.brand && T[0][1] < m.brand[1] + m.brand[3]) fails.push('the tabs start above the brand\'s foot');
    }
    if (m.bar) fails.push('the phone bar shows on a desk');
    if (m.page) {
      const col = Math.min(D.maxW, m.W - D.railW), x = D.railW + (m.W - D.railW - col) / 2 + D.pad;
      if (!near(m.page[0], x, 3) || !near(m.page[2], col - 2 * D.pad, 4)) fails.push(`page at x ${m.page[0]}, ${m.page[2]}px wide; Bee's rule puts it at ${Math.round(x)}, ${Math.round(col - 2 * D.pad)}px`);
    } else fails.push('no tab page');
    if (!near(m.h1fs, D.h1fs, 1)) fails.push(`title is ${m.h1fs}px, Bee's ${D.h1fs}px`);
  } else {
    const H = REF.phone;
    if (m.rail) fails.push('the desk rail shows on a phone');
    if (!m.bar) fails.push('no bottom bar on a phone');
    else {
      if (!near(m.bar[0], 0, 1) || !near(m.bar[2], m.W, 2) || !near(m.bar[1] + m.bar[3], m.H, 2)) fails.push(`bottom bar at ${JSON.stringify(m.bar)}, not across the foot of ${m.W}×${m.H}`);
      if (!near(m.bar[3], H.barH, 3)) fails.push(`bottom bar is ${m.bar[3]}px tall, Bee's ${H.barH}px`);
    }
    const T = m.barTabs;
    if (T.length !== H.tabs) fails.push(`${T.length} tabs in the bar (Bee's ${H.tabs})`);
    else if (T.some((t) => !near(t[2], T[0][2], 2) || t[3] < H.tabH - 1)) fails.push(`bar tabs not equal, or under ${H.tabH}px: ${JSON.stringify(T.map((t) => t[2] + '×' + t[3]))}`);
    if (!m.page || !near(m.page[0], H.pageX, 2) || !near(m.page[2], m.W - 2 * H.pageX, 3)) fails.push(`page at ${JSON.stringify(m.page)}, Bee's x ${H.pageX} across the width less ${2 * H.pageX}`);
    if (!near(m.h1fs, H.h1fs, 1)) fails.push(`title is ${m.h1fs}px on a phone, Bee's ${H.h1fs}px`);
    if (m.scrollW > m.W + 1) fails.push(`page is ${m.scrollW}px wide on a ${m.W}px phone`);
  }
  /* both: the head (title left, search right), the next step first below it, one honey button */
  const P = phone ? REF.phone : REF.desk;
  if (!m.seek || !near(m.seek[2], P.seek, 2) || !near(m.seek[3], P.seek, 2)) fails.push(`search button ${JSON.stringify(m.seek)}, Bee's ${P.seek}px round`);
  else if (m.page && !near(m.seek[0] + m.seek[2], m.page[0] + m.page[2], 3)) fails.push('search does not sit at the page\'s right edge');
  if (m.h1 && m.page && !near(m.h1[0], m.page[0], 2)) fails.push('the title does not start at the page\'s left edge');
  if (!m.now) fails.push('no next-step block on Today');
  else if (m.page && (!near(m.now[0], m.page[0], 2) || !near(m.now[2], m.page[2], 3))) fails.push(`the next step is not the page's width: ${JSON.stringify(m.now)}`);
  else if (m.h1 && m.now[1] < m.h1[1] + m.h1[3]) fails.push('the next step starts above the title\'s foot');
  if (m.go !== 1) fails.push(`${m.go} honey buttons on Today (exactly 1)`);
  /* behaviour: the honey button opens the next step in the frame — one close, no tabs — and the close comes back */
  const before = await page.evaluate(() => location.hash);
  await page.click(sel.go); await page.waitForTimeout(700);
  const f = await page.evaluate((s) => ({ focus: !!document.querySelector(s.focus), x: [...document.querySelectorAll(s.x)].filter((e) => e.offsetParent).length,
    tabs: [...document.querySelectorAll(`${s.railTab}, ${s.barTab}`)].filter((e) => e.offsetParent).length }), sel);
  if (!f.focus || f.x !== 1 || f.tabs) fails.push(`the next step does not open full screen with one close and no tabs: ${JSON.stringify(f)}`);
  if (f.x) {
    await page.click(sel.x); await page.waitForTimeout(600);
    const back = await page.evaluate((s) => ({ hash: location.hash, focus: !!document.querySelector(s.focus), page: !!document.querySelector(s.page) }), sel);
    if (back.focus || !back.page || (!bee && back.hash !== before)) fails.push(`the close does not come back to Today: ${JSON.stringify({ before, ...back })}`);
  }
  return fails;
}

/* CLI */
if (import.meta.url === `file://${process.argv[1]}`) {
  const { chromium } = await import('playwright');
  const url = process.argv[2], bee = process.argv.includes('--bee');
  const exe = process.env.CHROMIUM || '/opt/pw-browsers/chromium';
  const b = await chromium.launch({ executablePath: exe }); let bad = 0;
  for (const phone of [false, true]) {
    const ctx = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 }, isMobile: phone, hasTouch: phone, deviceScaleFactor: phone ? 2 : 1 });
    const pg = await ctx.newPage(); await pg.goto(url); await pg.waitForTimeout(4000);
    const f = await checkShell(pg, { phone, bee });
    console.log(phone ? 'phone' : 'desktop', f.length ? '✗\n  ' + f.join('\n  ') : '✓ matches Bee'); bad += f.length; await ctx.close();
  }
  await b.close(); process.exit(bad ? 1 : 0);
}
