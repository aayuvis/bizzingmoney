/* gamekit.js — the games' one look (after Bizzing Bee's "games' one look", 24 Dec 2026; owner,
   26 Dec 2026: "Look at the new UI for Bizzing Bee … review the games and significantly improve
   them").

   ONE solid bright colour and ONE character a game. `LOOKS` is the table: a row names the
   character (Pip, or one of the free avatars the town already draws) and the colour, day and
   dusk. The colours live here and nowhere else — a game's own CSS draws from the variables
   (`--g --g2 --gi --soft --block --btn --btn-t --edge --ok --bad --k1…--k5`), never a hex. The
   app's own tokens (--ink --surface --line --action …) are set again inside the stage, so
   everything a game already draws from tokens follows the look without a rewrite.

   The parts are the kit's, shared by every game and every shift:
     · `exitBtn()`  the ONE way out, 48px, the left end of the top row
     · `prog(i,n)`  where you are in a round: a block a step (a bar past 20)
     · `pill(n)`    the one number, right
     · `.gk-ans`    white answer blocks with a coloured key (and `.opt`, `.choices .btn` wear it)
     · `.gk-btn`    ONE dark main button; `.alt` is the quieter one. The key it answers to
                    (`kbd('Enter')`) shows only where there is a keyboard.
     · `.gk-panel`  a white block · `.gk-key` a key on a pad · `heroImg(look)` the character
     · `endCard(o)` ONE end card: the score is the biggest thing on it, then the pay line, the
                    "You practised" line and the level offer. Every game and shift ends here.
   A toast never covers a game's button (it speaks from the title, where nothing is tapped).
   Calm mode and reduced motion keep the look and drop the motion. */
import { esc } from './ui.js';

/* the look of every game: its character and its colour, day and dusk. `who` is a free avatar
   (avatars/fin/<id>.webp) or one of Pip's poses (pip-<pose>). Pick per game what fits its
   lesson, and keep the colours apart: no two games share a ground. */
export const LOOKS = {
  so:    { name: 'Stall of My Own', who: 'mango',     day: ['#FF9F5A', '#FFB680'], dusk: ['#6A3418', '#80421F'], why: 'fruit on the stall — stock that spoils if you over-buy' },
  m40:   { name: 'The Market Game', who: 'pip-think', day: ['#A996FF', '#BFB0FF'], dusk: ['#3B2F78', '#4A3C92'], why: 'Pip reads the sheet before anything is bought' },
  sc:    { name: 'Smart Choices',   who: 'postpup',   day: ['#7CC4FF', '#9BD3FF'], dusk: ['#173F5F', '#1E4F76'], why: 'the postie brings the messages — real ones and traps' },
  mp:    { name: 'Month Planner',   who: 'tick',      day: ['#B9E04A', '#CDEC72'], dusk: ['#38480F', '#465A15'], why: 'a pocket watch: a month, a bill at a time' },
  cc:    { name: 'Compound Climb',  who: 'cranekid',  day: ['#19C9B6', '#46DFCE'], dusk: ['#0C4742', '#115A54'], why: 'a crane that builds the tower a year at a time' },
  sb:    { name: 'Save or Borrow?', who: 'piggy',     day: ['#3FD585', '#66E3A0'], dusk: ['#10482D', '#175A3A'], why: 'the piggy bank — saving against borrowing' },
  cr:    { name: 'Change Rush',     who: 'jamjar',    day: ['#FF8A66', '#FFA587'], dusk: ['#6A2C1B', '#823824'], why: 'a jar of coins, counted exactly' },
  st:    { name: 'Market Storm',    who: 'duckie',    day: ['#7AA2FF', '#98B7FF'], dusk: ['#1F3570', '#294488'], why: 'a duck rides out the storm and keeps to its plan' },
  mc:    { name: 'The Market Cup',  who: 'bullcalf',  day: ['#FFC233', '#FFD466'], dusk: ['#5A420A', '#6E510F'], why: 'a calf of the Exchange, out for a season' },
  mn:    { name: 'Main Street',     who: 'brick',     day: ['#E59BFF', '#EDB6FF'], dusk: ['#4E2166', '#612C7E'], why: 'a brick for every shop on the street' },
  shift: { name: 'A shift',         who: 'cogmouse',  day: ['#FF8FC0', '#FFABD0'], dusk: ['#64264A', '#7A3059'], why: 'the Works mouse — a job well done' },
};
/* Stall Rush (retired into Stall of My Own) and any old link wear the card that absorbed them */
const ALIAS = { sr: 'so', nw: 'sc', ss: 'sc', bb: 'mp', tt: 'mp', sn: 'cc' };
export function lookOf(id) {
  const s = String(id || '');
  if (LOOKS[s]) return s;
  if (ALIAS[s]) return ALIAS[s];
  if (/^job:/.test(s)) return 'shift';
  if (s === 'market40') return 'm40';
  return '';
}
/* the character's picture: a free avatar, or one of Pip's poses (the mascot) */
export function heroSrc(look) {
  const w = (LOOKS[lookOf(look)] || LOOKS.sc).who;
  return /^pip-/.test(w) ? `./mascot/${w}.webp` : `./avatars/fin/${w}.webp`;
}
export function heroImg(look, cls = '', size = 384) {
  return `<img class="gk-hero${cls ? ' ' + cls : ''}" src="${heroSrc(look)}" alt="" width="${size}" height="${size}" decoding="async" draggable="false">`;
}

/* the game's picture, live: its painted scene (public/games, tools/gemini-art.py) with its
   character stood on the left — the start page draws exactly what its tile on Play shows
   (tools/play-cards.mjs reads HERO_AT from here, so the two cannot drift) */
export const HERO_AT = { x: 0.043, y: 0.1, s: 0.9 };
export function sceneBox(look) {
  const k = lookOf(look) || 'sc';
  return `<div class="gk-herobox gk-scene" aria-hidden="true" style="--scene:url(./games/scene-${k}-day.webp);--scene-dusk:url(./games/scene-${k}-dusk.webp)">${heroImg(k)}</div>`;
}

const XI = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
/* the ONE way out: the left end of the top row, on every screen of every game */
export function exitBtn(label = 'Leave the game', act = 'gquit', arg = '') {
  return `<button type="button" class="gk-x" data-act="${act}"${arg ? ` data-arg="${esc(arg)}"` : ''} aria-label="${esc(label)}">${XI}</button>`;
}
/* where the child is in a round: one block a step, filled as they go; a bar past twenty */
export function prog(i, n, label) {
  i = Math.max(0, i | 0); n = Math.max(1, n | 0);
  const al = esc(label || `${Math.min(n, i + 1)} of ${n}`);
  if (n > 20) return `<div class="gk-prog bar" role="img" aria-label="${al}"><i style="width:${Math.round(100 * Math.min(1, i / n))}%"></i></div>`;
  return `<div class="gk-prog" role="img" aria-label="${al}">${Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'd' : k === i ? 'n' : ''}"></i>`).join('')}</div>`;
}
/* the main button's key, shown only where there is a keyboard (hidden on a coarse pointer) */
export const kbd = (k) => `<span class="kbd">${esc(k)}</span>`;

/* the top row: the way out · what this is, and how far along · one number */
export function top({ title = '', prog: p = null, pill = null, pillLabel = '', chips = [], exit = true, exitAct = 'gquit', exitArg = '', exitLabel = 'Leave the game' } = {}) {
  const ch = chips.filter((b) => b != null && String(b).replace(/<[^>]*>/g, '').trim());
  return `<div class="hud gk-hud">
    <div class="gk-l">${exit ? exitBtn(exitLabel, exitAct, exitArg) : ''}</div>
    <div class="gk-mid"><b class="gk-title">${title}</b>${p ? prog(p[0], p[1], p[2]) : ''}${ch.length ? `<div class="gk-chips">${ch.map((b) => `<span class="box">${b}</span>`).join('')}</div>` : ''}</div>
    <div class="gk-r">${pill != null && pill !== '' ? `<span class="gk-pill" ${pillLabel ? `aria-label="${esc(pillLabel)}"` : ''}><b class="tabnum">${pill}</b>${pillLabel ? `<span>${esc(pillLabel)}</span>` : ''}</span>` : ''}</div>
  </div>`;
}

/* ONE end card, every game and every shift: the score is the biggest thing on it.
   o: { look, head, big, of, sub, hero, say, body, pay, paid, practised, offer, goals, again, done } */
export function endCard(o) {
  const look = lookOf(o.look) || 'sc';
  return `<section class="stage endcard gk-end${o.cls ? ' ' + o.cls : ''}" data-end="${esc(look)}"${o.attrs || ''} style="text-align:center">
    <h2 class="gk-end-h">${o.head || 'Round done'}</h2>
    <div class="gk-score"><b class="tabnum">${esc(String(o.big))}</b>${o.of ? `<span>${o.of}</span>` : ''}</div>
    ${o.sub ? `<p class="endkey">${o.sub}</p>` : ''}
    <div class="gk-endhero" aria-hidden="true">${heroImg(look, 'end', 256)}${o.face || ''}</div>
    ${o.best || ''}
    ${o.pay != null ? `<div class="gk-endrow">${o.pay}</div>` : ''}
    ${o.say || ''}
    ${o.body || ''}
    ${o.practised || ''}
    ${o.offer || ''}
    ${o.paid || ''}
    ${o.goals || ''}
    <div class="gk-btns">${o.again === false ? '' : `<button class="gk-btn alt" data-act="${o.againAct || 'gAgain'}"${o.againArg ? ` data-arg="${esc(o.againArg)}"` : ''}>${esc(o.againLabel || 'Play again')}</button>`}
      <button class="gk-btn" data-act="${o.doneAct || 'gquit'}">${esc(o.done || 'Done')} ${kbd('Enter')}</button></div>
  </section>`;
}
/* the pay pill on an end card: what this round paid, in the town's money (never a second one) */
export function payPill(text, quiet = false) { return `<span class="gk-pay${quiet ? ' quiet' : ''}">${text}</span>`; }

/* ── THE LOOK ─────────────────────────────────────────────────────────────────────────────
   The stage is the whole screen: one colour, a honeycomb drawn tone on tone, a lighter disc
   behind the middle. The app's tokens are set again inside it, so a game's CSS follows. */
/* the honeycomb is a file (public/kit/), never a picture inside a script (FAMILY-STANDARD §11) */
const COMB = (o) => `url("./kit/${o === 'dusk' ? 'comb-dusk' : 'comb'}.svg")`;
const looksCss = () => Object.entries(LOOKS).map(([k, l]) =>
  `.gk[data-look="${k}"],.gk-tile[data-look="${k}"]{--g:${l.day[0]};--g2:${l.day[1]}}html[data-bz-dark] .gk[data-look="${k}"],html[data-bz-dark] .gk-tile[data-look="${k}"]{--g:${l.dusk[0]};--g2:${l.dusk[1]}}`).join('\n');
export const KIT_CSS = `
.gk{--key-ink:#14161A;--gi:#14161A;--btn:#14161A;--btn-t:#FFFDF8;--block:#FFFDF8;--edge:rgba(20,22,26,.2);--soft:rgba(20,22,26,.12);--ok:#8BE04E;--bad:#B3261E;--fix-tint:#FFE4DF;
  --k1:#FFC233;--k2:#FF8FB1;--k3:#9DB8FF;--k4:#C6F065;--k5:#FFB07A;--k6:#C9A7FF;--gut:clamp(12px,3.4vw,28px);
  --ink:#14161A;--muted:#50555F;--paper:#FFFDF8;--surface:#FFFDF8;--surface2:#F4F1EA;--tint:#F0ECE2;--line:#E2DDD1;--line-soft:#ECE7DC;
  --action:#14161A;--action-hi:#14161A;--action-ink:#FFFDF8;--action-tint:#F0ECE2;--comb:${COMB('day')};
  position:fixed;inset:0;z-index:75;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;
  background:var(--comb) 50% 0,radial-gradient(circle at 50% 46%,var(--g2) 0 min(46vw,38vh),transparent calc(min(46vw,38vh) + 1px)),var(--g);
  color:var(--gi);font-family:var(--ui);text-shadow:none}
.gk *{text-shadow:none}
html[data-bz-dark] .gk{--gi:#F7F5EF;--btn:#FFC233;--btn-t:#14161A;--block:#1D2127;--edge:rgba(0,0,0,.42);--soft:rgba(255,255,255,.14);--ok:#8FE388;--bad:#FF9A8F;--fix-tint:#4A2320;
  --ink:#F7F5EF;--muted:#B9BEC8;--paper:#1D2127;--surface:#1D2127;--surface2:#282D35;--tint:#2F353E;--line:#3A414B;--line-soft:#30363F;
  --action:#FFC233;--action-hi:#FFC233;--action-ink:#14161A;--action-tint:#2F353E;--comb:${COMB('dusk')}}
${looksCss()}
html.gk-on{overflow:hidden}
html.gk-on body{overflow:hidden}
.gk > .stack,.gk > .gk-page{position:relative;max-width:820px;margin:0 auto;min-height:100%;box-sizing:border-box;padding:0 var(--gut) calc(18px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:12px}
/* the top row: the way out · what this is, and how far along · one number */
.gk .gk-hud{position:sticky;top:0;z-index:6;display:grid;grid-template-columns:minmax(48px,auto) minmax(0,1fr) minmax(48px,auto);align-items:center;gap:10px;margin:0 calc(-1 * var(--gut));
  padding:calc(10px + env(safe-area-inset-top,0px)) var(--gut) 8px;background:var(--g);font-weight:800;font-size:13px;flex-wrap:nowrap}
.gk .gk-l{display:flex;justify-content:flex-start}.gk .gk-r{display:flex;justify-content:flex-end;min-width:0}
.gk .gk-mid{display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0;text-align:center}
.gk .gk-title{font:900 clamp(17px,2.6vw,23px)/1.1 var(--ui);letter-spacing:-.02em;color:var(--gi);max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding-bottom:.08em}
.gk .gk-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:5px}
.gk .gk-hud .box{background:var(--soft);color:var(--gi);border-radius:999px;padding:3px 10px;font-weight:800;font-size:12.5px;font-variant-numeric:tabular-nums;line-height:1.35}
.gk .gk-hud .box b{font-weight:900}
.gk .tierchip,.gk .tierchip[data-tier]{color:inherit;padding:0}
.gk-x{flex:none;width:48px;height:48px;border:0;border-radius:50%;display:grid;place-items:center;background:var(--soft);color:var(--gi);cursor:pointer;padding:0}
.gk-x:focus-visible,.gk-btn:focus-visible,.gk .opt:focus-visible,.gk-ans:focus-visible{outline:3px solid var(--gi);outline-offset:3px}
.gk-pill{display:inline-flex;align-items:baseline;gap:5px;min-height:48px;box-sizing:border-box;padding:0 16px;border-radius:24px;background:var(--gi);color:var(--g);align-items:center;max-width:100%;white-space:nowrap}
html[data-bz-dark] .gk-pill{background:var(--soft);color:var(--gi)}
.gk-pill b{font:900 21px/1 var(--ui);letter-spacing:-.03em}.gk-pill span{font-size:12.5px;font-weight:800;opacity:.85}
@media (max-width:560px){.gk-pill > span{display:none}.gk-pill{padding:0 13px}.gk-pill b{font-size:19px}}
.gk-prog{display:flex;gap:4px;width:min(100%,320px)}.gk-prog i{flex:1;height:10px;border-radius:6px;background:var(--soft)}.gk-prog i.d{background:var(--gi)}.gk-prog i.n{background:var(--block);box-shadow:0 0 0 2px var(--gi)}
.gk-prog.bar{height:10px;border-radius:6px;background:var(--soft);overflow:hidden}.gk-prog.bar i{flex:none;height:100%;background:var(--gi)}
/* the play area: no box around it — the colour is the table */
.gk .stage{position:relative;isolation:auto;overflow:visible;background:none;border:0;border-radius:0;padding:0;min-height:0;box-shadow:none;display:flex;flex-direction:column;gap:12px;color:var(--gi);flex:1 1 auto}
/* the spare room in a round is the character's: it stands there, by the answers, and goes when the words need the room */
.gk .stage > .grow{flex:1 1 auto;min-height:0;background:var(--hero) right 4px bottom/auto min(100%,190px) no-repeat}
@media (min-height:700px){.gk .stage > .grow{min-height:90px}}
.gk .stage::before,.gk .stage::after{content:none;display:none}
/* a block: solid, a thick lower edge, no outline, no glass */
.gk .gcard,.gk .card,.gk .gk-panel{background:var(--block);color:var(--ink);border:0;border-radius:24px;box-shadow:0 6px 0 var(--edge);-webkit-backdrop-filter:none;backdrop-filter:none}
.gk .gcard{padding:18px 16px}
/* a card re-drawn every tick (Save or Borrow?'s weeks) is dealt once, never re-dealt */
.gk .gcard.still{animation:none}
.gk .gk-panel{padding:14px 16px}
.gk .stage > .small.muted,.gk .stage > p.small,.gk .hint,.gk .stage > .muted{color:var(--gi);text-shadow:none;background:none;opacity:.88;font-weight:700}
.gk .hint{align-self:center;padding:0;font-size:13px;text-align:center}
.gk .gcard .eyebrow,.gk .card .eyebrow,.gk .gk-panel .eyebrow{color:var(--muted);background:none;padding:0}
.gk .stage > .eyebrow,.gk .stage > .row > .eyebrow{color:var(--gi);background:none;padding:0}
/* the ONE dark button, and the quieter one beside it */
.gk-btn,.gk .btn:not(.ghost):not(.gk-ans){display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:12px 24px;border:0;border-radius:24px;
  background:var(--btn);color:var(--btn-t);font:900 19px/1.1 var(--ui);letter-spacing:-.01em;box-shadow:none;cursor:pointer;text-shadow:none}
.gk-btn{width:min(100%,460px)}
.gk-btn.alt,.gk .btn.ghost{background:var(--block);color:var(--ink);box-shadow:0 5px 0 var(--edge);border:0;min-height:52px;font:800 17px/1.1 var(--ui)}
.gk .btn.sm{min-height:44px;font-size:15px;padding:8px 16px}
.gk .btn[disabled],.gk-btn[disabled]{opacity:.5;pointer-events:none;background:var(--soft);color:var(--gi);box-shadow:none}
.gk-btn:active,.gk .btn:active,.gk .opt:active,.gk-ans:active{transform:translateY(3px)}
.kbd{display:inline-block;padding:4px 8px 5px;border-radius:9px;background:color-mix(in srgb,currentColor 18%,transparent);font:800 13px/1 var(--ui);letter-spacing:0;vertical-align:middle}
@media (pointer:coarse){.kbd{display:none !important}}
/* the answers: solid white blocks with a coloured key, the whole block a target */
.gk-ans,.gk .opt,.gk .choices .btn,.gk .choices .btn.ghost{position:relative;display:flex;align-items:center;gap:12px;min-height:56px;padding:9px 14px 9px 10px;border:0;border-radius:20px;
  background:var(--block);color:var(--ink);box-shadow:0 5px 0 var(--edge);text-align:left;font:750 16px/1.25 var(--ui);cursor:pointer;width:100%}
.gk .choices .btn:not(.gk-x){justify-content:center;text-align:center;background:var(--block);color:var(--ink);box-shadow:0 5px 0 var(--edge);font:800 17px/1.2 var(--ui);min-height:60px;border-radius:20px}
.gk .opt .k,.gk-ans .k,.gk .tk{flex:none;display:grid;place-items:center;min-width:34px;height:34px;margin:0;padding:0 6px;border-radius:11px;font:900 17px/1 var(--ui);color:#14161A;background:var(--k1)}
.gk .opt:nth-child(5n+2) .k,.gk-ans:nth-child(5n+2) .k{background:var(--k2)}.gk .opt:nth-child(5n+3) .k,.gk-ans:nth-child(5n+3) .k{background:var(--k3)}
.gk .opt:nth-child(5n+4) .k,.gk-ans:nth-child(5n+4) .k{background:var(--k4)}.gk .opt:nth-child(5n+5) .k,.gk-ans:nth-child(5n+5) .k{background:var(--k5)}
.gk .opt.ok,.gk-ans.ok,.gk .choices .btn.tcright{background:var(--ok);color:#14161A;outline:0}
.gk .opt.ok .k,.gk-ans.ok .k{background:#14161A;color:#FFFDF8}
.gk .opt.no,.gk-ans.no,.gk .choices .btn.tcwrong{background:var(--fix-tint);color:var(--ink);opacity:1}
.gk .opt.no .k,.gk-ans.no .k{background:var(--bad);color:var(--block)}
.gk .opt.sel,.gk .opt.on,.gk-ans.on{box-shadow:0 0 0 3px var(--gi),0 5px 0 var(--edge)}
.gk .opt[disabled]:not(.ok):not(.no),.gk .choices .btn[disabled]:not(.tcright):not(.tcwrong){opacity:.6;box-shadow:none}
.gk .choices{gap:10px}
.gk .choices .btn.tcright,.gk .choices .btn.tcwrong{opacity:1}
.gk .gk-key{display:grid;place-items:center;padding:0}
.gk .crlane[aria-pressed="true"]{background:var(--btn);color:var(--btn-t);box-shadow:none;transform:translateY(-2px)}
.gk-under{margin:-4px 0 0;font-weight:800;font-size:15px;color:var(--gi);opacity:.9}
/* a shift's count and right-so-far are said by the blocks and the pill; their words stay for a reader */
.gk .gk-hud .box:has([data-hud="item"]),.gk .gk-hud .box:has([data-hud="right"]){display:none}
/* keys on a pad */
.gk .gk-key,.gk .tpad button{min-height:52px;border:0;border-radius:14px;background:var(--block);color:var(--ink);box-shadow:0 4px 0 var(--edge);font:900 21px/1 var(--ui)}
/* the character: keeps the child company, stands on the answers, goes when the words need the room */
.gk-hero{display:block;width:auto;height:auto;max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 12px 10px rgba(20,22,26,.22));user-select:none;pointer-events:none}
.gk-pal{display:flex;justify-content:flex-end;align-items:flex-end;margin:-6px 0 -18px;pointer-events:none}
.gk-pal .gk-hero{height:clamp(64px,14vh,120px)}
/* the start page: the name over its character, three lines of how, the level, ONE button */
.gk-start{display:flex;flex-direction:column;align-items:center;gap:12px;text-align:center}
.gk .gintro{position:static;display:flex;flex-direction:column;align-items:center;gap:12px;width:100%;min-height:0;background:none;box-shadow:none;border-radius:0;overflow:visible;color:var(--gi)}
html[data-bz-dark] .gk .gintro::before{content:none}
.gk-start .gk-big{font:900 clamp(38px,11vw,72px)/.95 var(--ui);letter-spacing:-.045em;color:var(--gi);margin:6px 0 0;padding-bottom:.1em;text-wrap:balance}
.gk-start .gk-herobox{height:clamp(120px,24vh,230px);display:flex;justify-content:center}
.gk-start .gk-herobox .gk-hero{height:100%;width:auto}
.gk-start .gk-herobox.gk-scene{position:relative;display:block;width:min(100%,560px,calc(clamp(150px,30vh,315px) * 16 / 9));height:auto;aspect-ratio:16/9;background:var(--scene) center/cover no-repeat}
html[data-bz-dark] .gk-start .gk-herobox.gk-scene{background-image:var(--scene-dusk)}
.gk-start .gk-herobox.gk-scene .gk-hero{position:absolute;left:${HERO_AT.x * 100}%;top:${HERO_AT.y * 100}%;height:${HERO_AT.s * 100}%;width:auto;aspect-ratio:1}
.gk-start ol{margin:0;padding:0;list-style:none;display:grid;gap:8px;width:min(100%,560px);text-align:left}
.gk-start ol li{display:flex;gap:12px;align-items:flex-start;background:var(--block);color:var(--ink);border-radius:20px;padding:12px 14px;box-shadow:0 5px 0 var(--edge);font-weight:650;font-size:15.5px;line-height:1.35}
.gk-start ol li .k{flex:none;display:grid;place-items:center;width:30px;height:30px;border-radius:10px;font:900 15px/1 var(--ui);color:#14161A;background:var(--k1)}
.gk-start ol li:nth-child(2) .k{background:var(--k2)}.gk-start ol li:nth-child(3) .k{background:var(--k3)}
.gk-start .gilevel{width:min(100%,560px);text-align:left;padding:14px 16px}
.gk-start .gk-btn{width:min(100%,560px);position:sticky;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:3;box-shadow:0 0 0 6px var(--g)}
.gk-start .gk-big{margin-top:-4px}
.gk .tierpick{background:var(--tint)}.gk .tierbtn{color:var(--ink)}
.gk .tierbtn.on{background:var(--block);box-shadow:inset 0 0 0 3px var(--ink)}
.gk .goals li{background:var(--surface2);border:0}
/* ONE end card: the score is the biggest thing on it */
.gk .gk-end{align-items:center;gap:12px}
.gk-end-h{margin:0;font:900 clamp(22px,5.4vw,30px)/1.05 var(--ui);letter-spacing:-.03em;color:var(--gi);margin-top:6px}
.gk-score{display:flex;align-items:flex-end;justify-content:center;gap:12px;color:var(--gi);font-family:var(--ui)}
.gk-score b{font-weight:900;font-size:clamp(96px,30vw,190px);line-height:.8;letter-spacing:-.07em}
.gk-score span{font-weight:900;font-size:clamp(20px,6vw,34px);line-height:1;letter-spacing:-.03em;text-align:left;padding-bottom:.12em;max-width:7em}
.gk .endkey{align-self:center;background:none;color:var(--gi);font-weight:800;font-size:15.5px;max-width:34em;margin:0;padding:0;text-wrap:balance}
.gk-endhero{position:relative;height:clamp(96px,18vh,170px);display:flex;justify-content:center}.gk-endhero .gk-hero{height:100%;width:auto}
.gk-endrow{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;align-items:center}
.gk-pay{display:inline-flex;align-items:center;min-height:44px;padding:0 20px;border-radius:22px;background:#14161A;color:#FFC233;font:900 20px/1 var(--ui);letter-spacing:-.02em}
.gk-pay.quiet{background:var(--soft);color:var(--gi);font-size:15px;font-weight:800}
.gk .gk-end > .say,.gk .gk-end > .practised,.gk .gk-end > .lvloffer,.gk .gk-end > .goals,.gk .gk-end > .gk-panel,.gk .gk-end > .cuptrend,.gk .gk-end > .cupseason,.gk .gk-end > .endbest,.gk .gk-end > .endpay{width:min(100%,560px);box-sizing:border-box}
.gk .practised{background:var(--block);color:var(--ink);border-radius:18px;padding:11px 14px;box-shadow:0 5px 0 var(--edge);text-align:left;margin:0}
.gk .endpay{color:var(--gi);opacity:.9;font-weight:700;margin:0}
.gk .endbest{color:var(--gi);font-weight:800;margin:0}
.gk .lvloffer,.gk .stage .lvloffer{background:var(--block);color:var(--ink);border-radius:18px;padding:11px 14px;box-shadow:0 5px 0 var(--edge);display:flex;flex-direction:column;align-items:center;gap:8px;margin:0}
.gk .lvloffer p{margin:0}
.gk .cuptrend,.gk .cupseason,.gk .stage .cuptrend{background:var(--soft);color:var(--gi);border-radius:16px;padding:9px 13px;margin:0;text-align:left}
.gk .gk-end .goals{background:var(--block);color:var(--ink);border-radius:18px;padding:12px 14px;box-shadow:0 5px 0 var(--edge)}
.gk-btns{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;width:min(100%,560px);margin-top:4px}
.gk-btns .gk-btn{flex:1 1 200px}
.gk .say .bub{background:var(--block);color:var(--ink);box-shadow:0 5px 0 var(--edge);border:0}
.gk .say{text-align:left}
/* the toast speaks from the title, where nothing is tapped — never over a game's button */
html.gk-on .toast{top:calc(10px + env(safe-area-inset-top,0px));bottom:auto;max-width:min(46vw,420px);font-size:13px;line-height:1.25;padding:7px 12px;pointer-events:none;z-index:110;box-sizing:border-box}
/* a tile on Play: the game's own picture on top (its colour and its character, day and dusk), its name under it */
.cover.gk-tile{display:flex;flex-direction:column;padding:0;overflow:hidden;background:var(--surface);background-image:none;color:var(--ink);border-radius:22px;text-align:left;
  box-shadow:0 1px 2px rgb(20 22 26 / .06),0 8px 22px rgb(20 22 26 / .08)}
.cover.gk-tile .cv-art{position:relative;display:block;flex:none;width:100%;aspect-ratio:16/9;background:var(--cover,none) center/cover no-repeat,var(--g)}
html[data-bz-dark] .cover.gk-tile .cv-art{background-image:var(--cover-night,var(--cover,none));filter:none}
.cover.gk-tile .cv-veil{display:none}
.cover.gk-tile .cv-body{min-height:0;padding:11px 14px 14px;justify-content:flex-start;gap:4px}
.cover.gk-tile .cv-body b{font-family:var(--ui);font-weight:900;font-size:18px;letter-spacing:-.02em;line-height:1.15;color:var(--ink);text-shadow:none}
.cover.gk-tile .cv-body .small{color:var(--muted);text-shadow:none}
.cover.gk-tile .cv-keys{color:var(--muted);font:700 11.5px var(--mono)}
.cover.gk-tile .pill{background:var(--tint);color:var(--ink)}
.cover.gk-tile:hover{transform:translateY(-2px)}
.cover.gk-tile.big .cv-body b{font-size:22px}
.cover.gk-tile{font-family:var(--ui)}
.covers.gk-flag{grid-template-columns:1fr}
@media (min-width:720px){.covers.gk-flag{grid-template-columns:1fr 1fr}}
@media (min-width:980px){.covers:not(.gk-flag){grid-template-columns:repeat(4,1fr)}}
@media (pointer:coarse){.cover.gk-tile .cv-keys{display:none}}
@media (max-width:360px){.cover.gk-tile .cv-body b{font-size:16px}}
@media (prefers-reduced-motion:reduce){.gk-btn:active,.gk .btn:active,.gk .opt:active,.gk-ans:active{transform:none}}
`;
let injected = false;
/* put the look on the page once, the first time a game draws (it rides in the arcade's chunk) */
export function kitStyle() {
  if (injected || typeof document === 'undefined' || !document.head) return;
  injected = true;
  const s = document.createElement('style'); s.id = 'gamekit-css'; s.textContent = KIT_CSS; document.head.appendChild(s);
  /* the page under a stage does not scroll, and the toast moves to the title, for exactly as
     long as a stage is on the page — read after every render, never remembered */
  const fit = () => {
    const gk = document.querySelector('.gk'); stageOn(!!gk);
    /* a toast while a game is up speaks from the title, over the name and the progress blocks, where
       nothing is tapped — never over the X, the pill or a button in the play */
    const t = gk && document.querySelector('.toast:not([data-gk])'), mid = gk && gk.querySelector('.gk-mid');
    if (t && mid) { const r = mid.getBoundingClientRect(); t.dataset.gk = '1';
      Object.assign(t.style, { left: (r.left + r.width / 2) + 'px', top: Math.max(4, r.top) + 'px', maxWidth: Math.max(120, r.width) + 'px', bottom: 'auto' }); }
  };
  try { new MutationObserver(fit).observe(document.body, { childList: true, subtree: true }); } catch (e) { /* no observer: the class stays off */ }
  fit();
}
/* while a stage is up the page under it does not scroll, and the toast moves to the title */
export function stageOn(on) {
  if (typeof document === 'undefined' || !document.documentElement) return;
  document.documentElement.classList.toggle('gk-on', !!on);
}

/* ── THE FIELD: a canvas game's scene in the look ───────────────────────────────────────────
   Change Rush, the Climb, the shifts: the canvas is a block on the stage (radius 20) in the
   game's lighter colour, the honeycomb tone on tone and a lighter disc behind the middle —
   the stage's own three parts, never the town's painting (that is the town's, not the game's).
   The comb is drawn as lines, not a picture (FAMILY-STANDARD §11). */
const TILE = {};
function combTile(dark) {
  const k = dark ? 'd' : 'l';
  if (TILE[k] !== undefined) return TILE[k];
  if (typeof document === 'undefined') return (TILE[k] = null);
  const s = 18, w = Math.round(Math.sqrt(3) * s), h = 3 * s, c = document.createElement('canvas');
  c.width = w; c.height = h;
  const x = c.getContext('2d');
  if (!x) return (TILE[k] = null);
  x.strokeStyle = dark ? 'rgba(255,255,255,.07)' : 'rgba(255,255,255,.26)'; x.lineWidth = 2; x.beginPath();
  x.moveTo(0, s / 2); x.lineTo(w / 2, 0); x.lineTo(w, s / 2);
  x.moveTo(0, s / 2); x.lineTo(0, 1.5 * s); x.lineTo(w / 2, 2 * s); x.lineTo(w, 1.5 * s);
  x.moveTo(w / 2, 2 * s); x.lineTo(w / 2, 3 * s);
  x.stroke();
  return (TILE[k] = c);
}
export function fieldColours(look, dark = false) {
  const L = LOOKS[lookOf(look)] || LOOKS.sc;
  return dark ? L.dusk : L.day;
}
/* ── THE PAINTED ART (tools/gemini-art.py): a canvas game's backdrop and its props are painted
   files in public/games/, drawn with an AI image model from written briefs. Each is asked for
   the first time a frame wants it and drawn from the frame after it has loaded; until then
   the field and the code-drawn props stand in, so a scene never blanks (and node, which loads
   no pictures, always draws the fallback). */
const ART = {};
export function paintedArt(name) {
  if (typeof Image === 'undefined') return null;
  let a = ART[name];
  if (!a) {
    a = ART[name] = { img: new Image(), ok: false };
    a.img.onload = () => { a.ok = !!(a.img.naturalWidth || a.img.width); };
    a.img.decoding = 'async'; a.img.src = `./games/${name}.webp`;
  }
  return a.ok ? a.img : null;
}
/* a painted prop, fitted inside its box (bottom-centred, never stretched), a touch dimmer at dusk */
export function drawSprite(ctx, name, x, y, w, h, dark = false) {
  const im = paintedArt(name);
  if (!im) return false;
  const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.min(w / iw, h / ih), dw = iw * k, dh = ih * k;
  if (dark) { ctx.save(); ctx.filter = 'brightness(.8) saturate(.92)'; }
  ctx.drawImage(im, x + (w - dw) / 2, y + h - dh, dw, dh);
  if (dark) ctx.restore();
  return true;
}
const clipField = (ctx, W, H, k) => { ctx.beginPath(); ctx.moveTo(k, 0); ctx.arcTo(W, 0, W, H, k); ctx.arcTo(W, H, 0, H, k); ctx.arcTo(0, H, 0, 0, k); ctx.arcTo(0, 0, W, 0, k); ctx.closePath(); ctx.clip(); };
/* a band of the painted backdrop drawn again, over what stands behind it (the shop's counter
   in front of its customer) */
export function plateBand(ctx, img, W, H, y0, y1 = H, r = 20) {
  if (!img) return;
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  ctx.save(); clipField(ctx, W, H, Math.min(r, W / 2, H / 2));
  ctx.drawImage(img, 0, (y0 / H) * ih, iw, ((y1 - y0) / H) * ih, 0, y0, W, y1 - y0);
  ctx.restore();
}
/* the field, and over it the scene's painted backdrop once it has loaded (`scene`: cc, cr, yard,
   dock, shop, desk, map). Returns the backdrop drawn, or null while the field stands alone. */
export function stageField(ctx, W, H, look, { dark = false, r = 20, scene = '' } = {}) {
  const [, g2] = fieldColours(look, dark), k = Math.min(r, W / 2, H / 2);
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  clipField(ctx, W, H, k);
  ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);
  const t = combTile(dark), p = t && ctx.createPattern ? ctx.createPattern(t, 'repeat') : null;
  if (p) { ctx.fillStyle = p; ctx.fillRect(0, 0, W, H); }
  const disc = ctx.createRadialGradient(W / 2, H * 0.5, 0, W / 2, H * 0.5, Math.min(W, H) * 0.5);
  disc.addColorStop(0, dark ? 'rgba(255,255,255,.08)' : 'rgba(255,255,255,.28)'); disc.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = disc; ctx.fillRect(0, 0, W, H);
  const img = scene ? paintedArt(`plate-${scene}-${dark ? 'dusk' : 'day'}`) : null;
  if (img) ctx.drawImage(img, 0, 0, W, H);
  ctx.restore();
  return img;
}
