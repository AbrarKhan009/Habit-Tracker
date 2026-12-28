/* reasons-review: see README, 'Project structure' */
/* ---------- v1.4: skip reasons ---------- */
const WHY=[['lazy','Laziness / didn’t feel like it'],['tired','Tired / low energy'],['phone','Phone / social media'],['shift','Work shift'],['noplan','No plan / no fixed time'],['forgot','Forgot'],['sick','Sick'],['busy','Guests / busy'],['other','Other']];
const WHY_FAJR=[['late','Slept late (phone / social media)'],['sleep','Overslept'],['noalarm','No alarm set'],['snooze','Turned alarm off / snoozed'],['tired','Tired / low energy'],['sick','Sick'],['other','Other']];
const WHY_SLIP=[['scroll','Long social media scrolling before'],['night','Late night / phone in bed'],['insta','Triggered by Instagram / Reels'],['xapp','On X (Twitter)'],['otherapp','Another app or website'],['blocker','Got around my blocker'],['bored','Bored'],['alone','Alone at home'],['stress','Stress / low mood'],['nosleep','Couldn’t sleep'],['tired','Tired'],['other','Other']];
const WHYL=Object.fromEntries([...WHY,...WHY_FAJR,...WHY_SLIP,['company','Bad company'],['anger','Anger'],['habit','Habit, did it without thinking']]);
const whyLabel=(v,k,key)=>String(v||'').split(',').map(x=>x==='other'&&k&&((S.wo||{})[k]||{})[key]?'Other: '+esc(S.wo[k][key]):WHYL[x]).filter(Boolean).join(' + ');
const whyGet=(k,key)=>(S.why[k]||{})[key];
function whySet(k,key,v){const o={...(S.why[k]||{})};if(v)o[key]=v;else delete o[key];if(Object.keys(o).length)S.why[k]=o;else delete S.why[k]}
let askWhy=null;
function whyAsk(k,key,label){askWhy={k,key,label,sel:[],ot:((S.wo||{})[k]||{})[key]||''};renderWhy()}
function renderWhy(){let m=$('whym');if(!askWhy){if(m)m.remove();return}
  if(!m){m=document.createElement('div');m.id='whym';m.className='modal';document.body.appendChild(m)}
  m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="Reason"><h3>${askWhy.key.startsWith('s:')?'What led to the slip?':'Why: '+esc(askWhy.label)}</h3><p>${askWhy.key.startsWith('s:')?'Pick everything that played a part. This stays private on your phone and in your account.':'Pick one or more reasons, then Save. Over time you’ll see your real triggers.'}</p><div class="chips">${(askWhy.key.startsWith('s:')?sinReasons():askWhy.key==='p:fajr'?WHY_FAJR:WHY).map(([id,l])=>`<button class="${askWhy.sel.includes(id)?'on':''}" data-whyt="${id}" aria-pressed="${askWhy.sel.includes(id)}">${askWhy.sel.includes(id)?'✓ ':''}${l}</button>`).join('')}</div>${askWhy.key.startsWith('s:')?`<label class="f" style="margin-top:12px">Note (optional)<textarea id="slipnote" rows="2" maxlength="400" placeholder="What happened, in your own words">${esc(K().sn[askWhy.k]||'')}</textarea></label>`:''}${askWhy.sel.includes('other')&&askWhy.key!=='s:clean'?`<label class="f" style="margin-top:12px">Your reason<input id="whyother" maxlength="200" placeholder="Write why, in your own words" value="${esc(askWhy.ot||'')}"></label>`:''}<div class="actions" style="margin-top:14px"><button class="btn" data-why="save" ${askWhy.sel.length?'':'disabled'} style="flex:1">Save${askWhy.sel.length>1?' '+askWhy.sel.length+' reasons':''}</button><button class="btn ghost" data-why="">Not now</button></div></div>`}
function whyStats(days){const t=today(),c={},items={};let n=0;
  for(let i=0;i<days;i++){const k=addDays(t,-i),o=S.why[k]||{};for(const key in o){if(key.startsWith('s:'))continue;const rs_=o[key].split(',').filter(r=>r!=='unmk');if(!rs_.length)continue;rs_.forEach(r=>c[r]=(c[r]||0)+1);n++;
    const nm=key.startsWith('p:')?(P.find(p=>p.k===key.slice(2))||{}).n:key.startsWith('x:')?(EXI[key.slice(2)]||{}).n:(S.hab.find(h=>h.id===key.slice(2))||{}).n;if(nm)items[nm]=(items[nm]||0)+1}}
  return {n,c:Object.entries(c).sort((a,b)=>b[1]-a[1]),items:Object.entries(items).sort((a,b)=>b[1]-a[1])}}
function whyCard(){const w=whyStats(30);if(!w.n)return `<div class="card"><h3>Why you skip (30 days)</h3><p style="margin:0">No reasons yet. When you mark a prayer missed, skip an exercise or skip a goal, pick a reason — patterns will show up here.</p></div>`;
  const mx=w.c[0][1];return `<div class="card"><h3>Why you skip (30 days)</h3><p>${w.n} skipped or missed, ${w.c.reduce((a,x)=>a+x[1],0)} reasons picked (one item can have several). Biggest trigger: <b>${WHYL[w.c[0][0]]}</b>.</p>
  ${w.c.map(([r,v])=>`<div class="wb"><span>${WHYL[r]}</span><div class="bar"><i style="width:${Math.round(v*100/mx)}%"></i></div><b>${v}</b></div>`).join('')}
  <p style="margin:12px 0 0">Most skipped: ${w.items.slice(0,3).map(([nm,v])=>`<b>${esc(nm)}</b> (${v})`).join(' · ')}</p></div>`}
/* ---------- weekly review ---------- */
const wkStart=k=>{const d=parse(k);d.setDate(d.getDate()-((d.getDay()+6)%7));return ymd(d)};
let revOpen=false;
function weekStats(ws){const t=today(),ps=act();let pr=0,mi=0,wo=0;const hb={};S.hab.forEach(h=>hb[h.id]=0);let days=0;
  for(let i=0;i<7;i++){const k=addDays(ws,i);if(k>t)break;days++;ps.forEach(p=>{const s=st(k,p.i);if(s==='p')pr++;if(s==='m')mi++});S.hab.forEach(h=>{if(isDone(k,h.id))hb[h.id]++});if(xDay(k))wo++}
  const rs={};for(let i=0;i<7;i++){const o=S.why[addDays(ws,i)]||{};for(const key in o)if(!key.startsWith('s:'))o[key].split(',').filter(r=>r!=='unmk').forEach(r=>rs[r]=(rs[r]||0)+1)}
  const top=Object.entries(rs).sort((a,b)=>b[1]-a[1])[0];return {days,pr,mi,wo,hb,top:top?WHYL[top[0]]:null}}
function focusNow(){const r=S.rev[wkStart(addDays(today(),-7))];return r&&r.next?r.next:''}
function vReview(){const ws=wkStart(today()),s=weekStats(ws),r=S.rev[ws]||{},end=addDays(ws,6);
  return `<div class="card rev" id="revc"><h3>Weekly review · ${shortDay(ws)} – ${shortDay(end)}</h3>
  <div class="rsum"><div><b>${s.pr}</b><small>prayers prayed</small></div><div><b class="${s.mi?'badt':''}">${s.mi}</b><small>missed</small></div><div><b>${s.wo}/${s.days}</b><small>workout days</small></div></div>
  <p style="margin:10px 0 4px">${S.hab.map(h=>`${esc(h.n)}: <b>${s.hb[h.id]}/${s.days}</b>`).join(' · ')}${s.top?` · Top skip reason: <b>${s.top}</b>`:''}</p>
  <label class="f rq">What went well this week?<textarea data-rv="good" rows="2" placeholder="e.g. Prayed Fajr on time 5 days">${esc(r.good||'')}</textarea></label>
  <label class="f rq">What did I delay, and why?<textarea data-rv="bad" rows="2" placeholder="e.g. Career step — no fixed time after shifts">${esc(r.bad||'')}</textarea></label>
  <label class="f rq">My ONE focus for next week<textarea data-rv="next" rows="2" placeholder="e.g. Apply to 3 jobs, 30 min after Dhuhr">${esc(r.next||'')}</textarea></label>
  <div class="actions"><button class="btn" data-revdone>Save review</button><button class="btn ghost" data-revclose>Close</button></div></div>`}
const WB=CAP?capacitorExports.registerPlugin('WidgetBridge'):null;
/* ---------- home-screen widget data ---------- */
let wT;function widgetPush(){if(!WB||!window.__pref||!hasLoc())return;clearTimeout(wT);wT=setTimeout(async()=>{try{
  const t=today(),win=[];[t,addDays(t,1)].forEach(k=>{const W=windows(k);P.filter(p=>p.k!=='witr').forEach(p=>{const w=W[p.k];win.push({n:T(p.n),s:Math.round(w[0]),e:Math.round(w[1]),sh:fmtH(w[2]),eh:fmtH(w[3]),d:st(k,p.i)==='p'})})});
  win.sort((a,b)=>a.s-b.s);
  await window.__pref.set({key:'widget',value:JSON.stringify({q:totalPending(),g:`${S.hab.filter(h=>isDone(t,h.id)).length}/${S.hab.length}`,x:`${xDone(t)}/${NX}`,win,L:Object.fromEntries(Object.entries({now:'{} time now',prayed:'Prayed ✓ · ends {}',qaza:'Becomes qaza at {}',next:'Next: {} at {}',none:'No prayer time right now',q:'Qaza',g:'Goals',x:'Exercise',open:'Open Azan',refresh:'to refresh prayer times'}).map(([k,v])=>[k,T(v)]))})});await WB.refresh()}catch(e){console.error('widget',e)}},600)}
