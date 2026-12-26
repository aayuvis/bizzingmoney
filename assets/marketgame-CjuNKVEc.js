import{w as we,W as Z,r as D,C as ee,m as f,R as A,k as ae,e as c,s as ne,i as be,a as ge}from"./index-lfo__j-p.js";import{h as $e,k as H,e as xe,p as te,a as ke,b as Me,t as Se}from"./gamekit-C-f2ZpqG.js";import{COMPANIES as G,SECTORS as F,byId as k}from"./companies-CS4VQeKL.js";import{byLevel as j,PESTEL as Te}from"./events-u4iye1A4.js";const oe=40,y={baseMultiple:16,multOnGrowth:.55,multOnRate:.075,multOnDisrupt:-6,multFloor:4,multCeil:45,growthFloor:4.5,growthHalfLife:10,interestSpread:1.8,shockHeal:.55,eventsPerYear:{macro:1.1,country:.9,sector:.7,company:.55}};function Y(e,s){const n=e.reduce((o,t)=>o+t.w,0);let a=s()*n;for(const o of e)if(a-=o.w,a<=0)return o;return e[e.length-1]}function Ee(e,s){const n=D((e||1)^523124044),a=Array.from({length:s},()=>[]),o=(t,r,l)=>{t<s&&a[t].push({...r,year:t,scope:l})};for(let t=0;t<s;t++)["macro","country"].forEach(r=>{let l=y.eventsPerYear[r];for(;l>0;)n()<Math.min(1,l)&&o(t,Y(j[r],n),{kind:r}),l-=1}),F.forEach(r=>{n()<y.eventsPerYear.sector&&o(t,Y(j.sector,n),{kind:"sector",sector:r.id})}),G.forEach(r=>{n()<y.eventsPerYear.company&&o(t,Y(j.company,n),{kind:"company",company:r.id})});return a}function Ae(e,s){return e.scope.kind==="macro"||e.scope.kind==="country"?!0:e.scope.kind==="sector"?e.scope.sector===s.sector:e.scope.company===s.id}function Fe(e,s=oe){const n=we(e,s*Z+4),a=Ee(e,s),o=D((e||1)^2007643084),t=()=>(o()+o()+o()-1.5)*2,r={};return G.forEach(l=>{const d=l.dna;let h=d.rev0,i=d.margin,u=0;const p=[],x=[];for(let m=0;m<s;m++){const b=n[Math.min(n.length-1,m*Z)],g=a[m].filter($=>Ae($,l));g.forEach($=>p.push({e:$,left:$.years}));let I=0,U=0,K=0,X=0;for(let $=p.length-1;$>=0;$--){const S=p[$],O=S.e.eff,N=S.left/S.e.years;I+=(O.rev||0)*N,U+=(O.margin||0)*N,K+=(O.mult||0)*N,S.left===S.e.years&&(X+=O.shock||0),S.left--,S.left<=0&&p.splice($,1)}const ce=(b.growth-ee.growthMean)*d.cyc,he=b.inflation*d.pricing,pe=Math.pow(.5,m/y.growthHalfLife),ue=(y.growthFloor+(d.growth-y.growthFloor)*pe+ce+he)/100+I+t()*.012;h=Math.max(20,h*(1+ue));const me=b.inflation*(1-d.pricing)/100*.35,ve=d.disrupt*.0012;i=Math.max(.005,Math.min(.55,d.margin-me-ve*m+U+t()*.004));const V=h*i,J=h*d.debt,Q=J*(b.rate+y.interestSpread)/100,R=V-Q,ye=Math.max(0,R)*d.payout;let E=y.baseMultiple+y.multOnGrowth*d.growth+y.multOnDisrupt*d.disrupt-y.multOnRate*y.baseMultiple*(b.rate-ee.rateNeutral)*d.rateSens;E*=1+K,E=Math.max(y.multFloor,Math.min(y.multCeil,E)),u=u*y.shockHeal+X;const fe=Math.max(h*.05,R*E)*(1+u);x.push({year:m,revenue:h,margin:i,ebit:V,interest:Q,net:R,dividend:ye,debt:J,mult:E,value:fe,shock:u,rate:b.rate,inflation:b.inflation,growth:b.growth,events:g})}r[l.id]=x}),{world:n,calendar:a,years:r}}function Ie(e,s){const n=e.years[s],a=n[0].value;return n.map(o=>o.value/a*100)}function Oe(e,s,n){const a=e.years[s],o=k[s];if(n<=0||!a||!a[n-1])return{move:0,reasons:[],events:a&&a[Math.max(0,n)]&&a[Math.max(0,n)].events||[]};const t=a[n-1],r=a[n],l=r.value/t.value-1,d=[],h=r.revenue/t.revenue-1,i=r.margin-t.margin,u=r.mult/t.mult-1;return Math.abs(h)>.02&&d.push({w:Math.abs(h),t:`it sold ${h>0?"more":"less"} — revenue ${h>0?"up":"down"} ${Math.abs(h*100).toFixed(0)}%`}),Math.abs(i)>.004&&d.push({w:Math.abs(i)*12,t:`it kept ${i>0?"more":"less"} of each rupee — margin ${i>0?"up":"down"} ${Math.abs(i*100).toFixed(1)} points`}),Math.abs(u)>.03&&d.push({w:Math.abs(u),t:`people would pay ${u>0?"more":"less"} per rupee of profit — the multiple went ${t.mult.toFixed(0)} to ${r.mult.toFixed(0)}`}),Math.abs(r.rate-t.rate)>.4&&d.push({w:Math.abs(r.rate-t.rate)/8*(o.dna.rateSens||1),t:`the bank rate moved ${t.rate.toFixed(2)}% to ${r.rate.toFixed(2)}%, and this one carries ${o.dna.debt.toFixed(1)}x revenue in debt`}),{move:l,reasons:d.sort((p,x)=>x.w-p.w).map(p=>p.t),events:r.events}}const v=e=>(e*100).toFixed(1)+"%",w=e=>f(Math.round(e));function Pe(e,s,n){const a=k[s],o=e.years[s],t=o[n],r=n>0?o[n-1]:null,l=i=>r?t[i]-r[i]:0,d=i=>r&&r[i]?t[i]/r[i]-1:0,h=F.find(i=>i.id===a.sector);return{company:a,year:n,sector:h,lines:[{k:"Revenue",v:w(t.revenue),d:r?v(d("revenue")):"",up:l("revenue")>=0},{k:"Operating profit",v:w(t.ebit),d:r?v(d("ebit")):"",up:l("ebit")>=0},{k:"Margin",v:v(t.margin),d:r?((t.margin-r.margin)*100).toFixed(1)+" pts":"",up:l("margin")>=0},{k:"Interest paid",v:w(t.interest),d:r?v(d("interest")):"",up:l("interest")<=0},{k:"Profit after interest",v:w(t.net),d:r?v(d("net")):"",up:l("net")>=0},{k:"Dividend paid",v:w(t.dividend),d:r?v(d("dividend")):"",up:l("dividend")>=0},{k:"Borrowings",v:w(t.debt),d:r?v(d("debt")):"",up:l("debt")<=0}],ratios:[{k:"Profit per rupee of sales",v:v(t.net/t.revenue),note:"Of every rupee that came in, this much was still there at the end."},{k:"Interest as a share of profit",v:t.ebit>0?v(t.interest/t.ebit):"more than it earned",note:t.ebit<=0||t.interest>t.ebit?"It did not earn enough to cover the interest. That is how businesses fail.":t.interest/t.ebit>.4?"A large slice of what it earns goes straight to the lender.":"Comfortably covered."},{k:"Borrowings against sales",v:(t.debt/t.revenue).toFixed(2)+"x",note:"How many years of sales it would take to repay everything."},{k:"Paid out to owners",v:v(t.dividend/Math.max(1,t.net)),note:"The rest was kept inside the business."},{k:"What people pay per rupee of profit",v:t.net>0?t.mult.toFixed(1)+"x":"n/a",note:t.net>0?"The multiple. It moves with the bank rate and with the mood.":"It made a loss, so there is no profit to price. That is the point."}],events:t.events,world:{rate:t.rate,inflation:t.inflation,growth:t.growth}}}const We=["It has been a year of real progress, and I want to begin by thanking every one of our people for it.","I am pleased to report a year in which the strategy we set out has done exactly what we said it would.","This was a strong year, and a satisfying one."],Le=["This was a year of two halves, and I will not pretend the second was the easier one.","We made real progress in a market that gave us very little help.","A year of building rather than harvesting."],Ce=["I will not dress this up: it has been a difficult year.","This was a disappointing year, and the board takes responsibility for it.","We entered the year with confidence and we leave it wiser."];function Re(e,s,n){const a=k[s],o=e.years[s],t=o[n],r=n>0?o[n-1]:null,l=r?t.revenue/r.revenue-1:0,d=r?t.net/Math.max(1,Math.abs(r.net))-1:0,h=r?t.margin<r.margin:!1,i=g=>g[(n*7+a.id.length*3)%g.length],u=d>.08&&l>.04,p=d<-.1||t.net<0,x=i(u?We:p?Ce:Le),m=[];return m.push(r?l>=0?`Revenue grew ${v(l)} to ${w(t.revenue)}.`:`Revenue fell ${v(-l)} to ${w(t.revenue)}, which is not where we wanted to be.`:`In our first year, revenue was ${w(t.revenue)}.`),h?m.push(p?`Margins came under pressure, at ${v(t.margin)} against ${v(r.margin)}.`:`We chose to invest ahead of demand, and margins reflect that at ${v(t.margin)}.`):r&&m.push(`Margins improved to ${v(t.margin)}, which reflects discipline on cost.`),t.interest/Math.max(1,t.ebit)>.45&&m.push(`Our interest bill of ${w(t.interest)} remains the single largest call on operating profit, and reducing it is a priority.`),t.dividend>0&&r&&t.dividend>=r.dividend?m.push(`The board is recommending a dividend of ${w(t.dividend)}, which we regard as a signal of confidence.`):r&&t.dividend<r.dividend*.9&&m.push(`The board has taken the difficult decision to reduce the dividend to ${w(t.dividend)} in order to protect the balance sheet.`),(t.events||[]).slice(0,2).forEach(g=>{m.push(g.scope.kind==="company"?`You will have seen that ${g.head.toLowerCase()}. We have addressed this directly.`:`The wider picture — ${g.head.toLowerCase()} — shaped the year for everyone in ${F.find(I=>I.id===a.sector).name.toLowerCase()}.`)}),{company:a,year:n,open:x,body:m,close:u?"We enter the coming year with confidence and with the balance sheet to act on it.":p?"We have a clear plan, and we expect the coming year to be one of repair.":"There is work to do, and we know what it is.",omissions:[h&&!p?'Called a margin squeeze "investment ahead of demand".':null,t.debt/t.revenue>1.5?`Did not mention that borrowings are ${(t.debt/t.revenue).toFixed(1)}x revenue.`:null,t.net<0?"Led with revenue because profit was negative.":null].filter(Boolean)}}const Ne=()=>ae(A.s),T=[{id:0,name:"The long boom",from:0,years:10,blurb:"Money is cheap and everything is going up. The hard part is telling luck from judgement."},{id:1,name:"When it turned",from:10,years:10,blurb:"Rates rise, and the businesses that borrowed to grow find out what it cost."},{id:2,name:"The squeeze",from:20,years:10,blurb:"Prices climb faster than wages. Who can pass it on, and who eats it?"},{id:3,name:"The new thing",from:30,years:10,blurb:"Something arrives that makes half this list look old. Which half?"}];function re(e,s){const n=[];return F.forEach((a,o)=>{const t=G.filter(r=>r.sector===a.id);n.push(t[(e+s*7+o*3)%t.length])}),n}const se=3;function ie(e,s){const n=D((e>>>0^40503*(s+1))>>>0),a=re(e,s).slice();for(let t=a.length-1;t>0;t--){const r=Math.floor(n()*(t+1));[a[t],a[r]]=[a[r],a[t]]}const o=[];return a.forEach(t=>{o.length<se&&!o.some(r=>r.hurt===t.hurt)&&o.push(t)}),a.forEach(t=>{o.length<se&&!o.includes(t)&&o.push(t)}),o.map(t=>t.id)}function de(){return 1+Math.floor(Math.random()*2147483646)}const je=[{id:"rate",t:"The bank raising interest rates"},{id:"infl",t:"Its costs rising faster than it can charge"},{id:"slump",t:"A recession cutting what people buy"},{id:"newtech",t:"Rivals, or new tastes, taking its customers"},{id:"rule",t:"One ruling, accident or failure it cannot undo"}];function q(e){const s=e.dna,n=e.hurt,a=`Its sheet says it: “${e.risk}”`,o={rate:`${a} It carries ${s.debt.toFixed(1)}× its revenue in borrowings and a rate sensitivity of ${s.rateSens.toFixed(1)}: when money gets dearer, this one feels it first.`,infl:`${a} It can pass on only about ${Math.round(s.pricing*100)}% of a cost rise; the rest comes straight out of the margin.`,slump:`${a} Its earnings swing ${s.cyc.toFixed(1)}× as hard as the economy, so a mild slowdown is not mild here.`,newtech:`${a} Its customers can go elsewhere, and nothing in the accounts warns you before they do.`,rule:`${a} One decision or one bad event it cannot control can undo years of profit.`}[n];return{options:je.slice(),answer:n,why:o}}function Ye(e=de()){return{seed:e,act:null,year:0,phase:"pick",studied:[],assessed:{},sheets:[],sheet:0,cash:1e4,holdings:{},opened:{},log:[],score:{right:0,asked:0}}}const z=new Map;function M(e){return z.has(e)||z.set(e,Fe(e,oe)),z.get(e)}function ze(e){const s=M(e.seed);return Object.entries(e.holdings).reduce((n,[a,o])=>n+o*s.years[a][e.year].value,0)}function P(e){return e.cash+ze(e)}function tt(e,s,n=de()){e.seed=n,e.paidThis=!1,e.payNote=null,e.sheets=ie(n,s),e.sheet=0,e.opened={};const a=A.s&&ae(A.s);return a&&(a.rounds||(a.rounds={}),a.rounds.m40={seed:n,act:s,t:Date.now()}),e.act=s,e.year=T[s].from,e.phase="study",e.studied=[],e.assessed={},e.holdings={},e.cash=1e4,e.startWorth=1e4,e.log=[],e.score={right:0,asked:0},e}function le(e,s){e.studied.includes(s)||e.studied.push(s)}function st(e,s,n){const a=k[s],o=q(a),t=n===o.answer;return e.assessed[s]={pick:n,right:t,answer:o.answer},e.score.asked++,t&&e.score.right++,{right:t,answer:o.answer,why:o.why,label:o.options.find(r=>r.id===o.answer).t}}const W=e=>(e.sheets||[]).length>0&&e.sheets.every(s=>e.assessed[s]);function at(e){return W(e)?(e.phase="invest",e.opened={},!0):!1}function nt(e,s=1){const n=(e.sheets||[]).length;n&&(e.sheet=Math.max(0,Math.min(n-1,(e.sheet||0)+s)),le(e,e.sheets[e.sheet]))}function ot(e,s,n){const a=M(e.seed),o=Math.min(Math.round(n),e.cash);if(o<=0||!e.assessed[s]||!W(e))return 0;const t=a.years[s][e.year].value;return e.cash-=o,e.holdings[s]=(e.holdings[s]||0)+o/t,o}function rt(e,s){const n=M(e.seed),a=e.holdings[s]||0;if(a<=0)return 0;const o=Math.round(a*n.years[s][e.year].value);return e.holdings[s]=0,e.cash+=o,o}function it(e){const s=T[e.act];if(e.year>=s.from+s.years-1)return e.phase="review",null;const n=P(e);e.year++;const a=M(e.seed),o=P(e),t=a.calendar[e.year].filter(r=>r.scope.kind!=="company"||e.studied.includes(r.scope.company));return e.log.unshift({year:e.year,before:n,after:o,events:t}),e.log.length>12&&(e.log.length=12),{year:e.year,before:n,after:o,events:t}}const De={macro:"The whole economy",country:"The country",sector:"Its industry",company:"This company"},L=e=>e>=0?"var(--grow)":"var(--spend)",C=e=>e>=0?"▲":"▼";function dt(){const e=Ne();e.game||(e.game=Ye());const s=e.game;s.phase==="study"&&!(s.sheets&&s.sheets.length)&&(s.sheets=ie(s.seed,s.act),s.sheet=0);const n=s.phase==="pick"?qe():s.phase==="study"?Be(s):s.phase==="invest"?Ue(s):s.phase==="review"?Xe(s):Ke(s);return He(n,s.phase==="pick")}function He(e,s){return ke(),`<div class="gk m40hall${s?" front":""}" data-look="m40" data-gk="m40" style="--hero:url(${Me("m40")})">
    ${e}</div>`}const B=(e={})=>Se(Object.assign({exitAct:"n5Close",exitArg:"",exitLabel:"Leave the Market Game"},e));function _(e,s,n){const a=e.act===null?null:T[e.act],o=e.phase==="study"?(e.sheets||[]).length:a?a.years:1,t=e.phase==="study"?e.sheet||0:a?e.year-a.from:0;return`<div class="stack">
    ${B({title:a?c(a.name):"The Market Game",prog:a?[t,o,e.phase==="study"?`Sheet ${t+1} of ${o}`:`Year ${t+1} of ${o}`]:null,pill:f(P(e)),pillLabel:"worth"})}
    <h1 class="sr">The Market Game</h1>
    ${a?`<div class="card m40head">
      <div class="row"><div class="grow"><div class="eyebrow">Act ${e.act+1} of 4 · ${c(a.name)}</div>
        <h3 style="font-size:17px;margin:1px 0">${e.phase==="study"?`Sheet ${(e.sheet||0)+1} of ${(e.sheets||[]).length}`:`Year ${e.year-a.from+1} of ${a.years}`}</h3>
        <p class="small muted">${c(n||a.blurb)}</p></div></div>
    </div>`:""}
    ${s}</div>`}const Ge=[["Pick a decade","Four decades, four different worlds. Each one deals you three companies."],["Read three sheets","What it does, its report, its letter. On each, say what could hurt it most."],["Then the money","Only once all three are answered: put your money behind what you read."],["Ten years","A year a turn. Things happen, and every move has a reason you can find."],["The review","How well you read them comes first. The money comes second, because it is partly the decade."]];function qe(e){return`<div class="stack">
    ${B({title:""})}
    <section class="gk-start">
      <div class="gk-herobox" aria-hidden="true">${$e("m40")}</div>
      <h1 class="m40title gk-big">The Market Game</h1>
      <section class="card m40how" aria-labelledby="m40how-h">
        <div class="eyebrow" id="m40how-h">How to play</div>
        <ol>${Ge.map(([s,n],a)=>`<li><span class="k">${a+1}</span><span><b>${c(s)}.</b> ${c(n)}</span></li>`).join("")}</ol>
        <p class="small muted">Long only, and nothing here is real money or a real company: forty made-up firms, the town's own forty years. Nothing is advice.</p>
      </section>
      ${ne("bo","Forty companies, forty years, and none of them exist. Everything that happens to them happens for a reason you can find. Pick a decade.")}
      <div class="sbpaths m40acts">${T.map(s=>`<button class="opt m40act" data-act="mgAct" data-arg="${s.id}">
        <span class="k">${s.id+1}</span><span><span class="eyebrow">Act ${s.id+1} · years ${s.from+1}–${s.from+s.years}</span>
        <b style="display:block;font-size:18px;margin:2px 0">${c(s.name)}</b>
        <span class="small muted">${c(s.blurb)}</span></span></button>`).join("")}</div>
    </section>
  </div>`}function Be(e){const s=M(e.seed),n=e.sheets[e.sheet||0],a=k[n];le(e,n);const o=e.sheets.filter(r=>e.assessed[r]).length,t=`<ol class="m40steps" aria-label="Three sheets">${e.sheets.map((r,l)=>`<li class="${l===e.sheet?"on":""}${e.assessed[r]?" done":""}">
    <button data-act="mgSheet" data-arg="${l}" aria-label="Sheet ${l+1}${e.assessed[r]?", answered":""}">${e.assessed[r]?"✓":l+1}</button></li>`).join("")}</ol>`;return _(e,`${t}${_e(e,a,s)}
    <div class="row m40nav" style="gap:8px">
      ${e.sheet>0?`<button class="btn ghost grow" data-act="mgSheet" data-arg="${e.sheet-1}">← Sheet ${e.sheet}</button>`:""}
      ${e.sheet<e.sheets.length-1?`<button class="btn grow${e.assessed[n]?"":" ghost"}" data-act="mgSheet" data-arg="${e.sheet+1}">Sheet ${e.sheet+2} →</button>`:`<button class="btn grow" data-act="mgToInvest" ${W(e)?"":"disabled"}>${W(e)?`Now put money behind what you read ${H("Enter")}`:`Answer ${e.sheets.length-o} more first`}</button>`}
    </div>`,"Read it, then say what would hurt it. No money moves until all three are answered.")}function _e(e,s,n){const a=e.year,o=Pe(n,s.id,a),t=Re(n,s.id,a),r=F.find(i=>i.id===s.sector),l=q(s),d=e.assessed[s.id],h=Ie(n,s.id).slice(Math.max(0,a-8),a+1);return`
    <div class="card">
      <div class="row">${be("sec-"+s.sector,r.em,34)}
        <div class="grow"><h3 style="font-size:19px;margin:0">${c(s.name)}</h3>
          <span class="pill">${s.ticker}</span> <span class="small muted">${c(r.name)}</span></div></div>
      <p style="margin-top:10px">${c(s.what)}</p>
      <div class="sep" style="margin:11px 0"></div>
      <div class="small"><b>How it earns</b> — ${c(s.how)}</div>
      <div class="small" style="margin-top:5px"><b>Who pays</b> — ${c(s.who)}</div>
      <div class="small" style="margin-top:5px"><b>What could hurt it</b> — ${c(s.risk)}</div>
      <div class="small muted" style="margin-top:8px">Model: ${c(s.model)}</div>
      ${h.length>1?ge(h,300,44,"var(--action)"):""}
      <p class="small muted">${h.length>2?`Its price over the last ${h.length-1} years.`:h.length===2?"Its price over the last year.":"Its first year: no price history yet."}</p>
    </div>

    <div class="card">
      <div class="eyebrow">Annual report · year ${a+1}</div>
      <div style="margin-top:9px">
        ${o.lines.map(i=>`<div class="row" style="padding:5px 0;border-bottom:1px solid var(--line-soft)">
          <span class="grow small">${i.k}</span>
          <b style="font-variant-numeric:tabular-nums">${i.v}</b>
          <span class="small" style="min-width:62px;text-align:right;color:${i.up?"var(--grow)":"var(--spend)"}">${i.d}</span></div>`).join("")}
      </div>
      <div class="eyebrow" style="margin-top:13px">What those mean</div>
      ${o.ratios.map(i=>`<div style="margin-top:8px">
        <div class="row"><span class="grow small"><b>${c(i.k)}</b></span>
          <b style="font-variant-numeric:tabular-nums">${i.v}</b></div>
        <div class="small muted">${c(i.note)}</div></div>`).join("")}
    </div>

    <div class="card" style="background:var(--surface2)">
      <div class="eyebrow">Letter to shareholders</div>
      <p style="margin-top:8px;font-style:italic">${c(t.open)}</p>
      ${t.body.map(i=>`<p class="small" style="margin-top:7px">${c(i)}</p>`).join("")}
      <p class="small" style="margin-top:7px;font-style:italic">${c(t.close)}</p>
      ${d&&t.omissions.length?`<div style="margin-top:11px;background:var(--gold-tint);
        color:var(--treasure-deep);border-radius:var(--r-md);padding:10px 12px">
        <div class="eyebrow" style="color:var(--treasure-deep)">What it did not say</div>
        ${t.omissions.map(i=>`<div class="small" style="margin-top:4px">· ${c(i)}</div>`).join("")}
      </div>`:""}
    </div>

    <div class="card" style="border-color:var(--action)">
      <div class="eyebrow">Your assessment</div>
      <h3 style="font-size:17px;margin:3px 0 9px">What would hurt this company most?</h3>
      ${d?`<div style="background:${d.right?"var(--grow-tint)":"var(--spend-tint)"};
            color:${d.right?"var(--grow)":"var(--spend)"};padding:11px 13px;border-radius:var(--r-md);font-weight:700">
            ${d.right?"Yes — ":"Not quite. The biggest is "}${c(l.options.find(i=>i.id===l.answer).t.toLowerCase())}</div>
          <p class="small muted" style="margin-top:9px">${c(l.why)}</p>`:`<div class="stack" style="gap:8px">${l.options.map((i,u)=>`<button class="opt" data-act="mgAssess" data-arg="${s.id}:${i.id}"><span class="k">${u+1}</span><span>${c(i.t)}</span></button>`).join("")}</div>`}
    </div>`}function Ue(e){const s=M(e.seed);return _(e,`
    <div class="card">
      <div class="row"><div class="grow"><div class="eyebrow">Put your money somewhere</div>
        <p class="small muted">Only the three you read. Long only — you are buying a share of a
          business, not betting against one.</p></div>
        <div style="text-align:right"><div class="eyebrow">Cash</div>
          <div class="big" style="font-size:19px">${f(e.cash)}</div></div></div>
    </div>
    ${e.sheets.map(n=>{const a=k[n],o=s.years[n][e.year].value,t=e.holdings[n]||0,r=e.assessed[n];return`<div class="card">
        <div class="row"><div class="grow"><b style="font-size:15px">${c(a.name)}</b>
          <span class="pill" style="margin-left:5px">${a.ticker}</span>
          <p class="small muted">${c(a.model)}</p></div>
          <div style="text-align:right"><div class="small muted">held</div>
            <b>${t>0?f(t*o):"—"}</b></div></div>
        ${r&&!r.right?'<p class="small" style="margin-top:6px;color:var(--spend)">You misread what its main risk was.</p>':""}
        <div class="row" style="gap:7px;margin-top:9px;flex-wrap:wrap">
          <button class="btn sm" data-act="mgBuy" data-arg="${n}:1000" ${e.cash<1e3?"disabled":""}>Buy ${f(1e3)}</button>
          <button class="btn sm ghost" data-act="mgBuy" data-arg="${n}:2500" ${e.cash<2500?"disabled":""}>${f(2500)}</button>
          <span class="grow"></span>
          <button class="btn ghost sm" data-act="mgSell" data-arg="${n}" ${t<=0?"disabled":""}>Sell</button>
        </div></div>`}).join("")}
    <button class="btn wide" data-act="mgPlay" ${Object.values(e.holdings).every(n=>!n)?"disabled":""}>
      Start the decade ${H("Enter")}</button>`)}function Ke(e){const s=M(e.seed),n=T[e.act],a=e.log[0],o=s.years[e.studied[0]][e.year];return _(e,`
    ${a?`<div class="card" style="border-color:${a.after>=a.before?"var(--grow)":"var(--spend)"}">
      <div class="row"><div class="grow"><div class="eyebrow">Year ${a.year-n.from+1}</div>
        <h3 style="font-size:18px;margin:2px 0;color:${L(a.after-a.before)}">
          ${C(a.after-a.before)} ${f(Math.abs(a.after-a.before))}</h3></div></div>
      ${a.events.length?`<div class="stack" style="gap:8px;margin-top:10px">
        ${a.events.slice(0,4).map(t=>`<div style="background:var(--surface2);border:1px solid var(--line);
          border-radius:var(--r-md);padding:10px 12px">
          <div class="row"><span class="pill">${c(De[t.scope.kind]||t.scope.kind)}</span>
            <span class="pill" style="margin-left:5px">${c(Te[t.tag]||t.tag)}</span></div>
          <b style="font-size:14px;display:block;margin-top:5px">${c(t.head)}</b>
          <div class="small muted">${c(t.body)}</div></div>`).join("")}
      </div>`:'<p class="small muted" style="margin-top:8px">A quiet year. They happen.</p>'}
    </div>`:""}

    <div class="card">
      <div class="eyebrow">The world</div>
      <div class="row" style="gap:16px;margin-top:8px;flex-wrap:wrap">
        <span><div class="eyebrow">Bank rate</div><b style="font-size:16px">${o.rate.toFixed(2)}%</b></span>
        <span><div class="eyebrow">Prices</div><b style="font-size:16px">${o.inflation.toFixed(1)}%</b></span>
        <span><div class="eyebrow">The economy</div><b style="font-size:16px">${o.growth>=0?"+":""}${o.growth.toFixed(1)}%</b></span>
      </div>
    </div>

    <div class="card">
      <div class="eyebrow">What you hold</div>
      <div class="stack" style="gap:8px;margin-top:10px">
        ${e.studied.filter(t=>(e.holdings[t]||0)>0).map(t=>{const r=k[t],l=s.years[t][e.year].value,d=Object.assign({move:0,reasons:[]},Oe(s,t,e.year));return`<div style="background:var(--surface2);border:1px solid var(--line);border-radius:var(--r-md);padding:10px 12px">
            <div class="row"><b class="grow" style="font-size:14px">${c(r.name)}</b>
              <b style="color:${L(d.move)}">${C(d.move)} ${Math.abs(d.move*100).toFixed(1)}%</b>
              <b style="margin-left:9px;font-variant-numeric:tabular-nums">${f(e.holdings[t]*l)}</b></div>
            ${d.reasons.length?`<div class="small muted" style="margin-top:5px">Because ${c(d.reasons[0])}.</div>`:""}
            <button class="btn ghost sm" style="margin-top:8px" data-act="mgSell" data-arg="${t}">Sell it</button>
          </div>`}).join("")}
        ${e.cash>0?`<div class="row"><span class="grow small muted">Cash, doing nothing</span><b>${f(e.cash)}</b></div>`:""}
      </div>
    </div>
    <button class="btn wide" data-act="mgNext">Next year ${H("Enter")}</button>`)}function Xe(e){const s=T[e.act],n=P(e),a=e.startWorth||1e4,o=n/a-1,t=M(e.seed),l=re(e.seed,e.act).map(i=>({co:i,m:t.years[i.id][e.year].value/t.years[i.id][s.from].value-1})).sort((i,u)=>u.m-i.m),d=(e.sheets||[]).map(i=>{const u=k[i],p=e.assessed[i],x=q(u),m=p&&x.options.find(b=>b.id===p.pick);return`<li class="${p&&p.right?"met":""}"><span class="gtick" aria-hidden="true">${p&&p.right?"✓":"·"}</span>
      <span><b>${c(u.name)}</b> — you said “${c(m?m.t.toLowerCase():"nothing")}”.${p&&p.right?"":` Its sheet says: “${c(u.risk)}”`}</span></li>`}).join(""),h=e.payNote;return`<div class="stack">
    ${B({title:c(s.name)})}
    ${xe({look:"m40",cls:"m40read",head:"How well you read them",big:String(e.score.right),of:`of ${e.score.asked}<br>read right`,sub:"This is the number that matters. Whether you could see what would hurt a business is yours.",pay:h&&h.paid?te("+"+f(h.paid)):te(h&&h.capped?"Practice decade":"Nothing paid",!0),paid:h?`<p class="small m40pay endpay">${h.capped?c(h.line):h.paid?`Earned ${f(h.paid)} for how well you read them, straight into your wallet.`:"Nothing read right this decade, so nothing earned. The next decade is a fresh start."}</p>`:"",body:`<div class="goals gk-panel"><div class="eyebrow">Your three sheets</div><ul>${d}</ul></div>
      <div class="card m40money">
        <div class="eyebrow">The money · second, and partly the decade you were handed</div>
        <div class="row" style="margin-top:6px;gap:10px"><span class="grow" style="font-size:22px;font-weight:800">${f(n)}</span>
          <b style="color:${L(o)}">${C(o)} ${Math.abs(o*100).toFixed(0)}% from ${f(a)}</b></div>
        <div class="eyebrow" style="margin-top:12px">What the decade did</div>
        <div class="stack" style="gap:7px;margin-top:9px">
          ${l.map(i=>`<div class="row"><span class="grow small">${c(i.co.name)}</span>
            <b style="color:${L(i.m)};font-variant-numeric:tabular-nums">${C(i.m)} ${Math.abs(i.m*100).toFixed(0)}%</b>
            <span class="pill" style="margin-left:7px">${(e.holdings[i.co.id]||0)>0?"held":"—"}</span></div>`).join("")}
        </div>
        <p class="small muted" style="margin-top:8px">Forty made-up companies and the town's own forty years. Nothing here is advice.</p>
      </div>`,say:ne("bea",e.score.right>=2?"You read them well. Now play the next decade, where the rate goes the other way, and find out how much of the money was you and how much was the decade.":"The money will come and go with the decade. The reading is the part you can get better at: go back to a sheet and find the line that says what could hurt it."),practised:'<p class="practised"><b>You practised:</b> reading a business before you buy it — what could hurt it, said from its own sheet</p>',againAct:"mgPick",againLabel:"Another decade",doneAct:"n5Close",done:"Done"})}
  </div>`}typeof document<"u"&&document.addEventListener&&document.addEventListener("keydown",e=>{if(e.defaultPrevented||A.overlay||A.game||!document.querySelector(".m40hall")||e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName||"")||e.target&&e.target.closest&&e.target.closest("button")&&e.key==="Enter")return;const s=document.querySelector(".m40hall"),n=o=>{const t=s.querySelector(o);return t&&!t.disabled?(e.preventDefault(),t.click(),!0):!1};if(e.key==="Enter"){n('[data-act="mgNext"],[data-act="mgPlay"],[data-act="mgToInvest"],[data-act="mgSheet"].btn:not(.ghost)');return}const a=parseInt(e.key,10);if(a>=1&&a<=4){const o=s.querySelectorAll('[data-act="mgAct"],[data-act="mgAssess"]');o[a-1]&&(e.preventDefault(),o[a-1].click());return}if(e.key==="ArrowRight"){n('.m40nav [data-act="mgSheet"]:last-child');return}e.key==="ArrowLeft"&&n('.m40nav [data-act="mgSheet"]:first-child')});export{T as ACTS,je as ASSESS,Ge as HOWTO,De as SCOPE_WORD,se as SHEETS,it as advance,st as assess,q as assessOptions,ot as buy,re as castFor,de as freshSeed,P as netWorth,Ye as newGame,nt as nextSheet,ze as portfolioValue,W as readAll,rt as sell,ie as sheetsFor,M as simFor,tt as startAct,le as study,at as toInvest,dt as viewMarketGame};
