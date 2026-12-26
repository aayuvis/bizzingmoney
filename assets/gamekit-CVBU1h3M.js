import{e as d}from"./index-DiqqPX2V.js";const A=`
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
`;function C(){if(typeof document>"u"||document.getElementById("bz-play-css"))return;const e=document.createElement("style");e.id="bz-play-css",e.textContent=A,document.head.appendChild(e)}C();const h={so:{name:"Stall of My Own",who:"mango",day:["#FF9F5A","#FFB680"],dusk:["#6A3418","#80421F"],why:"fruit on the stall — stock that spoils if you over-buy"},m40:{name:"The Market Game",who:"pip-think",day:["#A996FF","#BFB0FF"],dusk:["#3B2F78","#4A3C92"],why:"Pip reads the sheet before anything is bought"},sc:{name:"Smart Choices",who:"postpup",day:["#7CC4FF","#9BD3FF"],dusk:["#173F5F","#1E4F76"],why:"the postie brings the messages — real ones and traps"},mp:{name:"Month Planner",who:"tick",day:["#B9E04A","#CDEC72"],dusk:["#38480F","#465A15"],why:"a pocket watch: a month, a bill at a time"},cc:{name:"Compound Climb",who:"cranekid",day:["#19C9B6","#46DFCE"],dusk:["#0C4742","#115A54"],why:"a crane that builds the tower a year at a time"},sb:{name:"Save or Borrow?",who:"piggy",day:["#3FD585","#66E3A0"],dusk:["#10482D","#175A3A"],why:"the piggy bank — saving against borrowing"},cr:{name:"Change Rush",who:"jamjar",day:["#FF8A66","#FFA587"],dusk:["#6A2C1B","#823824"],why:"a jar of coins, counted exactly"},st:{name:"Market Storm",who:"duckie",day:["#7AA2FF","#98B7FF"],dusk:["#1F3570","#294488"],why:"a duck rides out the storm and keeps to its plan"},mc:{name:"The Market Cup",who:"bullcalf",day:["#FFC233","#FFD466"],dusk:["#5A420A","#6E510F"],why:"a calf of the Exchange, out for a season"},mn:{name:"Main Street",who:"brick",day:["#E59BFF","#EDB6FF"],dusk:["#4E2166","#612C7E"],why:"a brick for every shop on the street"},shift:{name:"A shift",who:"cogmouse",day:["#FF8FC0","#FFABD0"],dusk:["#64264A","#7A3059"],why:"the Works mouse — a job well done"}},m={sr:"so",nw:"sc",ss:"sc",bb:"mp",tt:"mp",sn:"cc"};function u(e){const a=String(e||"");return h[a]?a:m[a]?m[a]:/^job:/.test(a)?"shift":a==="market40"?"m40":""}function E(e){const a=(h[u(e)]||h.sc).who;return/^pip-/.test(a)?`./mascot/${a}.webp`:`./avatars/fin/${a}.webp`}function y(e,a="",t=384){return`<img class="gk-hero${a?" "+a:""}" src="${E(e)}" alt="" width="${t}" height="${t}" decoding="async" draggable="false">`}const x={x:.043,y:.1,s:.9};function I(e){const a=u(e)||"sc";return`<div class="gk-herobox gk-scene" aria-hidden="true" style="--scene:url(./games/scene-${a}-day.webp);--scene-dusk:url(./games/scene-${a}-dusk.webp)">${y(a)}</div>`}const z='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';function S(e="Leave the game",a="gquit",t=""){return`<button type="button" class="gk-x" data-act="${a}"${t?` data-arg="${d(t)}"`:""} aria-label="${d(e)}">${z}</button>`}function M(e,a,t){e=Math.max(0,e|0),a=Math.max(1,a|0);const o=d(t||`${Math.min(a,e+1)} of ${a}`);return a>20?`<div class="gk-prog bar" role="img" aria-label="${o}"><i style="width:${Math.round(100*Math.min(1,e/a))}%"></i></div>`:`<div class="gk-prog" role="img" aria-label="${o}">${Array.from({length:a},(i,r)=>`<i class="${r<e?"d":r===e?"n":""}"></i>`).join("")}</div>`}const B=e=>`<span class="kbd">${d(e)}</span>`;function P({title:e="",prog:a=null,pill:t=null,pillLabel:o="",chips:i=[],exit:r=!0,exitAct:n="gquit",exitArg:s="",exitLabel:l="Leave the game"}={}){const p=i.filter(g=>g!=null&&String(g).replace(/<[^>]*>/g,"").trim());return`<div class="hud gk-hud">
    <div class="gk-l">${r?S(l,n,s):""}</div>
    <div class="gk-mid"><b class="gk-title">${e}</b>${a?M(a[0],a[1],a[2]):""}${p.length?`<div class="gk-chips">${p.map(g=>`<span class="box">${g}</span>`).join("")}</div>`:""}</div>
    <div class="gk-r">${t!=null&&t!==""?`<span class="gk-pill" ${o?`aria-label="${d(o)}"`:""}><b class="tabnum">${t}</b>${o?`<span>${d(o)}</span>`:""}</span>`:""}</div>
  </div>`}function R(e){const a=u(e.look)||"sc";return`<section class="stage endcard gk-end${e.cls?" "+e.cls:""}" data-end="${d(a)}"${e.attrs||""} style="text-align:center">
    <h2 class="gk-end-h">${e.head||"Round done"}</h2>
    <div class="gk-score"><b class="tabnum">${d(String(e.big))}</b>${e.of?`<span>${e.of}</span>`:""}</div>
    ${e.sub?`<p class="endkey">${e.sub}</p>`:""}
    <div class="gk-endhero" aria-hidden="true">${y(a,"end",256)}${e.face||""}</div>
    ${e.best||""}
    ${e.pay!=null?`<div class="gk-endrow">${e.pay}</div>`:""}
    ${e.say||""}
    ${e.body||""}
    ${e.practised||""}
    ${e.offer||""}
    ${e.paid||""}
    ${e.goals||""}
    <div class="gk-btns">${e.again===!1?"":`<button class="gk-btn alt" data-act="${e.againAct||"gAgain"}"${e.againArg?` data-arg="${d(e.againArg)}"`:""}>${d(e.againLabel||"Play again")}</button>`}
      <button class="gk-btn" data-act="${e.doneAct||"gquit"}">${d(e.done||"Done")} ${B("Enter")}</button></div>
  </section>`}function G(e,a=!1){return`<span class="gk-pay${a?" quiet":""}">${e}</span>`}const v=e=>`url("./kit/${e==="dusk"?"comb-dusk":"comb"}.svg")`,j=()=>Object.entries(h).map(([e,a])=>`.gk[data-look="${e}"],.gk-tile[data-look="${e}"]{--g:${a.day[0]};--g2:${a.day[1]}}html[data-bz-dark] .gk[data-look="${e}"],html[data-bz-dark] .gk-tile[data-look="${e}"]{--g:${a.dusk[0]};--g2:${a.dusk[1]}}`).join(`
`),q=`
.gk{--key-ink:#14161A;--gi:#14161A;--btn:#14161A;--btn-t:#FFFDF8;--block:#FFFDF8;--edge:rgba(20,22,26,.2);--soft:rgba(20,22,26,.12);--ok:#8BE04E;--bad:#B3261E;--fix-tint:#FFE4DF;
  --k1:#FFC233;--k2:#FF8FB1;--k3:#9DB8FF;--k4:#C6F065;--k5:#FFB07A;--k6:#C9A7FF;--gut:clamp(12px,3.4vw,28px);
  --ink:#14161A;--muted:#50555F;--paper:#FFFDF8;--surface:#FFFDF8;--surface2:#F4F1EA;--tint:#F0ECE2;--line:#E2DDD1;--line-soft:#ECE7DC;
  --action:#14161A;--action-hi:#14161A;--action-ink:#FFFDF8;--action-tint:#F0ECE2;--comb:${v("day")};
  position:fixed;inset:0;z-index:75;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;
  background:var(--comb) 50% 0,radial-gradient(circle at 50% 46%,var(--g2) 0 min(46vw,38vh),transparent calc(min(46vw,38vh) + 1px)),var(--g);
  color:var(--gi);font-family:var(--ui);text-shadow:none}
.gk *{text-shadow:none}
html[data-bz-dark] .gk{--gi:#F7F5EF;--btn:#FFC233;--btn-t:#14161A;--block:#1D2127;--edge:rgba(0,0,0,.42);--soft:rgba(255,255,255,.14);--ok:#8FE388;--bad:#FF9A8F;--fix-tint:#4A2320;
  --ink:#F7F5EF;--muted:#B9BEC8;--paper:#1D2127;--surface:#1D2127;--surface2:#282D35;--tint:#2F353E;--line:#3A414B;--line-soft:#30363F;
  --action:#FFC233;--action-hi:#FFC233;--action-ink:#14161A;--action-tint:#2F353E;--comb:${v("dusk")}}
${j()}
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
.gk-start .gk-herobox.gk-scene .gk-hero{position:absolute;left:${x.x*100}%;top:${x.y*100}%;height:${x.s*100}%;width:auto;aspect-ratio:1}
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
`;let f=!1;function N(){if(f||typeof document>"u"||!document.head)return;f=!0;const e=document.createElement("style");e.id="gamekit-css",e.textContent=q,document.head.appendChild(e);const a=()=>{const t=document.querySelector(".gk");D(!!t);const o=t&&document.querySelector(".toast:not([data-gk])"),i=t&&t.querySelector(".gk-mid");if(o&&i){const r=i.getBoundingClientRect();o.dataset.gk="1",Object.assign(o.style,{left:r.left+r.width/2+"px",top:Math.max(4,r.top)+"px",maxWidth:Math.max(120,r.width)+"px",bottom:"auto"})}};try{new MutationObserver(a).observe(document.body,{childList:!0,subtree:!0})}catch{}a()}function D(e){typeof document>"u"||!document.documentElement||document.documentElement.classList.toggle("gk-on",!!e)}const b={};function T(e){const a=e?"d":"l";if(b[a]!==void 0)return b[a];if(typeof document>"u")return b[a]=null;const t=18,o=Math.round(Math.sqrt(3)*t),i=3*t,r=document.createElement("canvas");r.width=o,r.height=i;const n=r.getContext("2d");return n?(n.strokeStyle=e?"rgba(255,255,255,.07)":"rgba(255,255,255,.26)",n.lineWidth=2,n.beginPath(),n.moveTo(0,t/2),n.lineTo(o/2,0),n.lineTo(o,t/2),n.moveTo(0,t/2),n.lineTo(0,1.5*t),n.lineTo(o/2,2*t),n.lineTo(o,1.5*t),n.moveTo(o/2,2*t),n.lineTo(o/2,3*t),n.stroke(),b[a]=r):b[a]=null}function O(e,a=!1){const t=h[u(e)]||h.sc;return a?t.dusk:t.day}const w={};function F(e){if(typeof Image>"u")return null;let a=w[e];return a||(a=w[e]={img:new Image,ok:!1},a.img.onload=()=>{a.ok=!!(a.img.naturalWidth||a.img.width)},a.img.decoding="async",a.img.src=`./games/${e}.webp`),a.ok?a.img:null}function K(e,a,t,o,i,r,n=!1){const s=F(a);if(!s)return!1;const l=s.naturalWidth||s.width,p=s.naturalHeight||s.height,g=Math.min(i/l,r/p),c=l*g,k=p*g;return n&&(e.save(),e.filter="brightness(.8) saturate(.92)"),e.drawImage(s,t+(i-c)/2,o+r-k,c,k),n&&e.restore(),!0}const $=(e,a,t,o)=>{e.beginPath(),e.moveTo(o,0),e.arcTo(a,0,a,t,o),e.arcTo(a,t,0,t,o),e.arcTo(0,t,0,0,o),e.arcTo(0,0,a,0,o),e.closePath(),e.clip()};function Y(e,a,t,o,i,r=o,n=20){if(!a)return;const s=a.naturalWidth||a.width,l=a.naturalHeight||a.height;e.save(),$(e,t,o,Math.min(n,t/2,o/2)),e.drawImage(a,0,i/o*l,s,(r-i)/o*l,0,i,t,r-i),e.restore()}function _(e,a,t,o,{dark:i=!1,r=20,scene:n=""}={}){const[,s]=O(o,i),l=Math.min(r,a/2,t/2);e.clearRect(0,0,a,t),e.save(),$(e,a,t,l),e.fillStyle=s,e.fillRect(0,0,a,t);const p=T(i),g=p&&e.createPattern?e.createPattern(p,"repeat"):null;g&&(e.fillStyle=g,e.fillRect(0,0,a,t));const c=e.createRadialGradient(a/2,t*.5,0,a/2,t*.5,Math.min(a,t)*.5);c.addColorStop(0,i?"rgba(255,255,255,.08)":"rgba(255,255,255,.28)"),c.addColorStop(1,"rgba(255,255,255,0)"),e.fillStyle=c,e.fillRect(0,0,a,t);const k=n?F(`plate-${n}-${i?"dusk":"day"}`):null;return k&&e.drawImage(k,0,0,a,t),e.restore(),k}export{h as L,N as a,Y as b,_ as c,K as d,R as e,E as h,B as k,u as l,G as p,I as s,P as t};
