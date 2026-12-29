/* today: see README, 'Project structure' */
function hint(p,W){return p.k==='fajr'?(S.safe||MQ()?`qaza at ${fmtH(W.fajr[3])} (8 min safety)`:'qaza at sunrise'):p.k==='dhuhr'?(HA()?`safe before ${fmtH(W.dsafe[1])}`:'qaza when Asr starts'):p.k==='asr'?(MQ()?`Hanafi Asr from ${fmtH(ptimes(cur).h.asr2)}`:S.asrH?`others from ${fmtH(W.dsafe[1])}`:'qaza at sunset'):p.k==='maghrib'?'qaza when Isha starts':p.k==='witr'?'after Isha · before Fajr':'best before '+fmtH(W.mid)}
/* Islamic date (civil calendar), moved by the person's own -2..+2 days for moon sighting */
const HM=['Muharram','Safar','Rabi al-Awwal','Rabi al-Thani','Jumada al-Awwal','Jumada al-Thani','Rajab','Shaban','Ramadan','Shawwal','Dhu al-Qadah','Dhu al-Hijjah'];
function hijri(k){try{const[y,m,d]=k.split('-').map(Number),p=new Intl.DateTimeFormat('en-u-ca-islamic-civil-nu-latn',{day:'numeric',month:'numeric',year:'numeric'}).formatToParts(new Date(y,m-1,d+(S.hj||0),12)),v=t=>parseInt(p.find(x=>x.type===t).value,10);
  return `<span>${v('day')}</span> <span>${HM[v('month')-1]}</span> <span>${v('year')}</span>`}catch(e){return ''}}
/* times that are not prayers to mark, shown between the prayer cards */
const xsRow=(i,n,t)=>`<div class="xs"><span><i aria-hidden="true">${i}</i> <span>${n}</span></span><b>${t}</b></div>`;
/* the whole day at a glance, above the prayer cards */
function timesTable(T,isT){const t=h=>fmtH(h).replace(/\s?[AP]M$/i,''),L=[['Sahri ends',T.fajr-2/60],['Fajr',T.fajr],['Fajr ends',T.sunrise],['Ishraq',T.sunrise+20/60],['Zawal',(T.fajr+T.sunset)/2],['Dhuhr',T.dhuhr],['Asr',T.asr],['Maghrib',T.sunset],['Isha',T.isha]];
  return `<div class="card xt"><h4><span>${isT?'Today’s timings':'Timings'}</span> · ${hijri(cur)}</h4><div class="xg">${L.map(([n,h])=>`<div><span>${n}</span><b>${t(h)}</b></div>`).join('')}</div></div>`}
/* location is optional: without it no times are shown, so nobody sees wrong ones */
const locCard=()=>`<div class="card locc"><h4>Set your location to see prayer times</h4><button class="btn" data-geo>📍 Use my location</button></div>`;
function vToday(){
  const ps=act(),isT=cur===today(),W=windows(cur),L=hasLoc(),nl=isT&&L?nowLine():null,T=ptimes(cur).h;
  const rows=ps.map(p=>{const s=st(cur,p.i),w=W[p.k],live=nl&&nl.k===p.k,lk=lockedP(cur,p.i),dis=lk?'disabled':'';return `${L&&p.k==='fajr'?xsRow('🌙','Sahri ends',fmtH(T.fajr-2/60)):''}${L&&p.k==='dhuhr'?xsRow('☀','Zawal (no namaz)',fmtH((T.fajr+T.sunset)/2)+' – '+fmtH(T.dhuhr)):''}<div class="row cmp ${s==='-'?'':s} ${live?'live':''} ${lk?'locked':''}"><div class="nm"><b>${p.n}</b><span class="ar" lang="ar">${p.a}</span></div>
  <div class="seg"><button class="p ${s==='p'?'on':''}" data-set="${p.i}" data-v="p" ${dis} aria-pressed="${s==='p'}">✓ Prayed</button><button class="m ${s==='m'?'on':''}" data-set="${p.i}" data-v="m" ${dis} aria-pressed="${s==='m'}">✗ Missed</button></div>${L?`<div class="ptm"><span>${fmtH(w[2])} – ${fmtH(p.k==='fajr'?T.sunrise:w[3])}</span><small>${lk?'🔒 Starts at '+fmtH(w[2]):hint(p,W)}</small></div>`:''}</div>${L&&p.k==='fajr'?xsRow('🌤','Ishraq',fmtH(T.sunrise+20/60)):''}`}).join('');
  const done=ps.filter(p=>st(cur,p.i)!=='-').length;
  const qp=totalPending();
  return `<div class="dnav cmp"><button class="ib" data-day="-1" aria-label="Previous day">‹</button><div class="lbl"><b>${fmtDay(cur)}</b><small>${isT?'':`<span>${rel(cur)}</span> · `}${hijri(cur)} · <span>${done} of ${ps.length} marked</span></small></div><button class="ib" data-day="1" aria-label="Next day" ${isT?'disabled':''}>›</button></div>
  ${isT&&hasLoc()&&Date.now()<W.fajr[0]?`<button class="card yisha" data-day="-1"><b>Last night’s Isha${S.witr?' & Witr':''}</b><small>Still open until Fajr — tap to mark it for ${fmtDay(addDays(cur,-1))}</small></button>`:''}${isT?fixCard()+(needFix()?'':unmarkedBanner()):''}${inPer(cur)?`<div class="card mnb"><b>🌸 Prayers excused</b><small>Menstrual period — these prayers are not qaza and are not made up.</small></div>`:''}${L?timesTable(T,isT):locCard()}${rows}<div class="actions"><button class="btn ghost" data-all="p" ${allOpen(cur)?'':'disabled'}>Mark all prayed</button>${isT?'':'<button class="btn ghost" data-go="today">Back to today</button>'}</div>${allOpen(cur)?'':`<p class="note allh">Available after Isha (${fmtH(W.isha[2])})</p>`}
  ${isT&&S.mn.show?mnCard():''}<button class="card qzc" data-tab="qaza"><div><b>Qaza Namaz</b><small>${qp?qp+' qaza '+(qp===1?'prayer':'prayers')+' pending — tap to make up':'No qaza pending — Alhamdulillah'}</small></div><span class="qzn">${qp}</span><span class="chev">›</span></button>${isT?vHome():''}`}
/* next-prayer ring in the header (Day tab) */
function nextPr(){const now=Date.now(),t=today(),W=windows(t),Y=windows(addDays(t,-1)),N=windows(addDays(t,1)),P5=P.filter(p=>p.k!=='witr');
  const L=[{n:'Isha',ms:Y.isha[0]},...P5.map(p=>({n:p.n,ms:W[p.k][0],h:W[p.k][2]})),{n:'Fajr',ms:N.fajr[0],h:N.fajr[2]}];
  const i=L.findIndex(x=>x.ms>now);return {n:L[i].n,ms:L[i].ms,h:L[i].h,prev:L[i-1].ms}}
const hms=ms=>{const x=Math.max(0,Math.floor(ms/1e3));return [Math.floor(x/3600),Math.floor(x/60)%60,x%60].map(v=>String(v).padStart(2,'0')).join(':')};
function ringUpd(){const el=$('nxt');if(!el||el.hidden)return;const n=nextPr(),now=Date.now(),f=Math.min(1,Math.max(0,(now-n.prev)/(n.ms-n.prev))),C=2*Math.PI*46;
  if(!$('rfg')){el.innerHTML=`<div class="ring" role="timer" aria-live="off"><svg viewBox="0 0 104 104"><circle class="bg" cx="52" cy="52" r="46"/><circle class="fg" id="rfg" cx="52" cy="52" r="46" stroke-dasharray="${C}"/></svg><div class="in"><small id="rn"></small><b id="rt"></b><span id="ra"></span></div></div><div class="nt" id="rnt"></div>`}
  $('rfg').style.strokeDashoffset=C*(1-f);$('rn').textContent=n.n+' in';$('rt').textContent=hms(n.ms-now);$('ra').textContent='at '+fmtH(n.h);
  const nl=nowLine(),nt=$('rnt');if(nt.dataset.t!==nl.t+nl.urgent){nt.dataset.t=nl.t+nl.urgent;nt.className='nt'+(nl.urgent?' urg':'');const m=nl.t.split(' — ');nt.innerHTML=m.length>1?`<b>${esc(m[0])}</b>${esc(m.slice(1).join(' — '))}`:/^No prayer/.test(nl.t)?'<b>No prayer due now</b>':/^Next:/.test(nl.t)?'<b>Isha prayed ✓</b>':`<b>${esc(nl.t)}</b>`}}
setInterval(ringUpd,1000);
function vQaza(){
  const ps=act(),tot=totalPending();
  return `<h2>${tot?tot+' qaza to make up':'No qaza pending'}</h2><p class="sub">${tot?'When you pray a qaza, tap “+1 prayed” on that prayer.':'Alhamdulillah, you are all caught up.'}</p>
  ${ps.map(p=>{const n=pending(p);return `<div class="qc"><div class="nm"><b>${p.n}</b><span class="ar" lang="ar">${p.a}</span></div><div class="n ${n?'':'z'}">${n}</div>
  <button class="ib mb" data-undo="${p.k}" aria-label="Undo one ${p.n} qaza" ${S.made[p.k]?'':'disabled'}>−</button><button class="pb" data-made="${p.k}" ${n?'':'disabled'}>+1 prayed</button></div>`}).join('')}
  <div class="stats"><div><b>${ps.reduce((a,p)=>a+missedCount(p.i),0)}</b><small>Missed (tracked)</small></div><div><b>${ps.reduce((a,p)=>a+S.backlog[p.k],0)}</b><small>Older missed</small></div><div><b>${ps.reduce((a,p)=>a+S.made[p.k],0)}</b><small>Qaza prayed</small></div></div>
  <p class="note">Missed prayers from before you started using this app can be added in Settings.</p>`}
let hSel=null;
const tag=(ok,txt,pend)=>`<span class="rp ${ok===true?'ok':ok===false?(pend?'pd':'no'):''}">${txt}</span>`;
function dayItems(k){const ps=act(),t=today(),pend=k===t;
  const nP=ps.filter(p=>st(k,p.i)==='p').length,nM=ps.filter(p=>st(k,p.i)==='m').length;
  const it=[{n:'Namaz',ok:nP===ps.length?true:nM?false:null,txt:`${nP}/${ps.length}`}];
  if(!sinPin())it.push({n:'Private',ok:S.sd[k]==='c'?true:S.sd[k]==='r'?false:null,txt:S.sd[k]==='c'?'✓':S.sd[k]==='r'?'✗':'–'});
  S.hab.forEach(h=>{const d=isDone(k,h.id);it.push({n:h.n,ok:d?true:false,txt:d?'✓':pend?'…':'✗'})});
  const xd=xDone(k);it.push({n:'Exercise',ok:xDay(k)?true:false,txt:xDay(k)?'✓':xd?xd+'/'+NX:pend?'…':'✗'});
  return it}
function dayScore(k){const it=dayItems(k);return it.filter(x=>x.ok===true).length/it.length}
function dayReport(k){const ps=act(),t=today(),pend=k===t;
  const pr=ps.map(p=>{const s=st(k,p.i);const w=whyGet(k,'p:'+p.k);return tag(s==='p'?true:s==='m'?false:null,`${p.n} ${s==='p'?'✓':s==='m'?'✗ missed'+(w?' · '+whyLabel(w,k,'p:'+p.k):''):'– not marked'}`)}).join('');
  const sd=sinPin()?'':S.sd[k],clean=sd==='c'?tag(true,'Stayed clean ✓'):sd==='r'?tag(false,'Slipped ✗'):tag(null,'Not checked in');
  const lab=Object.fromEntries(CHIPS);
  const habs=S.hab.map(h=>{const d=isDone(k,h.id);let ex=''
    return `<div class="rl"><b>${esc(h.n)}</b>${tag(d?true:false,d?'Done ✓':whyGet(k,'g:'+h.id)?'Skipped · '+whyLabel(whyGet(k,'g:'+h.id),k,'g:'+h.id):pend?'Not yet':'Not done ✗',pend&&!whyGet(k,'g:'+h.id))}${ex}</div>`}).join('');
  const exs=xShown(k).map(e=>{const v=xget(k,e.id);return tag(xIsDone(v)?true:v==='s'?false:null,`${e.n}: ${v==='d'?'done':v==='s'?'skipped'+(whyGet(k,'x:'+e.id)?' · '+whyLabel(whyGet(k,'x:'+e.id),k,'x:'+e.id):''):Array.isArray(v)&&v[0]?v[0]+' × '+v[1]+' '+(e.u||''):'—'}`)}).join('');
  return `<div class="card rep"><h3>${fmtDay(k)}${k===t?' · today':''}</h3>
  <p class="rh">Namaz</p><div class="rps">${pr}</div>
  <div class="actions" style="margin-top:12px"><button class="btn ghost" data-editday="${k}">Edit prayers for this day</button></div></div>`}


/* ---------- Home extras ---------- */
