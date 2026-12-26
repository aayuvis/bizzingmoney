/* tabs.js — FIVE TABS, Bizzing Bee's new layout (owner, 26 Dec 2026).

   The owner: "Look at the new UI for Bizzing Bee and enhance the app significantly." Asked,
   they chose EXACTLY BEE'S FIVE TABS — Today · Learn · Review · Explore · Me — and to REPLACE
   the old layout outright: no switch back. The old family top bar, its six tabs, the ☰ drawer
   and Bee's three Home rows are gone from this app's screen; the family drop-ins in
   src/family/ are untouched (the wallet, the activity feed and the coins still run through
   src/family.js), they are only no longer drawn.

   WHAT IT IS. A shell, not a second app: every screen below a tab is the one that was there
   before (a lesson stop, a game, the Town and its buildings, the Coach, My Feed …), drawn
   FULL SCREEN with ONE close button that goes back to the tab it came from (Bee's
   `.sbs-focus`). The five tabs themselves are new pages made only of things the app already
   has, each reached by its existing opener, so every lock, gate and PIN stands.

     Today    — the one next step (nextStep(), the only function that decides it) as the
                big card with the ONE filled button; then the day: the daily goal's rings,
                today's three, the postbox and pay day, the word of the hour, a tip.
     Learn    — the Money Atlas: the next stop, the painted map and its places; the stories
                and the Library's tools.
     Review   — Bee's "Revise": a due "keep it yours", Ones to try again, the Coach, the
                sprint, Money Words.
     Explore  — a place for everything: the Town and its buildings, every game, every
                Library tool, every place's story, My Feed, the two shops. DRAWN FROM THE
                APP'S OWN LISTS (PLACES, GAMES/GROUP, LIB_TOOLS, WORLDS), so a new game or
                tool has a door the day it is added; test/tabs.mjs walks them.
     Me       — the child's face, name and rank; the coins; Collections; My progress;
                worlds; switch or add a child; Settings, Grown-ups, Help, the Hive.

   THE LOOK (scoped .n5, light and dark, every world): solid blocks, no borders or shadows,
   radii 14–20, the world's accent ONLY on the one next step (gold stays treasure and is
   never a button — tokens.css), sentence-case labels, nothing under 13px, one family
   (Hanken Grotesk) in three roles on the tabs. Text that would overflow shrinks (n5Fit),
   never a broken word or a page wider than the screen. Every control is at least 44px.

   Nav still lives in the hash: #/today #/learn #/review #/explore #/me, and every old
   route lands (main.js readHash). Swipe left/right between tabs on touch (an edge start is
   the browser's Back); ← → from a keyboard; never inside an activity. */
import { esc, nWord } from './ui.js';
import { ico } from './art.js';
import { R } from './runtime.js';
import * as sim from './sim.js';
import { nextStep, progress } from './next.js';
import { WORLDS, ALL_CARDS, BADGES, rankObj, isOpen as chapterOpen, needFor } from './content.js';
import * as metrics from './metrics.js';
import * as mastery from './mastery.js';
import * as M from './mistakes.js';
import * as daily from './daily.js';
import * as placement from './placement.js';
import { cardFor as plateFor, LOOKS, isOpen as lookOpen, openSay } from './looks.js';
import { ctxFor, CATALOGUE, stateOf } from './catalogue.js';
import { avatarSrc, avatarName } from './avatars.js';
import { coinBalance } from './family.js';
import { GAMES, GROUP } from './gamelist.js';
import { LIB_TOOLS } from './library.js';
import { PLACES } from './town.js';
import { BLD } from './buildings-gen.js';
import { pipPose, coinSvg, HIVE } from './shell.js';
import { todaysThree } from './views.js';
import { viewAtlas } from './atlas.js';
import * as FEED from './feed.js';
import * as audio from './audio.js';

const K = () => sim.kid(R.s);

/* ── the five, in Bee's order ─────────────────────────────────────────── */
export const TABS5 = [
  { k: 'today', nav: 'home', n: 'Today' },
  { k: 'learn', nav: 'learn', n: 'Learn' },
  { k: 'review', nav: 'review', n: 'Review' },
  { k: 'explore', nav: 'explore', n: 'Explore' },
  { k: 'me', nav: 'me', n: 'Me' },
];
/* Line icons for the chrome (Bee's set): stroke only, currentColor, never an emoji. */
const LINE = {
  today: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  learn: '<path d="M6 3.5h11a1 1 0 0 1 1 1v15.5H7a2 2 0 0 1-2-2V4.5a1 1 0 0 1 1-1z"/><path d="M5 18a2 2 0 0 1 2-2h11"/>',
  review: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v4.5h-4.5"/>',
  explore: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z"/>',
  me: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
};
export const line = (k, s = 22, w = 2.2) => `<svg class="n5-ic" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${LINE[k] || ''}</svg>`;

/* Which tab a screen belongs to. A screen not on this list is a tab root or Today's. */
const TAB_OF = {
  home: 'today', learn: 'learn', review: 'review', explore: 'explore', me: 'me',
  coach: 'review', mistakes: 'review', sprint: 'review', words: 'review',
  town: 'explore', money: 'explore', play: 'explore', arcade: 'explore', market40: 'explore', store: 'explore', shop: 'explore', library: 'explore', story: 'explore', feed: 'explore', worlds: 'explore',
  progress: 'me', collection: 'me', medals: 'me', parents: 'me', report: 'me',
};
export const tabOf = (nav) => TAB_OF[nav] || 'today';
export const tabNav = (k) => (TABS5.find((t) => t.k === k) || TABS5[0]).nav;
export const tabName = (k) => (TABS5.find((t) => t.k === k) || TABS5[0]).n;
/* A tab's own page, or a screen below it (drawn in the frame)? The Atlas is the Learn tab
   until a stop, a place's walk or the revise list opens on it; Play is the Explore tab until
   a game's title card or the game itself is up. */
export function isRoot(nav, c) {
  if (['home', 'review', 'explore', 'me'].includes(nav)) return true;
  if (nav === 'learn') return !(c && c.learn.openCard) && !R.shelf;
  if (nav === 'play') return !R.game && !R.gameIntro;
  return false;
}

/* ── the pieces ───────────────────────────────────────────────────────── */
const search = () => `<button class="n5-seek" data-act="search" aria-label="Search the town">${line('search', 24, 2.4)}</button>`;
const tester = () => (R.s && R.s.settings.tester ? '<a class="n5-tester" href="#/parents" title="Tester mode is on — everything is open">TESTER</a>' : '');
const head = (t) => `<div class="n5-head"><h1 class="n5-h">${esc(t)}</h1>${tester()}${search()}</div>`;
const stat = (n, label, extra = '') => `<div class="n5-stat"${extra}><b class="tabnum">${esc(String(n))}</b><span>${esc(label)}</span></div>`;
/* a quiet button (the honey one is `go`) */
const btn = (label, act, arg, ic, extra = '') => `<button class="n5-btn" data-act="${act}"${arg != null && arg !== '' ? ` data-arg="${esc(String(arg))}"` : ''}${extra}>${ic ? ico(ic, '', 20) : ''}<span>${esc(label)}</span></button>`;
const row = (label, href, ic, sub = '', extra = '') => `<a class="n5-row" href="${href}"${extra}>${ic ? `<span class="n5-iw">${ico(ic, '', 22)}</span>` : ''}<span class="n5-rt"><b>${esc(label)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</span>${line('next', 18, 2.4)}</a>`;
const go = (label, act, arg, aria) => `<button class="n5-go" data-n5="go" data-act="${act}"${arg ? ` data-arg="${esc(String(arg))}"` : ''}${aria ? ` aria-label="${esc(aria)}"` : ''}>${esc(label)}</button>`;
/* a tile is a door: a picture, a name, one quiet line. `door` names it for the test. */
function tile(o) {
  const tag = o.href ? 'a' : 'button';
  const how = o.href ? `href="${o.href}"` : `data-act="${o.act}"${o.arg != null ? ` data-arg="${esc(String(o.arg))}"` : ''}`;
  return `<${tag} class="n5-tile${o.locked ? ' locked' : ''}${o.cls ? ' ' + o.cls : ''}" ${how} data-door="${esc(o.door)}"${o.label ? ` aria-label="${esc(o.label)}"` : ''}>
    <span class="n5-tp${o.sprite ? ' sprite' : ''}" aria-hidden="true">${o.pic ? `<img src="${o.pic}" alt="" loading="lazy">` : o.icon ? ico(o.icon, '', 44) : ''}</span>
    <span class="n5-tt"><b>${esc(o.name)}</b>${o.sub ? `<span>${o.locked ? ico('lock', '', 14) : ''}${esc(o.sub)}</span>` : ''}</span></${tag}>`;
}

/* ── TODAY ────────────────────────────────────────────────────────────── */
/* The ONE next step: the same function Learn's "Up next" asks (test/family.mjs holds it). */
function nextCard(c) {
  const n = nextStep(c), pr = progress(c), w = n.world || WORLDS[0];
  return `<section class="n5-block n5-now n5-next" data-n5="next" aria-labelledby="n5-next-h">
    <img class="n5-art" src="${plateFor(w.id, R.dark)}" alt="" width="880" height="440">
    <div class="n5-nt"><span class="n5-tag">${n.kind === 'revise' ? 'Keep it yours' : n.kind === 'locked' ? 'Next on your journey' : 'Up next to learn'}</span>
      <b id="n5-next-h" class="n5-big">${esc(n.title)}</b><span>${esc(n.sub)}</span>
      <span class="n5-prog"><i><b style="width:${Math.round(pr.worldDone / Math.max(1, pr.worldTotal) * 100)}%"></b></i><small>Stop ${Math.min(pr.done + 1, pr.total)} of ${pr.total} · ${esc(pr.world.name)}</small></span></div>
    ${go(n.button || 'Continue', n.act, n.arg, (n.button || 'Continue') + ': ' + n.title)}
  </section>`;
}
/* the daily goal (metrics.js): the rings and three lines; a tap opens the Coach */
function ringCard(c) {
  const m = metrics.today(c), closed = metrics.allClosed(m);
  return `<button class="n5-block n5-ring dgoal" data-n5="ring" data-act="nav" data-arg="coach" aria-label="${esc('Daily goal. ' + metrics.ringLabel(m) + '. Coach speaks')}">
    <span class="dgoal-r">${metrics.ringsSVG(96, [m.pApp, m.pPrac, m.pRight])}</span>
    <span class="dgoal-t"><b class="n5-bh">Daily goal${closed ? ' — all three rings closed' : ''}</b>
      ${metrics.lines(m).map((l) => `<span class="dgoal-l" data-m="${l.k}"><i style="--d:${l.col}"></i><span>${l.lab}</span><b>${esc(l.v)}<span>/${esc(l.t)}</span></b></span>`).join('')}
      <span class="dgoal-go">Coach speaks</span>
      <span class="n5-ringfoot">${esc(rankObj(c.learn.level).name)} · level ${c.learn.level} · ${sim.xpBar(c).need} XP to level ${c.learn.level + 1}</span></span></button>`;
}
/* the town's day, in two quiet rows: the postbox and pay day (the same acts the street uses) */
function townToday(c) {
  const due = sim.payDue(c, R.s), d = sim.daysToPay(c);
  const r = (act, arg, icon, t, sub, dot) => `<button class="n5-line" data-act="${act}"${arg ? ` data-arg="${arg}"` : ''}><span class="n5-iw">${ico(icon, '', 22)}</span><span class="n5-rt"><b>${t}</b><span>${sub}</span></span>${dot ? '<i class="n5-dot" aria-hidden="true"></i>' : ''}</button>`;
  return `<section class="n5-block n5-col" aria-labelledby="n5-town-h"><b id="n5-town-h" class="n5-bh">In your town today</b>
    ${c.postbox.answered ? r('postbox', '', 'postbox', 'Postbox emptied', 'Another letter tomorrow.') : r('postbox', '', 'postbox', 'There’s a letter', 'One a day. Thirty seconds.', true)}
    ${due ? r('payday', '', 'bell', 'It’s pay day — ring the bell', 'Wages in, bills out, jars filled.', true)
      : r('sub', 'jars', 'calendar', d === 0 ? 'Pay day later today' : `Pay day in ${nWord(d)} ${d === 1 ? 'day' : 'days'}`, 'Your jars fill by your rule when it comes.')}
  </section>`;
}
function firstDay(c) {
  if (Object.keys(c.learn.done || {}).length) return '';
  return `<section class="n5-block n5-col firstday" aria-label="Your first day"><b class="n5-bh">Your first day in Bizzington</b>
    <ol><li><a href="#/continue">Walk your first stop — “${esc(ALL_CARDS[0].title)}”</a></li><li><a href="#/town">Take a shift on Market Row</a></li><li><a href="#/town">Open the postbox — one letter a day</a></li></ol>
    <div class="fd-more">
      <a class="fd-link" href="#/coldplace/0">${ico('forward', '', 18)}<span><b>Already know ${esc(WORLDS[0].name)}?</b> Answer it cold — every stop you get right is yours without the lesson.</span></a>
      ${placement.measured(c) ? '' : `<a class="fd-link" href="#/pipcount">${ico('abacus', '', 18)}<span><b>Help Pip count the stall’s takings</b> — a few quick sums, no clock, no score.</span></a>`}
    </div></section>`;
}
/* what is done, never a run: ideas kept this week, questions waiting, the level */
function weekKept(c) {
  const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return mastery.movedSince(c, d.getTime()).filter((x) => x.to === 'retained' || x.to === 'transferred').length;
}
const toReview = (c) => M.due(c).length + mastery.due(c).length;
export function viewToday() {
  const c = K(), quests = sim.questList(c), w = daily.wordOfHour(), tip = daily.tipOfDay(c), kept = weekKept(c), rv = toReview(c);
  return `<div class="n5-page" data-page="today">
    <p class="n5-tag n5-hi">Hi, ${esc(c.name)}</p>
    ${head('Today')}
    ${R.fromHive ? `<a class="n5-row n5-hive" data-n5="hiveback" href="${HIVE}"><span class="n5-iw">${ico('hive', '', 22)}</span><span class="n5-rt"><b>Back to my day</b><span>Your day across every Bizzing app</span></span>${line('next', 18, 2.4)}</a>` : ''}
    ${nextCard(c)}
    ${firstDay(c)}
    ${ringCard(c)}
    <div class="n5-block n5-col n5-three">${todaysThree(c, quests)}</div>
    ${townToday(c)}
    <a class="n5-block n5-hour" href="#/wordcheck/${encodeURIComponent(w.term)}"><span class="n5-iw">${ico('lesson', '', 24)}</span><span class="n5-rt"><span class="n5-tag">Money word of the hour · a 10-second check</span><b>${esc(w.term)}</b><span>${esc(w.meaning)}</span></span></a>
    ${tip ? `<a class="n5-block n5-hour" href="#/atlas/${tip.card.id}"><span class="n5-iw">${ico('sparkle', '', 24)}</span><span class="n5-rt"><span class="n5-tag">A tip from a card you read</span><span class="n5-tip">${esc(tip.text)}</span></span></a>` : ''}
    <section class="n5-stats" aria-label="What is done">${stat(kept, kept === 1 ? 'idea kept this week' : 'ideas kept this week')}${stat(rv, 'to review')}${stat(c.learn.level, 'your level')}</section>
  </div>`;
}

/* ── LEARN ────────────────────────────────────────────────────────────── */
export function viewLearnTab() {
  const c = K();
  const stories = WORLDS.map((w, i) => tile({ door: 'story:' + w.id, name: w.name, sub: 'Its story', href: `#/story/${w.id}`, pic: plateFor(w.id, R.dark) })).join('');
  return `<div class="n5-page" data-page="learn">
    ${head('Learn')}
    <div class="n5-atlas">${viewAtlas(c, { tab: true })}</div>
    <h2 class="n5-h2">A story for every place</h2>
    <section class="n5-tiles" data-shelf="stories">${stories}</section>
    <section class="n5-list">${row('The Library', '#/library', 'lesson', 'Tools to try things on')}${row('Money Words', '#/words', 'page', 'Every word, in plain English')}</section>
  </div>`;
}

/* ── REVIEW (Bee's "Revise") ──────────────────────────────────────────── */
export function viewReview() {
  const c = K(), n = nextStep(c), mk = M.due(c), wait = M.waiting(c), mdue = mastery.due(c), cnt = mastery.counts(c);
  /* ONE honey button: a due "keep it yours" first (it is the next step), else the questions that tripped you */
  const keep = n.kind === 'revise' && n.act === 'beat';
  const keepBlock = `<section class="n5-block${keep ? ' n5-now' : ''}" data-n5="keep">
      <div class="n5-num tabnum">${mdue.length}</div>
      <div class="n5-bt"><b>${mdue.length === 1 ? 'Idea to keep' : 'Ideas to keep'}</b><span>${mdue.length ? 'one question each, a different one' : 'nothing due today'}</span></div>
      ${keep ? go(n.button || 'One question', n.act, n.arg, 'Keep it yours: ' + n.title) : mdue.length ? btn('Revise', 'n5Revise') : ''}</section>`;
  const tryBlock = `<section class="n5-block${!keep && mk.length ? ' n5-now' : ''}" data-n5="tryagain">
      <div class="n5-num tabnum">${mk.length}</div>
      <div class="n5-bt"><b>Ones to try again</b><span>${mk.length ? 'questions that tripped you, back after a gap' : wait.length ? `${nWord(wait.length)} back on a later day` : 'nothing waiting'}</span></div>
      ${mk.length && !keep ? go('Try again', 'nav', 'mistakes', `Try again: ${mk.length} ${mk.length === 1 ? 'question' : 'questions'}`) : btn(mk.length ? 'Try again' : 'Open', 'nav', 'mistakes', '', ' data-door="mistakes"')}</section>`;
  return `<div class="n5-page" data-page="review">
    ${head('Review')}
    ${keep ? keepBlock + tryBlock : tryBlock + keepBlock}
    <a class="n5-block n5-coach" href="#/coach" data-door="coach"><img class="n5-art" src="./mascot/sm/pip-think.webp" alt="" width="96" height="96" loading="lazy">
      <span class="n5-rt"><span class="n5-tag">The Coach</span><b class="n5-bh">What trips you up, and the trick for it</b><span>Pip reads your misses and your daily goal.</span></span>${line('next', 20, 2.4)}</a>
    <section class="n5-list">
      ${row('Sixty-second sprint', '#/sprint', 'run', 'Typed sums against the clock. Nothing paid, nothing recorded.')}
      ${row('Money Words', '#/words', 'page', 'Every word, in plain English')}
      <button class="n5-row" data-act="n5Revise"><span class="n5-iw">${ico('repeat', '', 22)}</span><span class="n5-rt"><b>Revise the stops you walked</b><span>The Atlas’s revise list</span></span>${line('next', 18, 2.4)}</button>
    </section>
    <section class="n5-stats" aria-label="Your ideas">${stat(cnt.retained + cnt.transferred, 'ideas kept')}${stat(cnt.practised + cnt.introduced + cnt.lapsed, 'still settling')}${stat(M.cleared(c).length, 'tripped, now yours')}</section>
  </div>`;
}

/* ── EXPLORE: a place for everything ──────────────────────────────────── */
const M40 = { id: 'm40', name: 'The Market Game', sub: 'Forty companies that do not exist' };
const GROUP_NAME = { flagship: 'Flagships', train: 'Train', play: 'Play' };
const GROUP_SUB = { flagship: 'a season, and forty years', train: 'think it through, no reflexes required', play: 'a few minutes each' };
const PLACE_ART = { place: (c) => 'home-' + Math.min(4, (c.home && c.home.tier) || 0), wallet: () => 'stall', jars: () => 'jars', goals: () => 'yard', bank: () => 'bank', exchange: () => 'exchange', shop: () => 'shop' };
const LIB_ART = { loan: 'bank', grow: 'yard', split: 'jars', week: 'stall', unit: 'shop' };
/* `cover(id)` is arcade.js's own coverOf (the games' pictures live there and only there);
   until the arcade has loaded, a tile shows its tint and the frame asks for it. */
export function viewExplore(cover) {
  const c = K(), here = WORLDS[c.world || 0];
  const pic = (id) => { const a = cover && cover(id); return a ? a.src : ''; };
  const gameTile = (g, big) => tile({ door: 'game:' + g.id, name: g.name, sub: g.sub || GROUP_NAME[GROUP[g.id]] || '', act: g.id === 'm40' ? 'nav' : 'game', arg: g.id === 'm40' ? 'market40' : g.id, pic: pic(g.id), cls: big ? 'big' : '' });
  const groups = ['flagship', 'train', 'play'].map((grp) => {
    const list = GAMES.filter((g) => GROUP[g.id] === grp).map((g) => gameTile(g, grp === 'flagship'));
    if (grp === 'flagship') list.push(gameTile(M40, true));
    return `<h3 class="n5-h3" data-group="${grp}">${GROUP_NAME[grp]} <span>· ${GROUP_SUB[grp]}</span></h3><section class="n5-tiles${grp === 'flagship' ? ' wide' : ''}" data-shelf="games-${grp}">${list.join('')}</section>`;
  }).join('');
  const places = PLACES.map((p) => { const on = chapterOpen(c, p.sub), b = BLD[PLACE_ART[p.key](c)];
    return tile({ door: 'place:' + p.sub, name: p.name, sub: on ? 'Open' : 'Opens after “' + (needFor(p.sub) || 'a chapter') + '”', act: on ? 'sub' : 'lockedSub', arg: p.sub, pic: b && b.src, sprite: true, locked: !on }); }).join('');
  const tools = Object.entries(LIB_TOOLS).map(([id, t]) => { const b = BLD[LIB_ART[id]];
    return tile({ door: 'tool:' + id, name: t.title.replace(/^The /, '').replace(/^./, (x) => x.toUpperCase()), sub: 'The Library', href: '#/library/' + id, pic: b && b.src, sprite: true }); });
  tools.push(tile({ door: 'tool:words', name: 'Money Words', sub: 'Every word, plainly', href: '#/words', pic: './mascot/sm/pip-think.webp', sprite: true }));
  tools.push(tile({ door: 'tool:sources', name: 'How we know', sub: 'Where every number comes from', href: '#/sources', pic: './mascot/sm/pip-point.webp', sprite: true }));
  const stories = WORLDS.map((w) => tile({ door: 'story:' + w.id, name: w.name, sub: 'Its story', href: `#/story/${w.id}`, pic: plateFor(w.id, R.dark) })).join('');
  return `<div class="n5-page" data-page="explore">
    ${head('Explore')}
    <section class="n5-list">
      <button class="n5-row" data-act="search" data-door="search"><span class="n5-iw">${line('search', 22, 2.4)}</span><span class="n5-rt"><b>Search the town</b><span>A lesson, a word, a game, a place</span></span>${line('next', 18, 2.4)}</button>
      ${FEED.on(R.s) ? row('My Feed', '#/feed', 'page', 'About twenty cards from where you are', ' data-door="feed"') : ''}
    </section>
    <h2 class="n5-h2">Your town</h2>
    <a class="n5-block n5-town" href="#/town" data-door="town"><img class="n5-art" src="${plateFor((c.fam && c.fam.look) || here.id, R.dark)}" alt="" width="880" height="440" loading="lazy">
      <span class="n5-rt"><span class="n5-tag">You are in</span><b class="n5-big">${esc(here.name)}</b><span>The street, your money, today’s three, the road and the repairs</span></span>${line('next', 22, 2.4)}</a>
    <section class="n5-tiles" data-shelf="places">${places}</section>
    <h2 class="n5-h2">Games</h2>
    ${groups}
    <h2 class="n5-h2">Shops</h2>
    <section class="n5-tiles" data-shelf="shops">
      ${tile({ door: 'store', name: 'Mags’ General Store', sub: 'Spend your town money', href: '#/store', pic: BLD.shop && BLD.shop.src, sprite: true })}
      ${tile({ door: 'shop', name: 'The Shop', sub: 'Faces, worlds and extras, for coins', href: '#/shop', icon: 'cart' })}
    </section>
    <h2 class="n5-h2">Library</h2>
    <section class="n5-tiles" data-shelf="library">${tools.join('')}</section>
    <h2 class="n5-h2">Stories</h2>
    <section class="n5-tiles" data-shelf="stories">${stories}</section>
  </div>`;
}

/* ── ME ───────────────────────────────────────────────────────────────── */
export function viewMe() {
  const c = K(), rank = rankObj(c.learn.level), xb = sim.xpBar(c), ctx = ctxFor(R.s, c), coins = coinBalance(c.name);
  const stops = ALL_CARDS.filter((k) => c.learn.done[k.id]).length;
  const owned = CATALOGUE.filter((a) => stateOf(a, ctx).state === 'owned').length;
  const worldsOpen = LOOKS.filter((w) => lookOpen(w, ctx)).length;
  const look = (c.fam && c.fam.look) || 'market', st = audio.state(), muted = !R.s.settings.sound && !st.music;
  const others = R.s.kids.map((k, i) => i === R.s.active ? '' : `<button class="n5-row" data-act="switchKid" data-arg="${i}"><span class="n5-iw"><img src="${avatarSrc(k.avatar)}" alt="" width="34" height="34"></span><span class="n5-rt"><b>${esc(k.name)}</b><span>Switch to ${esc(k.name)}</span></span>${line('next', 18, 2.4)}</button>`).join('');
  const worlds = LOOKS.map((w) => { const open = lookOpen(w, ctx), on = look === w.id;
    return `<button class="n5-tile n5-world${on ? ' on' : ''}${open ? '' : ' locked'}" data-act="${open ? 'look' : 'nav'}" data-arg="${open ? w.id : 'shop'}" aria-pressed="${on}" data-door="world:${w.id}">
      <span class="n5-tp" aria-hidden="true"><img src="${R.dark ? w.thumbNight : w.thumbDay}" alt="" loading="lazy"></span>
      <span class="n5-tt"><b>${esc(w.name)}</b><span>${on ? ico('check', '', 14) + 'Your world' : open ? 'Open' : ico('lock', '', 14) + esc(openSay(w, ctx))}</span></span></button>`; }).join('');
  return `<div class="n5-page" data-page="me">
    ${head('Me')}
    <section class="n5-block n5-me">
      <button class="n5-av" data-act="avDeck" aria-label="Your avatar cards — flip through the faces you own"><img src="${avatarSrc(c.avatar)}" alt="" width="84" height="84"></button>
      <div class="n5-bt"><b class="n5-big">${esc(c.name)}</b><span>${esc(rank.name)} · level ${c.learn.level} · ${esc(avatarName(c.avatar))}</span>
        <span class="n5-prog"><i><b style="width:${Math.round((xb.pct != null ? xb.pct : 0) * 100)}%"></b></i><small>${xb.need} XP to level ${c.learn.level + 1}</small></span></div>
    </section>
    <section class="n5-stats">${stat(c.learn.level, 'your level')}${stat(stops, stops === 1 ? 'stop walked' : 'stops walked')}
      <button class="n5-stat" data-n5="coins" data-act="walletSheet" aria-label="${coins} Bizzing coins — your coin history"><b class="tabnum">${coins}</b><span>${coinSvg(16)} Bizzing coins</span></button></section>
    <h2 class="n5-h2">Collections</h2>
    <section class="n5-list">
      ${row('Medals', '#/collection/medals', 'medal', `${(c.badges || []).length} of ${Object.keys(BADGES).length} won`)}
      ${row('Avatars', '#/collection', 'frame', `${owned} of 96 faces`)}
      ${row('Worlds', '#/collection/worlds', 'palette', `${worldsOpen} of ${LOOKS.length} open`)}
    </section>
    <h2 class="n5-h2">My progress</h2>
    <section class="n5-list">${row('My progress', '#/progress', 'chartUp', 'Your rank, the last 30 days and what you are worth')}</section>
    <h2 class="n5-h2">My world</h2>
    <section class="n5-tiles" data-shelf="worlds">${worlds}</section>
    <h2 class="n5-h2">${R.s.kids.length > 1 ? 'Switch child' : 'Children'}</h2>
    <section class="n5-list">${others}<button class="n5-row" data-act="addKidGate"><span class="n5-iw">${ico('plus', '', 22)}</span><span class="n5-rt"><b>Add a child</b><span>${ico('lock', '', 13)} Grown-ups</span></span>${line('next', 18, 2.4)}</button></section>
    <h2 class="n5-h2">Settings</h2>
    <section class="n5-list">
      <button class="n5-row" data-act="settings"><span class="n5-iw">${ico('gear', '', 22)}</span><span class="n5-rt"><b>Settings</b><span>Sound, look, daily goal and comfort</span></span>${line('next', 18, 2.4)}</button>
      <button class="n5-row" data-act="muteAll" data-n5="mute" aria-pressed="${muted}"><span class="n5-iw">${ico(muted ? 'soundOff' : 'sound', '', 22)}</span><span class="n5-rt"><b>${muted ? 'Sound is off' : 'Sound is on'}</b><span>${muted ? 'Tap to turn effects and music back on' : 'One tap mutes effects and music'}</span></span></button>
      ${row('Grown-ups', '#/parents', 'lock', 'Behind the PIN')}
      ${row('The Shop', '#/shop', 'cart', 'Faces, worlds and extras, for coins')}
      <button class="n5-row" data-act="help"><span class="n5-iw">${ico('help', '', 22)}</span><span class="n5-rt"><b>Help</b><span>How Bizzington works</span></span>${line('next', 18, 2.4)}</button>
      <button class="n5-row" data-act="privacy"><span class="n5-iw">${ico('shield', '', 22)}</span><span class="n5-rt"><b>Privacy</b><span>What is kept, and where</span></span>${line('next', 18, 2.4)}</button>
      <a class="n5-row" href="${HIVE}" data-n5="hive"><span class="n5-iw">${ico('hive', '', 22)}</span><span class="n5-rt"><b>Bizzing Hive</b><span>Your day across every Bizzing app</span></span>${line('next', 18, 2.4)}</a>
    </section>
    <p class="n5-foot"><a href="#/privacy">Privacy</a> · Bizzing Money — no real money, ever</p>
  </div>`;
}

/* ── the frame ────────────────────────────────────────────────────────── */
const brand = () => `<a class="n5-brand" href="#/today" aria-label="Bizzing Money — Today"><img src="./mascot/pip-head.webp" alt="" width="34" height="34"><span><i>Bizzing</i> Money</span></a>`;
/* o: { nav, root, content, top (demo bar, clock warning …), from } */
export function frame(o) {
  const tab = tabOf(o.from || o.nav);
  /* a game (its title card or the game itself) is its own full screen with its own X (gamekit.js):
     the frame draws no bar of its own over it, and nothing on #main may hold a transform, or the
     game's fixed stage would be boxed inside #main instead of filling the screen */
  if (!o.root && (R.game || R.gameIntro || o.nav === 'market40')) {
    return `<div class="n5 n5-focus n5-game" data-tab="${tab}">${o.top || ''}<main class="n5-main n5-mainf" id="main">${o.content}</main></div>`;
  }
  if (!o.root) {
    const say = 'Close — back to ' + tabName(tab);
    return `<div class="n5 n5-focus" data-tab="${tab}">${o.top || ''}
      <div class="n5-fbar"><button class="n5-x" data-act="n5Close" aria-label="${esc(say)}" title="${esc(say)}">${line('close', 22, 2.4)}</button><span class="n5-fgap"></span>${tester()}</div>
      <main class="n5-main n5-mainf" id="main">${o.content}</main></div>`;
  }
  const t = TABS5.map((x) => `<a class="n5-tab" href="#/${x.k}" data-n5tab="${x.k}" aria-current="${x.k === tab ? 'page' : 'false'}">${line(x.k, 24, x.k === tab ? 2.4 : 2)}<span>${x.n}</span></a>`).join('');
  return `<div class="n5" data-tab="${tab}">${o.top || ''}
    <aside class="n5-rail">${brand()}<nav class="n5-tabs" aria-label="Main">${t}</nav></aside>
    <main class="n5-main" id="main" data-swipe="tabs">${o.content}</main>
    <nav class="n5-bar" aria-label="Main">${t}</nav></div>`;
}

/* ── TEXT THAT WOULD OVERFLOW GETS SMALLER (Bee's sbsFit) ─────────────────
   Any label below whose box is narrower than its longest word steps down half a pixel at a
   time, never under 13px; the layout never gives way. Run after every render, when the
   fonts land and when the window turns. */
const FIT = '.n5-h,.n5-h2,.n5-h3,.n5-big,.n5-bh,.n5-go,.n5-btn,.n5-tab span,.n5-tt b,.n5-tt span,.n5-rt b,.n5-rt span,.n5-bt b,.n5-bt span,.n5-stat b,.n5-stat span,.n5-num,.n5-tag,.n5-nt span,.n5-brand span';
const over = (e) => e.scrollWidth - e.clientWidth > 1;
export function fit() {
  try {
    const els = [...document.querySelectorAll('.n5')].flatMap((r) => [...r.querySelectorAll(FIT)]);
    els.forEach((e) => { e.style.fontSize = ''; });
    els.filter((e) => e.clientWidth > 0 && over(e)).forEach((e) => {
      let f = parseFloat(getComputedStyle(e).fontSize);
      while (f > 13 && over(e)) { f = Math.max(13, f - 0.5); e.style.fontSize = f + 'px'; }
    });
  } catch (e) { /* a measure never breaks a screen */ }
}
if (typeof document !== 'undefined') {
  try { document.fonts.ready.then(fit); document.fonts.addEventListener('loadingdone', fit); } catch (e) { /* old engines */ }
  addEventListener('resize', fit);
}
