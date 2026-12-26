/* playstyle.js — the styles of the Play games of docs/12 weeks 3–5 (Market Storm's plan, the
   Market Cup's series, Main Street's drawn street, the Market Game's Exchange hall), light and
   dark. They travel WITH the games: arcade.js and marketgame.js load on demand, and so does
   this, so the first screen (≤ 1.5 MB, test/browser.mjs) carries none of it. Injected once.
   It is plain CSS in a string; edit it as CSS. */
const CSS = `
/* play.css — the Play games of docs/12 weeks 3–5: Market Storm's plan, the Market Cup's
   series, Main Street's drawn street and the Market Game's Exchange hall. Light and dark. */

/* ── Market Storm · the plan is the game (docs/12 §2.5) ── */
.gplay .stacts{display:grid;gap:8px}
/* on a phone the way out sits right under the price, above the news and the shouting: the SELL
   button must be in reach the moment the storm starts, not below the fold */
@media (max-width:640px){
  .gplay .ststage > div:first-child{order:0}
  .gplay .ststage .stchart{order:1}
  .gplay .ststage .stacts{order:2}
  .gplay .ststage .stnews,.gplay .ststage .stshout,.gplay .ststage .stplan{order:3}
  .gplay .ststage .hint,.gplay .ststage > .grow{order:4}
}
.gplay .stcard{text-align:left;display:grid;gap:8px;padding:14px 16px}
.gplay .stfacts{margin:0;padding-left:18px;display:grid;gap:3px;font-size:14px;font-weight:600;color:var(--ink)}
.gplay .stq{display:grid;gap:8px;padding:12px;background:var(--block);color:var(--ink);border-radius:22px;box-shadow:0 5px 0 var(--edge)}
.gplay .stq .eyebrow{color:var(--muted)}
.gplay .stq.now{box-shadow:0 0 0 3px var(--gi),0 5px 0 var(--edge)}
.gplay .stopt{min-height:48px;box-shadow:none;background:var(--surface2)}
.gplay .stopt.on{background:var(--ok);color:var(--key-ink);box-shadow:0 0 0 2px var(--ink)}
.gplay .stwords{font-weight:650;font-size:14.5px;margin:4px 0 0;color:var(--ink)}
.gplay .stnews{display:grid;gap:6px}
/* the Gazette: newsprint, set in a serif, so a headline never reads as the cast shouting */
.gplay .sthead{display:grid;gap:3px;text-align:left;padding:10px 13px;border-radius:16px;background:var(--block);color:var(--ink);
  border-left:5px solid var(--ink);box-shadow:0 5px 0 var(--edge);font-family:Georgia,'Times New Roman',serif}
.gplay .sthead .eyebrow{color:var(--muted)}
.gplay .sthead b{font-size:14.5px;line-height:1.35}
.gplay .sthead.in{animation:stshout .5s cubic-bezier(.2,1.5,.4,1) both}
.gplay .stscore{align-self:stretch;color:var(--ink)}
.gplay .stmoney{text-align:left}
@media (prefers-reduced-motion:reduce){.gplay .sthead.in{animation:none !important}}
:root[data-motion="reduced"] .gplay .sthead.in{animation:none !important}

/* ── Main Street · a drawn street (docs/12 §2.9): every square a shopfront with an awning
   in its price band, the bills in red, chance striped, pay day in gold, and the road
   itself running round the middle with its white line. Every colour is a token. ── */
.msboard .mssq{padding-top:9px}
.msboard .mssq::before{content:"";position:absolute;left:0;right:0;top:0;height:7px;border-radius:6px 6px 0 0;
  background:repeating-linear-gradient(90deg,var(--aw,var(--muted)) 0 7px,var(--block) 7px 12px)}
.msboard .mssq[data-tier="1"]{--aw:var(--grow)}
.msboard .mssq[data-tier="2"]{--aw:var(--treasure)}
.msboard .mssq[data-tier="3"]{--aw:var(--spend)}
.msboard .mssq[data-t="market"]{--aw:var(--save)}
.msboard .mssq[data-t="bill"]::before{background:var(--spend)}
.msboard .mssq[data-t="chance"]::before{background:repeating-linear-gradient(-45deg,var(--save) 0 5px,var(--block) 5px 9px,var(--spend) 9px 14px,var(--block) 14px 18px)}
.msboard .mssq[data-t="start"]::before{background:var(--treasure)}
.msboard .mssq[data-t="rest"]::before{background:var(--muted)}
.msboard .msmid{box-shadow:0 0 0 7px color-mix(in srgb,var(--ink) 72%,var(--block));outline:2px dashed var(--block);outline-offset:3.5px;margin:9px}
.msbuy .mscush{font-weight:650;color:var(--grow)}
.msbuy .mscush.thin{color:var(--spend)}

/* ── The Market Game · the Exchange hall, in its look (gamekit.js LOOKS.m40) ── */
.m40hall .card{background:var(--block);color:var(--ink);border:0;border-radius:22px;box-shadow:0 6px 0 var(--edge)}
.m40hall .m40title{text-align:center}
.m40how ol{margin:6px 0 8px;padding:0;list-style:none;display:grid;gap:7px;font-size:14.5px}
.m40how ol li{display:flex;gap:10px;align-items:flex-start}
.m40how ol li .k{flex:none;display:grid;place-items:center;width:26px;height:26px;border-radius:9px;font:900 13px/1 var(--ui);background:var(--k1);color:var(--key-ink)}
.m40how{width:min(100%,640px);text-align:left}
.m40acts{width:min(100%,640px)}
.m40head{box-shadow:0 6px 0 var(--edge)}
.m40steps{list-style:none;margin:0;padding:0;display:flex;justify-content:center;gap:12px}
.m40steps button{display:grid;place-items:center;padding:0;width:48px;height:48px;border-radius:50%;border:0;background:var(--block);color:var(--ink);font-weight:900;font-size:17px;box-shadow:0 4px 0 var(--edge)}
.m40steps li.on button{background:var(--btn);color:var(--btn-t);box-shadow:none}
.m40steps li.done:not(.on) button{background:var(--ok);color:var(--ink)}
.m40nav .btn{min-height:52px}

/* ── The Market Cup · last week, said; how spread out you are, drawn ── */
.cupmv{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;font:800 11.5px/1.5 var(--ui);background:var(--tint);color:var(--ink)}
.cupmv.up{background:var(--grow-tint);color:var(--grow)}.cupmv.down{background:var(--spend-tint);color:var(--spend)}
.cuplast{font-size:14.5px;line-height:1.4}
.cupspread{display:flex;align-items:center;gap:6px;font-weight:800;font-size:13.5px;color:var(--gi);align-self:center}
.cupspread i{width:22px;height:12px;border-radius:6px;background:var(--soft)}.cupspread i.on{background:var(--gi)}
.cupline{padding:8px 12px}.cupline svg{display:block;width:100%}
.cuptable{text-align:left}
.gk .alrow{background:var(--block);border:0;border-radius:18px;box-shadow:0 5px 0 var(--edge);color:var(--ink)}
.gk .alrow.sel{box-shadow:0 0 0 3px var(--gi),0 5px 0 var(--edge)}
.gk .stepper button{width:44px;height:44px;border-radius:14px;background:var(--surface2);border:0;color:var(--ink)}
/* ── Market Storm · Sell is the one dark button; when the panic is high it calls to you ── */
.gk .stsell.tempt{box-shadow:0 0 0 4px var(--bad)}
.gk .stq{background:var(--block);color:var(--ink);border-radius:22px;box-shadow:0 5px 0 var(--edge)}
.gk .stq.now{box-shadow:0 0 0 3px var(--gi),0 5px 0 var(--edge)}
.gk .sthead{background:var(--block);color:var(--ink);border-left:4px solid var(--ink);box-shadow:0 5px 0 var(--edge)}
.gk .sthead .eyebrow{color:var(--muted)}
.gk .stscore,.gk .stmoney{text-align:left}
`;
export function playStyles() {
  if (typeof document === 'undefined' || document.getElementById('bz-play-css')) return;
  const el = document.createElement('style'); el.id = 'bz-play-css'; el.textContent = CSS;
  document.head.appendChild(el);
}
playStyles();
