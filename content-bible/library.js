/* The library: every product, person, pain, angle, offer and tool from the original bible.
   The words live in library.json, which is private to the artifact and not in this repo. */
{
const {$,esc,LS,toast,copy,arr,cap,lc,opts,go,D,val,setW,saveW,ask,today,M,RULES,setFmt,mode}=window.CB;
const byId=(L,id)=>L.find(x=>x.id===id),rnd=L=>L[Math.floor(Math.random()*L.length)],shuf=L=>[...L].sort(()=>Math.random()-.5);
const LIVE=/\d+% off|\bsale\b|discount|free gift|christmas|\bdeal\b|\boffer\b|sells? out|selling (out|fast)|in stock|going fast|move fast|moving fast|cheapest|days? left/i;
const live=t=>LIVE.test(t)?`<p class="warnl">Only if this is live today. Check the site first.</p>`:"";
const line=(t,lab,x)=>`<div class="hook">${lab?`<span class="lab">${esc(lab)}</span>`:""}“${esc(t)}”${live(t)}<div class="acts2"><button class="mini" data-copy="${esc(t)}">Copy</button>${x||""}</div></div>`;
const chips=(L,on,attr)=>L.map(x=>`<button class="chip${x[0]===on?" on":""}" data-${attr}="${esc(x[0])}" aria-pressed="${x[0]===on}">${esc(x[1])}</button>`).join("");
const wishOf=p=>String(p.wish||"").replace(/^you want\s+/i,"").replace(/\.$/,"");
const giftOf=p=>String(p.gift||"").replace(/\bthis is (his|her|their|your) christmas present/i,"this is $1 next present");
let L=null;

/* all seven hooks for one person and one product */
function seven(p,pr,o){const k=pr.lines,f=(o?.fo||k.fo).slice(0,3),n=pr.noun,ps=arr(p.pains),nots=f.map((x,i)=>(i===2?"And definitely not because ":"Not because ")+x+".").join(" "),st=ps.slice(0,2).join(", ")+(ps[2]?" and "+ps[2]:"");
 return[["avatar","The avatar call-out",`If you're ${p.who} trying to ${p.dream} without ${p.without}, you need ${n}.`],["stack","The pain point stack",`If you're ${p.who} and ${st}, you need ${n}.`],["stay","Stay the hell away",`If you're ${p.who}, stay the hell away from ${n}. ${nots} But because ${o?.tw||k.twist[0]}.`],["return","I'm returning this",`I'm returning ${n}. ${nots} But because I paid full price and now they've put it on sale.`],["anti","The anti hook",p.anti],["love","Someone who loves them",giftOf(p)],["wish","The secret wish",`If you want ${wishOf(p)}, you need ${n}.`]]}

/* fill the script writer from the library, then every gate still runs there */
function brief(pr){const s=D.briefs.find(b=>b.product===pr.name);if(s)return{...s,true:s.true||""};const same=val("product")===pr.name;
 return{product:pr.name,noun:pr.noun,platform:"Trybe / Meta",secs:"30",allow:"top",offer:"",guar:pr.lines.gar,feats:[...pr.lines.fo,...pr.lines.fp].map(cap).join("\n"),objs:pr.faqs.map(f=>f.q+" "+f.a).join("\n"),claims:pr.rules+"\nExact facts: "+pr.specs.map(x=>x.join(": ")).join("; ")+".",dead:"",...(same?{}:{true:""})}}
function send(x){const pr=x.pr,p=x.p,k=pr.lines,b=brief(pr),keep=["product","noun","platform","secs","allow","offer","guar","feats","objs","claims","dead","true"],o={};keep.forEach(f=>{if(b[f]!=null)o[f]=b[f]});
 Object.assign(o,{angle:x.angle||"",concept:x.concept||"",anchor:rnd(k.anchor),curious:rnd(k.curio.filter(t=>!LIVE.test(t)).concat(k.curio.every(t=>LIVE.test(t))?[""]:[])),honest:k.real,twist:rnd(k.twist)});
 if(p)Object.assign(o,{person:p.who,qg:"",qa:"",qr:"",ql:"",qs:"",pains:[x.pain,...arr(p.pains).filter(t=>t!==x.pain)].filter(Boolean).join("\n"),dream:p.dream,without:p.without,wish:wishOf(p),anti:p.anti,love:giftOf(p)});
 if(x.stage){o.funnel=x.stage;if(x.stage!=="Top")o.allow="any"}
 setW(o);if(x.fmt)setFmt(x.fmt);saveW();go("writer");toast(p?"Product, person and pain loaded":"Product loaded")}

/* ---------- products ---------- */
let pid=LS.get("cb_pid","onyx"),vibe="value";
function drawProducts(){const mine=D.briefs.filter(b=>!L.products.some(p=>p.name===b.product)),all=[...L.products.map(p=>[p.id,p.short]),...mine.map(b=>["b:"+b.id,b.product])];if(!all.some(a=>a[0]===pid))pid="onyx";
 $("prChips").innerHTML=chips(all,pid,"pr");
 if(pid.startsWith("b:")){const b=mine.find(x=>"b:"+x.id===pid),li=t=>String(t||"").split("\n").filter(Boolean);
  $("prOut").innerHTML=`<div class="panel"><h2>${esc(b.product)}</h2><p class="small">From your saved brief.</p><h3>What it does, so what</h3><ul class="ul">${li(b.feats).map(x=>`<li>${esc(x)}</li>`).join("")||"<li>Nothing saved yet.</li>"}</ul><h3>Buyer questions</h3><ul class="ul">${li(b.objs).map(x=>`<li>${esc(x)}</li>`).join("")||"<li>None yet. Add them in the script writer: they tip watchers into buyers.</li>"}</ul><h3>Claims rules</h3><p>${esc(b.claims||"None saved.")}</p><h3>Hooks already running</h3><p>${esc(b.dead||"None saved.")}</p><div class="row"><button class="btn" data-lb="${esc(b.id)}">Load into the script writer</button></div></div>`;return}
 const p=byId(L.products,pid);
 $("prOut").innerHTML=`<div class="panel"><h2>${esc(p.name)}</h2><p>${esc(p.desc)}</p><div class="row"><button class="btn" data-pw>Load into the script writer</button><button class="btn ghost" data-pp>See its people</button></div></div>
 <div class="panel"><h2>Specs</h2><p class="small">Check these on camera so you never misquote a number.</p><dl class="spec">${p.specs.map(s=>`<div><dt>${esc(s[0])}</dt><dd>${esc(s[1])}</dd></div>`).join("")}</dl></div>
 <div class="panel"><h2>How to say it safely</h2><p>${esc(p.rules)}</p></div>
 <h2>Benefits</h2>${p.benefits.map((b,i)=>`<details class="acc"${i?"":" open"}><summary>${esc(b.cat)}</summary><div><ul class="ul">${b.items.map(t=>`<li>${esc(t)}${live(t)}</li>`).join("")}</ul></div></details>`).join("")}
 <h2 style="margin-top:22px">Buyer questions</h2><p class="small">Answer two or three in the video. It tips watchers into buyers.</p>${p.faqs.map(f=>`<details class="acc"><summary>${esc(f.q)}</summary><div><p>${esc(f.a)}</p><button class="mini" data-copy="${esc(f.a)}">Copy</button></div></details>`).join("")}
 <h2 style="margin-top:22px">Lines ready to say</h2>${[["Feature, so outcome",[...p.lines.fo,...p.lines.fp]],["The twist",p.lines.twist],["Anchor the price",p.lines.anchor],["Curiosity",p.lines.curio],["The honest line",[p.lines.real]],["The guarantee",[p.lines.gar]]].map(g=>`<details class="acc"><summary>${g[0]}</summary><div>${g[1].map(t=>line(cap(t))).join("")}</div></details>`).join("")}<p class="small">“I” lines only if they're true for you.</p>
 <div class="panel" style="margin-top:22px"><h2>CTA generator</h2><p class="small">What's the feel of this video? Top of funnel briefs: use a soft close from the Funnel chapter.</p><div class="chips" id="ctVibe"></div><div><label class="f" for="ct_txt">In a few words, what's it about? (optional)</label><input class="t" id="ct_txt" value="${esc(LS.get("cb_cttxt",""))}" placeholder="your partner sleeping through every alarm"></div><div id="ctOut" style="margin-top:12px"></div></div>
 <details class="acc"><summary>All ${p.ctas.length} CTAs for this product</summary><div>${p.ctas.map(t=>line(t)).join("")}</div></details>`;
 drawCta()}
const VIBES=[["value","Saves money"],["urgent","Urgent"],["calm","Calm"],["proof","Proof / demo"]];
function drawCta(){const p=byId(L.products,pid);if(!p||!$("ctVibe"))return;$("ctVibe").innerHTML=chips(VIBES,vibe,"vb");const t=$("ct_txt").value.trim().replace(/[.!?]+$/,"");LS.set("cb_cttxt",t);
 const s=p.vibes[vibe].replace("{co}",t?`If ${lc(t)} sounds like you, this is for you`:"If this sounds like you").replace("{cr}",t?`If ${lc(t)} sounds like you, this is worth it`:"If that's you");
 $("ctOut").innerHTML=line(s,"Your close")+line(p.lines.gar,"The guarantee")}
$("view-products").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.pr){pid=d.pr;LS.set("cb_pid",pid);drawProducts()}if(d.vb){vibe=d.vb;drawCta()}if(d.pw!=null)send({pr:byId(L.products,pid)});if(d.pp!=null){F.p=pid;drawPains();go("pains")}if(d.lb){$("w_saved").value=d.lb;$("w_saved").dispatchEvent(new Event("change",{bubbles:true}));go("writer")}});
$("view-products").addEventListener("input",e=>{if(e.target.id==="ct_txt")drawCta()});

/* ---------- people + pains ---------- */
const F={p:"all",n:12};let one=null;
const pf=()=>[["all","All"],...L.products.map(p=>[p.id,p.short])];
const usePl=(p,i)=>`<button class="mini" data-w="${p.id}"${i==null?"":` data-i="${i}"`}>Write this</button>`;
function drawOne(){const P=L.people.filter(x=>F.p==="all"||x.p===F.p),p=rnd(P),i=Math.floor(Math.random()*p.pains.length);one=[p,i];const pr=byId(L.products,p.p);
 $("pnOne").innerHTML=`<div class="big"><small>${esc(pr.short)} · ${esc(p.tag)}</small><b>${esc(cap(p.pains[i]))}.</b></div>${line(`If you're ${p.who} and ${p.pains[i]}, you need ${pr.noun}.`,"As a hook")}<p><b>Dream outcome:</b> to ${esc(p.dream)} without ${esc(p.without)}.</p><p class="small"><b>Why it matters:</b> ${esc(p.wish)}</p><div class="row"><button class="btn" data-w="${p.id}" data-i="${i}">Write a script for this person</button><button class="btn ghost" id="pnShuf">Give me another</button></div>`}
function person(p){const pr=byId(L.products,p.p);return `<details class="acc" data-per="${p.id}"><summary><span><em class="tg">${esc(pr.short)} · ${esc(p.tag)}</em>If you're ${esc(p.who)}</span></summary><div></div></details>`}
const personBody=p=>{const pr=byId(L.products,p.p);return `<span class="lab">2 · Their pain (film it, don't describe it)</span>${p.pains.map((t,i)=>`<div class="pl"><span>${esc(cap(t))}</span>${usePl(p,i)}</div>`).join("")}<span class="lab" style="margin-top:12px">3 · Their dream outcome</span><p>To ${esc(p.dream)} without ${esc(p.without)}.</p><p class="wish">Secretly: ${esc(p.wish)}</p><h3>All seven hooks for this person</h3>${seven(p,pr).map(h=>line(h[2],h[1],`<button class="mini" data-w="${p.id}" data-f="${h[0]}">Write with this hook</button>`)).join("")}`};
function drawPains(){const q=$("pnQ").value.trim().toLowerCase();$("pnChips").innerHTML=chips(pf(),F.p,"pp");
 const X=L.people.filter(x=>(F.p==="all"||x.p===F.p)&&(!q||[x.who,x.tag,x.dream,x.without,x.wish,...x.pains].join(" ").toLowerCase().includes(q)));
 $("pnN").textContent=`${X.length} people, ${X.reduce((n,x)=>n+x.pains.length,0)} pain points`;
 $("pnList").innerHTML=X.slice(0,F.n).map(person).join("")+(X.length>F.n?`<button class="btn ghost" data-more>Show more</button>`:X.length?"":`<div class="empty">Nobody matches that. Try one word.</div>`)}
$("view-pains").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(d.pp){F.p=d.pp;F.n=12;drawPains();drawOne()}if(b.id==="pnShuf")drawOne();if(d.more!=null){F.n+=20;drawPains()}});
$("pnQ").oninput=()=>{F.n=12;drawPains()};
document.addEventListener("toggle",e=>{const d=e.target;if(!d.open||!d.dataset)return;const box=d.querySelector(":scope>div");if(!box||box.firstChild)return;if(d.dataset.per)box.innerHTML=personBody(byId(L.people,d.dataset.per));if(d.dataset.ang!=null)box.innerHTML=angleBody(L.angles[+d.dataset.ang])},true);
document.addEventListener("click",e=>{const b=e.target.closest("[data-w]");if(!b||!L)return;const d=b.dataset,p=byId(L.people,d.w),a=d.a!=null?L.angles[+d.a]:null;send({pr:byId(L.products,p.p),p,pain:d.i!=null?p.pains[+d.i]:p.pains[0],fmt:d.f,angle:a?.title,concept:a&&d.c!=null?a.concepts[+d.c]:""})});

/* ---------- angles ---------- */
const A={p:"all",k:"all",n:20};
const KIND=[["all","Everything"],["person","Starts from a person"],["curio","Curiosity and proof"],["fresh","New angles"],["top","Spending now"]];
const angRow=a=>`<details class="acc" data-ang="${L.angles.indexOf(a)}"><summary><span><em class="tg">${esc(byId(L.products,a.p).short)} · ${esc(a.tag)}${a.fresh?" · NEW":""}${a.top?" · SPENDING NOW":""}</em>${esc(a.title)}</span></summary><div></div></details>`;
function angleBody(a){const i=L.angles.indexOf(a),P=arr(a.who).map(id=>byId(L.people,id)).filter(Boolean),p=P[0],pr=byId(L.products,a.p);
 return `<p>${esc(a.desc)}</p>${a.deep?`<p class="wish">What's really going on: ${esc(a.deep)}</p>`:""}${a.top?`<p class="warnl">This one already has a winner spending. Don't copy it: take a new concept or a new person.</p>`:""}<h3>Who it's for</h3>${P.map(x=>`<div class="pl"><span>If you're ${esc(x.who)}</span><button class="mini" data-w="${x.id}" data-a="${i}">Write for them</button></div>`).join("")}
 ${p?`<h3>Open it by talking straight to them</h3>${seven(p,pr).filter(h=>(/gift/i.test(a.tag)?["love","avatar","anti"]:a.kind==="curio"?["avatar","wish","anti"]:["avatar","stack","wish"]).includes(h[0])).map(h=>line(h[2],h[1])).join("")}`:""}
 <h3>${a.concepts.length} concepts to film</h3><p class="small">Film every concept here before you move to a new angle.</p>${a.concepts.map((c,j)=>`<div class="pl"><span>${esc(c)}</span>${p?`<button class="mini" data-w="${p.id}" data-a="${i}" data-c="${j}">Write this</button>`:""}</div>`).join("")}
 <h3>Hook ideas</h3><p class="small">Use the shape. Say “I” only where it really happened to you.</p>${a.hooks.map(h=>line(h)).join("")}<h3>How to shoot it</h3><ul class="ul">${arr(a.fmt).map(f=>`<li>${esc(f)}</li>`).join("")}</ul>${a.guard?`<p class="warnl">${esc(a.guard)}</p>`:""}`}
function drawAngles(){const q=$("agQ").value.trim().toLowerCase();$("agP").innerHTML=chips(pf(),A.p,"ap");$("agK").innerHTML=chips(KIND,A.k,"ak");
 const X=L.angles.filter(a=>(A.p==="all"||a.p===A.p)&&(A.k==="all"||(A.k==="fresh"?a.fresh:A.k==="top"?a.top:a.kind===A.k))&&(!q||[a.title,a.tag,a.desc,a.deep,...a.concepts,...a.hooks].join(" ").toLowerCase().includes(q)));
 $("agN").textContent=`${X.length} angle${X.length===1?"":"s"}, ${X.reduce((n,a)=>n+a.concepts.length,0)} concepts`;
 $("agList").innerHTML=X.slice(0,A.n).map(angRow).join("")+(X.length>A.n?`<button class="btn ghost" data-more>Show more</button>`:X.length?"":`<div class="empty">Nothing matches that. Try one word.</div>`)}
$("view-angles").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(d.ap){A.p=d.ap;A.n=20;drawAngles()}if(d.ak){A.k=d.ak;A.n=20;drawAngles()}if(d.more!=null){A.n+=30;drawAngles()}});
$("agQ").oninput=()=>{A.n=20;drawAngles()};

/* ---------- who you are on camera (shared by Build a video and the brief generator) ---------- */
let me=LS.get("cb_me",null);
const meHTML=()=>`<label class="f">You are</label><div class="chips">${chips(L.genders.map(x=>[x.id,x.label]),me.gender,"mg")}</div><label class="f">Age</label><div class="chips">${chips(L.ages.map(x=>[x.id,x.label]),me.age,"ma")}</div><label class="f">Your real life (pick all that are true)</label><div class="chips">${L.niches.map(x=>`<button class="chip${me.niches.includes(x.id)?" on":""}" data-mn="${x.id}" aria-pressed="${me.niches.includes(x.id)}">${esc(x.label)}</button>`).join("")}</div>`;
function meClick(d){if(d.mg)me.gender=d.mg;else if(d.ma)me.age=me.age===d.ma?"":d.ma;else if(d.mn)me.niches=me.niches.includes(d.mn)?me.niches.filter(x=>x!==d.mn):[...me.niches,d.mn];else return false;LS.set("cb_me",me);return true}
function score(a,p){if(a.p!==p)return -1;const n=me.niches;if(a.adhdOnly&&!n.includes("adhd"))return -1;if(p==="onyx"&&me.gender==="female"&&!a.femOK)return -1;let s=1;if(a.g&&me.gender)s+=a.g.includes(me.gender)?3:-2;if(a.a&&me.age)s+=a.a.includes(me.age)?3:-1;arr(a.n).forEach(x=>{if(n.includes(x))s+=4});if((a.id==="adhd"||a.id==="hearing")&&n.includes(a.id))s+=6;if(a.fresh)s+=1.5;return s}
const ranked=(p,who)=>L.angles.map((a,i)=>({a,i,s:score(a,p)+(who&&arr(a.who).includes(who)?8:0)})).filter(x=>x.s>0).sort((x,y)=>y.s-x.s||x.i-y.i);

/* ---------- build a video: eight choices ---------- */
let B=LS.get("cb_build",{step:0}),allA=false;
const STEP=["product","who","you","stage","angle","concept","format","hook","plan"];
const why=t=>`<p class="whyl">${t}</p>`,op=(k,v,on,a,b,c)=>`<button class="opt${on?" on":""}" data-bk="${k}" data-bv="${esc(v)}" aria-pressed="${on}">${c?`<em class="tg">${esc(c)}</em>`:""}<b>${esc(a)}</b>${b?`<small>${esc(b)}</small>`:""}</button>`;
const ST=[["Top","They've never heard of it","Tell a story or teach. Hold the product back 10 to 15 seconds. This is the open lane, and what your Trybe briefs ask for."],["Middle","They're thinking about it","Proof, comparisons, buyer questions answered."],["Bottom","They're nearly buying","The offer, the guarantee, honest urgency."]];
function bHooks(){const p=byId(L.people,B.who),a=L.angles[B.angle],pr=byId(L.products,B.product);return[...seven(p,pr).map(h=>[h[1],h[2],h[0]]),...arr(a?.hooks).map(h=>["From this angle",h,""])]}
function drawBuild(){const st=STEP[B.step]||"product",i=STEP.indexOf(st),pr=byId(L.products,B.product),a=L.angles[B.angle],p=byId(L.people,B.who);let h="",ok=false;
 if(st==="product"){h=`<h2>What are you filming?</h2>${why("Every video is one product, one angle, one concept. Everything after this is matched to it.")}`+L.products.map(x=>op("product",x.id,B.product===x.id,x.name,x.desc)).join("");ok=!!pr}
 if(st==="who"){h=`<h2>Who are you talking to?</h2>${why("Pick one specific person. The whole video is for them and nobody else.")}`+L.people.filter(x=>x.p===B.product).map(x=>op("who",x.id,B.who===x.id,cap(x.who),"Wants to "+x.dream+" without "+x.without,x.tag)).join("");ok=!!p&&p.p===B.product}
 if(st==="you"){h=`<h2>Who's on camera?</h2>${why("Pick what is actually true. The camera can tell when it isn't your real life, and so can the viewer.")}`+meHTML();ok=!!me.gender}
 if(st==="stage"){h=`<h2>Where is this viewer?</h2>${why("Most of an account is already middle and bottom. Top of funnel gets seen by the most people, and it's where the biggest winners come from.")}`+ST.map(s=>op("stage",s[0],B.stage===s[0],s[0]+": "+lc(s[1]),s[2])).join("");ok=!!B.stage}
 if(st==="angle"){const R=ranked(B.product,B.who),X=allA?R:R.slice(0,6);h=`<h2>Pick your angle</h2>${why("Best match for you and this person first. NEW means it has no winner yet, so it's wide open.")}`+X.map(x=>op("angle",x.i,B.angle===x.i,x.a.title,x.a.desc,x.a.tag+(x.a.fresh?" · NEW":""))).join("")+(R.length>6?`<button class="btn ghost" data-all>${allA?"Show my top 6":"Show all "+R.length}</button>`:"");ok=!!a&&a.p===B.product}
 if(st==="concept"){h=`<h2>Pick one concept</h2>${why("One angle, many concepts. Film every concept here before you move on.")}`+a.concepts.map(c=>op("concept",c,B.concept===c,c)).join("");ok=a.concepts.includes(B.concept)}
 if(st==="format"){const V=[...arr(a.fmt).map(f=>{const n=f.split(":")[0];return[n,f.slice(n.length+1).trim(),"Suggested for this angle"]}),...window.CB.VFORMATS.map(f=>[f[0],f[1],""])].filter((x,i,l)=>l.findIndex(y=>y[0]===x[0])===i);h=`<h2>How will you shoot it?</h2>${why("Changing format is the fastest way to be different. Not your fifth talking video this week.")}`+V.map(f=>op("format",f[0],B.format===f[0],f[0],f[1],f[2])).join("");ok=!!B.format}
 if(st==="hook"){const H=bHooks();h=`<h2>Pick your hook</h2>${why("Win the hook and the hold: stop them, then make seconds 3 to 15 match what you promised. Say it your way.")}`+H.map(x=>op("hook",x[1],B.hook===x[1],x[1],"",x[0])).join("");ok=H.some(x=>x[1]===B.hook)}
 if(st==="plan"){const k=pr.lines,T=B.stage,close=T==="Bottom"?[k.gar,pr.ctas[0]]:T==="Middle"?[k.gar,rnd(k.anchor)]:[k.curio.find(c=>!LIVE.test(c))||k.anchor[0]];
  const rows=[["0-3s","Hook",B.hook,"Close up, already mid-sentence. Show the pain or the product in use, not you smiling with a box."],["3-9s","The pain",cap(p.pains[0])+". "+cap(p.pains[1]||"")+".","This exact moment happening, in a real room. Don't just talk about it."],["9-13s","Below the surface",p.wish,"Slow down here. Look at the lens."],["13-25s",T==="Top"?"The product, finally":"The value",cap(k.fo[0])+". "+cap(k.fp[0])+".",k.proof],["25-28s","The dream outcome",`Now you get to ${p.dream}, without ${p.without}.`,"Show the same moment, fixed."],["Last 5s","The close",close.join(" "),T==="Top"?"No hard sell. Leave a question open.":"Say it like you mean it."]];
  h=`<h2>Your plan</h2><div class="tags"><span>${esc(pr.short)}</span><span>${esc(p.tag)}</span><span>${esc(B.stage)} of funnel</span><span>${esc(B.format)}</span></div><p><b>Angle:</b> ${esc(a.title)}<br><b>Concept:</b> ${esc(B.concept)}</p>${rows.map(r=>`<div class="part"><span class="lab">${r[0]}</span><b>${r[1]}</b><p>${esc(r[2])}</p><p class="small">Film: ${esc(r[3])}</p>${live(r[2])}</div>`).join("")}<p class="warnl">This is a plan, not a finished script. It hasn't been through the checklist or the panel yet.</p><div class="row"><button class="btn" data-bw>Write it and run every gate</button><button class="btn ghost" data-copy="${esc(`ANGLE: ${a.title}\nCONCEPT: ${B.concept}\nTALKING TO: ${p.who}\n\n`+rows.map(r=>`${r[0]} ${r[1].toUpperCase()}\nSAY: ${r[2]}\nFILM: ${r[3]}`).join("\n\n"))}">Copy plan</button><button class="btn ghost" data-bn>New video</button></div>`}
 $("bld").innerHTML=`<div class="pbar"><i style="width:${Math.round(i/8*100)}%"></i></div><p class="small">${st==="plan"?"Your plan":"Step "+(i+1)+" of 8"}</p>${h}<div class="row">${i?`<button class="btn ghost" data-bs="-1">Back</button>`:""}${st==="plan"?"":`<button class="btn" data-bs="1"${ok?"":" disabled"}>Next</button>`}</div>`;LS.set("cb_build",B)}
$("bld").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset,top=()=>{drawBuild();scrollTo(0,0)};
 if(meClick(d))return drawBuild();if(d.all!=null){allA=!allA;return drawBuild()}
 if(d.bk){const v=d.bk==="angle"?+d.bv:d.bv;if(d.bk==="product"&&B.product!==v)B={product:v,step:0};B[d.bk]=v;if(d.bk==="angle")delete B.concept;const y=scrollY;drawBuild();scrollTo(0,y)}
 if(d.bs){B.step=Math.max(0,Math.min(8,B.step+ +d.bs));allA=false;top()}if(d.bn!=null){B={step:0};top()}
 if(d.bw!=null){const p=byId(L.people,B.who),H=bHooks().find(x=>x[1]===B.hook);send({pr:byId(L.products,B.product),p,pain:p.pains[0],angle:L.angles[B.angle].title,concept:B.concept+" ("+B.format+")",stage:B.stage,fmt:H&&H[2]||"avatar"})}});

/* ---------- brief generator ---------- */
let gp=LS.get("cb_gp","onyx"),G=null;
function drawGen(){$("gnP").innerHTML=chips(L.products.map(p=>[p.id,p.short]),gp,"gp");$("gnMe").innerHTML=meHTML();$("gnOut").innerHTML=G?genHTML():""}
function gen(any){const R=ranked(gp),x=any?rnd(R):rnd(R.slice(0,8)),a=x.a,p=byId(L.people,rnd(a.who)),pr=byId(L.products,gp);if(!p)return;const j=Math.floor(Math.random()*a.concepts.length);G={a:x.i,p:p.id,c:j,i:Math.floor(Math.random()*p.pains.length),f:rnd(arr(a.fmt)),pr:gp};drawGen();$("gnOut").scrollIntoView({block:"start"})}
function genHTML(){const a=L.angles[G.a],p=byId(L.people,G.p),pr=byId(L.products,G.pr),H=seven(p,pr);return `<div class="out"><div class="outh"><small>${esc(pr.short)} · ${esc(a.tag)}</small><b>${esc(a.title)}</b></div><div class="outb"><span class="lab">1 · The specific person</span><p>If you're ${esc(p.who)}</p><span class="lab">2 · Their pain</span><p>${esc(cap(p.pains[G.i]))}.</p><span class="lab">3 · Their dream outcome</span><p>To ${esc(p.dream)} without ${esc(p.without)}.</p><span class="lab">Film this</span><p>${esc(a.concepts[G.c])}</p><span class="lab">How to shoot it</span><p>${esc(G.f||"Talking to camera")}</p></div></div>${[H[0],H[1],H[6]].map(h=>line(h[2],h[1])).join("")}${a.guard?`<p class="warnl">${esc(a.guard)}</p>`:""}<div class="row"><button class="btn" data-w="${p.id}" data-a="${G.a}" data-c="${G.c}" data-i="${G.i}">Write it and run every gate</button><button class="btn ghost" data-gn>Another one</button></div>`}
$("view-brief").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(d.gp){gp=d.gp;G=null;LS.set("cb_gp",gp);drawGen()}else if(meClick(d)){const y=scrollY;drawGen();scrollTo(0,y)}else if(b.id==="gnGo"||d.gn!=null)gen();else if(b.id==="gnAny")gen(true)});

/* ---------- trending, offers, getting paid, school ---------- */
let tp="all";
function drawTrend(){const T=L.trend;$("trNote").textContent=`From the original, updated ${T.updated}. Trends move fast: check the original video still feels fresh before you film.`;$("trP").innerHTML=chips(pf(),tp,"tp");
 $("trList").innerHTML=T.items.filter(x=>tp==="all"||x.p===tp).map(x=>`<div class="panel"><span class="lab">${esc(byId(L.products,x.p).short)} · ${esc(x.heat)}</span><h2 style="margin-top:4px">${esc(x.t)}</h2><p>${esc(x.x)}</p><p class="small">${esc(x.who)}</p><div class="hook"><span class="lab">Make it yours</span>${esc(x.make)}${live(x.make)}</div><div class="acts2"><button class="mini" data-copy="${esc(x.make)}">Copy the idea</button>${arr(x.u).filter(u=>/^https:/.test(u)).map(u=>`<a class="mini" href="${esc(u)}" target="_blank" rel="noopener">See the original</a>`).join("")}</div></div>`).join("")||`<div class="empty">Nothing for this product this time.</div>`}
$("trP").addEventListener("click",e=>{const v=e.target.dataset.tp;if(v){tp=v;drawTrend()}});
function drawSeason(){const S=L.season,t=today(),over=t>S.to;$("snBanner").innerHTML=`<small>${over?"Ended December 25":"Live offer"}</small><b>${esc(S.offer)}</b>`;
 $("snNote").textContent=over?"The Christmas offer in the original ran up to December 25. Keep these as the shape for the next sale. Don't say the offer in a new video unless the brand's site shows it today.":"Check the site and only say what's live on the day you film.";
 $("snRules").innerHTML=S.rules.map(r=>`<li><div><b>${esc(r[0])}.</b> <span class="small">${esc(r[1])}</span></div></li>`).join("");
 $("snIdeas").innerHTML=S.ideas.map(a=>`<details class="acc"><summary>${esc(cap(a.t.toLowerCase()))}</summary><div>${a.h.map(h=>line(h[1],h[0])).join("")}</div></details>`).join("");$("snCtas").innerHTML=S.ctas.map(c=>line(c[1],c[0])).join("")}
function drawPaid(){const P=L.paid;$("pdBig").innerHTML=`<small>${esc(P[0][0])}</small><b>${esc(P[0][1])}</b>`;$("pdList").innerHTML=P.slice(1).map(x=>`<div class="panel"><h2>${esc(x[0])}</h2><p>${esc(x[1])}</p></div>`).join("");$("pdCall").textContent=L.call}
let sf="all";
function drawSchool(){const X=[...L.school.map(s=>({id:s[0],t:s[1],x:s[2],k:s[3],star:s[4]})),...window.CB.LESSONS.map(v=>({id:v[0],t:v[1],x:v[2],k:"hooks"}))],K={media:"How ads get tested",trybe:"From Trybe",hooks:"Hooks and people"};
 $("scF").innerHTML=chips([["all","All"],...Object.entries(K)],sf,"sf");let n={};$("scList").innerHTML=X.filter(x=>sf==="all"||x.k===sf).map(x=>{const t=x.t==="Straight from Trybe"?`Straight from Trybe, ${n.t=(n.t||0)+1}`:x.t;return `<div class="src"><div>${esc(t)}${x.star?" (start here)":""}<small>${esc(K[x.k])} · ${esc(x.x)}</small></div><a href="https://www.instagram.com/reel/${esc(x.id)}/" target="_blank" rel="noopener">Watch</a></div>`}).join("");
 $("scDocs").innerHTML=L.docs.map(d=>`<div class="src"><div>${esc(d[0])}<small>${esc(d[1])}</small></div><a href="${esc(d[2])}" target="_blank" rel="noopener">Open</a></div>`).join("")}
$("scF").addEventListener("click",e=>{const v=e.target.dataset.sf;if(v){sf=v;drawSchool()}});

/* ---------- tools: safe zone + prompter ---------- */
const SZ={TikTok:[13,38,40,17,22],Reels:[12,42,38,16,24],Shorts:[10,40,42,17,20]};let sz="TikTok",szUrl="";
function drawSz(){const[t,rt,rh,rw,b]=SZ[sz];$("szP").innerHTML=chips(Object.keys(SZ).map(k=>[k,k]),sz,"sz");$("szZones").innerHTML=`<i style="top:0;left:0;right:0;height:${t}%">Top tabs</i><i style="top:${rt}%;right:0;width:${rw}%;height:${rh}%">Like share</i><i style="bottom:0;left:0;right:0;height:${b}%">Name + caption</i>${szUrl?"":"<b>Text goes here</b>"}`}
$("szP").addEventListener("click",e=>{const v=e.target.dataset.sz;if(v){sz=v;drawSz()}});
$("szFile").onchange=e=>{const f=e.target.files[0];if(!f)return;if(szUrl)URL.revokeObjectURL(szUrl);szUrl=URL.createObjectURL(f);const v=/^video/.test(f.type),m=document.createElement(v?"video":"img");m.src=szUrl;if(v){m.muted=m.loop=m.playsInline=m.controls=false;m.muted=true;m.loop=true;m.playsInline=true;m.autoplay=true}else m.alt="Your frame";m.onerror=()=>toast("That file won't open here. Try a screenshot.");$("szMedia").replaceChildren(m);drawSz()};
let raf=0,pos=0,last=0;
const tpStop=()=>{cancelAnimationFrame(raf);raf=0;$("tpPlay").textContent="Start"},tick=t=>{if(!raf)return;const b=$("tpText");pos+=(last?t-last:0)/1000*(+$("tpSpeed").value);last=t;b.scrollTop=pos;if(pos>=b.scrollHeight-b.clientHeight)return tpStop();raf=requestAnimationFrame(tick)};
const clean=s=>String(s||"").replace(/\[(UP|DOWN|PAUSE|CALM|ENERGY)\]\s*/gi,"").replace(/\[ASK:[^\]]*\]/gi,"");
$("tpFill").onfocus=()=>{const S=D.scripts.concat(D.posts).filter(r=>r.script),v=$("tpFill").value;$("tpFill").innerHTML=opts([["",S.length?"Choose a script from your tracker":"No saved scripts yet"],...S.map(r=>[r.id,(r.brand||"Untitled")+(r.hookline?": "+r.hookline.slice(0,40):"")])]);$("tpFill").value=v};
$("tpFill").onchange=e=>{const r=D.scripts.concat(D.posts).find(x=>x.id===e.target.value);if(r){const say=clean(r.script).split("\n").filter(l=>l.trim()&&!/^(film|on screen|angle|caption|hashtags|title)\b/i.test(l)&&!/^\d+(-|–)\d+s/.test(l)).join("\n");$("tp_in").value=say;LS.set("cb_tp",say)}};
$("tp_in").value=LS.get("cb_tp","");$("tp_in").oninput=()=>LS.set("cb_tp",$("tp_in").value);
$("tpOpen").onclick=()=>{const t=clean($("tp_in").value).trim();if(!t){toast("Paste your script first");return}$("tpText").textContent=t;$("tpBox").hidden=false;pos=0;last=0;$("tpText").scrollTop=0;$("tpPlay").focus()};
$("tpPlay").onclick=()=>{if(raf)return tpStop();last=0;pos=$("tpText").scrollTop;raf=requestAnimationFrame(tick);$("tpPlay").textContent="Pause"};
$("tpBack").onclick=()=>{tpStop();pos=0;$("tpText").scrollTop=0};$("tpMirror").onclick=()=>$("tpText").classList.toggle("mir");
const tpClose=()=>{tpStop();$("tpBox").hidden=true;$("tpOpen").focus()};$("tpClose").onclick=tpClose;addEventListener("keydown",e=>{if(e.key==="Escape"&&!$("tpBox").hidden)tpClose()});

/* ---------- search everything ---------- */
let res=[];
function search(){const q=$("ixQ").value.trim().toLowerCase();$("ixAll").hidden=q.length>1;if(q.length<2){$("ixRes").innerHTML="";return}
 const w=q.split(/\s+/),hit=t=>{t=t.toLowerCase();return w.every(x=>t.includes(x))},out=[],add=(n,X)=>{if(X.length)out.push([n,X])};
 add("Chapters",M[mode()].tabs.filter(t=>hit(t[2]+" "+($("view-"+t[1])?.textContent||""))&&t[1]!=="index").map(t=>[t[2],"",()=>go(t[0])]));
 if(L&&mode()==="shop"){add("People",L.people.filter(p=>hit([p.who,p.tag,p.dream,p.wish].join(" "))).map(p=>["If you're "+p.who,"To "+p.dream,()=>{F.p=p.p;$("pnQ").value=p.who;drawPains();go("pains");$("pnList").querySelector("details").open=true}]));
 add("Pain points",L.people.flatMap(p=>p.pains.map((t,i)=>[p,t,i])).filter(x=>hit(x[1])).map(([p,t])=>[cap(t),p.tag,()=>{F.p=p.p;$("pnQ").value=p.who;drawPains();go("pains");$("pnList").querySelector("details").open=true}]));
 add("Angles",L.angles.filter(a=>hit([a.title,a.tag,a.desc,a.deep].join(" "))).map(a=>[a.title,a.tag,()=>{A.p=a.p;A.k="all";$("agQ").value=a.title;drawAngles();go("angles");$("agList").querySelector("details").open=true}]));
 add("Product facts",L.products.flatMap(p=>[...p.faqs.map(f=>[f.q,f.a]),...p.specs.map(s=>[s[0],s[1]]),...p.benefits.flatMap(b=>b.items.map(t=>[t,b.cat]))].filter(x=>hit(x.join(" ")+" "+p.short)).map(x=>[x[0],p.short+": "+x[1],()=>{pid=p.id;drawProducts();go("products")}])))}
 res=[];$("ixRes").innerHTML=out.map(([n,X])=>`<h2>${n} <span class="small">${X.length}</span></h2>`+X.slice(0,8).map(x=>{res.push(x[2]);return `<button class="opt" data-r="${res.length-1}"><b>${esc(x[0])}</b>${x[1]?`<small>${esc(x[1])}</small>`:""}</button>`}).join("")).join("")||`<div class="empty">Nothing matches. Try one word, or ask the Bible.</div>`}
$("ixQ").oninput=search;$("ixRes").addEventListener("click",e=>{const b=e.target.closest("[data-r]");if(b)res[+b.dataset.r]()});
window.CB.onMode=search;

drawSz();
const LV=["products","pains","angles","build","brief","trending","season","paid","school"];
fetch("library.json").then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{L=j;me=me||{gender:L.me.gender,age:"",niches:[...L.me.niches]};
 drawProducts();drawPains();drawOne();drawAngles();drawBuild();drawGen();drawTrend();drawSeason();drawPaid();drawSchool();search();
 $("homeLib").textContent=`${L.people.length} specific people, ${L.people.reduce((n,p)=>n+p.pains.length,0)} pain points, ${L.angles.length} angles and ${L.angles.reduce((n,a)=>n+a.concepts.length,0)} things to film.`;
 window.CB.onBriefs=drawProducts;
 window.CB.libText=()=>`HISTRIPS PRODUCT FACTS\n${L.products.map(p=>`${p.name}. ${p.specs.map(s=>s.join(": ")).join("; ")}. Rules: ${p.rules} Q&A: ${p.faqs.map(f=>f.q+" "+f.a).join(" ")}`).join("\n")}\n\nHOW HISTRIPS PAYS\n${L.paid.map(x=>x.join(": ")).join("\n")}\n${L.call}\n\nOFFER RULES (${L.season.name}: ${L.season.offer}, ran ${L.season.from} to ${L.season.to}; today is ${today()})\n${L.season.rules.map(r=>r.join(": ")).join("\n")}`;
}).catch(()=>LV.forEach(v=>{const n=document.createElement("div");n.className="empty";n.textContent="This chapter's library didn't load. Refresh the page to try again.";$("view-"+v).append(n)}));
}
