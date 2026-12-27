/* alarms: see README, 'Project structure' */
/* ---------- the user's own alarms: ready-made ones and custom, each with a time, days and a tune ---------- */
const ALM_PRE=[
  {id:'wake',n:'Wake up early',b:'Time to get up.',t:'05:00'},
  {id:'tahajjud',n:'Tahajjud',b:'Time for Tahajjud.',t:'04:00'},
  {id:'qaza',n:'Qaza namaz',b:'Make up one of your qaza prayers.',t:'21:30'},
  {id:'quran',n:'Read Quran',b:'A few verses today.',t:'06:00'},
  {id:'mulk',n:'Surah Al-Mulk before sleeping',b:'Read Surah Al-Mulk before you sleep.',t:'22:00'},
  {id:'kahf',n:'Surah Al-Kahf on Friday',b:'It is Friday. Read Surah Al-Kahf.',t:'09:00',d:[5]},
  {id:'zikr',n:'Daily zikr',b:'Time for your zikr.',t:'07:00'}
];
const ALM_TUNES=[['alarm','Alarm tone'],['ring','Ringtone'],['notify','Short beep'],['athan','Athan'],['vib','Vibrate only']];
const ALM_DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],ALM_MAX=12;
const ALM_IC={wake:['#f2a63b,#d9601a','<path d="M3 18h18M6 18a6 6 0 0 1 12 0M12 5v4M5 9l2.5 2.5M19 9l-2.5 2.5M2 22h20"/>'],tahajjud:['#6a5acd,#33276e','<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5zM17 3v4M15 5h4"/>'],qaza:['#e0605a,#9c2b45','<path d="M4 12a8 8 0 1 0 2.5-5.8L4 8.5M4 4v4.5h4.5M12 8v4l3 2"/>'],quran:['#2f9e8f,#155d63','<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13c-3-.5-6 0-8 1.5zM12 6v13"/>'],mulk:['#4a6fd0,#24306b','<path d="M19 15.5A8 8 0 1 1 8.5 5a6.5 6.5 0 0 0 10.5 10.5z"/>'],kahf:['#b5793a,#6e3f1d','<path d="M4 21V11c0-4 4-5 8-9 4 4 8 5 8 9v10M9 21v-4a3 3 0 0 1 6 0v4M2 21h20"/>'],zikr:['#b0559a,#5c2458','<circle cx="12" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="18" cy="15" r="2"/><circle cx="12" cy="19" r="2"/><circle cx="6" cy="15" r="2"/><circle cx="6" cy="8" r="2"/><path d="M12 21v2"/>'],c:['#8a7f94,#4b4257','<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M4 5l4-3M20 5l-4-3"/>']};
const almNew=p=>({id:p.id,t:p.t,d:p.d||[0,1,2,3,4,5,6],on:false,tune:'alarm',urun:'',n:''});
/* ready-made first (saved settings laid over the defaults), then the user's own */
const almList=()=>[...ALM_PRE.map(p=>S.alm.find(a=>a.id===p.id)||almNew(p)),...S.alm.filter(a=>a.id[0]==='c')];
function almSet(id,change){let a=S.alm.find(x=>x.id===id);if(!a){const p=ALM_PRE.find(x=>x.id===id);if(!p)return;a=almNew(p);S.alm.push(a)}Object.assign(a,change);save();resched()}
const almName=a=>{const p=ALM_PRE.find(x=>x.id===a.id);return p?T(p.n):a.n||T('My alarm')};
/* the next 28 days of every switched-on alarm, for the Android alarm clock */
function almItems(){const out=[],now=Date.now(),t0=today();
  almList().slice(0,ALM_MAX).forEach((a,j)=>{if(!a.on||!a.d.length)return;const p=ALM_PRE.find(x=>x.id===a.id);
    for(let i=0;i<28;i++){const k=addDays(t0,i);if(!a.d.includes(parse(k).getDay()))continue;const at=atTime(k,a.t);if(at<=now+5000)continue;
      out.push({id:50000+j*100+i,at,alarm:true,tune:a.tune,uri:a.uri,sound:athFor('dhuhr'),view:p?a.id:'',title:almName(a),body:p?T(p.b):T('Your alarm'),stop:T('Stop'),later:T('Snooze 10 min')})}});
  return out}
/* hearing a tune before choosing it: the phone plays its own tones; a browser only has the athan and a beep */
let almPv='',almAu=null,almPvT=0;
function almStop(){if(!almPv)return;almPv='';clearTimeout(almPvT);if(almAu){almAu.pause();almAu=null}if(ATP)ATP.previewStop().catch(()=>{})}
function almBeep(){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C(),o=c.createOscillator(),g=c.createGain();o.frequency.value=880;g.gain.value=.2;o.connect(g);g.connect(c.destination);o.start();o.stop(c.currentTime+.35);o.onended=()=>c.close()}
function almPlay(id){const a=almList().find(x=>x.id===id);almStop();if(!a)return;let ms=15000;
  if(ATP)ATP.preview({tune:a.tune,uri:a.uri,sound:athFor('dhuhr')}).catch(()=>{almStop();toast('This tone could not be played.');render()});
  else if(a.tune==='athan'){almAu=new Audio('audio/'+athFor('dhuhr')+'.mp3');almAu.play().catch(()=>{})}
  else if(a.tune==='notify'){almBeep();ms=500}
  else{toast('This tone is on your phone. You can hear it in the Android app.');return}
  almPv=id;almPvT=setTimeout(()=>{almStop();if(view==='alarms')render()},ms)}
function almCard(a){const p=ALM_PRE.find(x=>x.id===a.id),[c,ic]=ALM_IC[p?a.id:'c'];
  return `<div class="card alm${a.on?' on':''}"><div class="almh"><i style="background:linear-gradient(135deg,${c})"><svg viewBox="0 0 24 24">${ic}</svg></i>${p?`<b>${p.n}</b>`:`<input class="almn" data-aln="${a.id}" maxlength="40" value="${esc(a.n)}" placeholder="My alarm" aria-label="Alarm name">`}<button class="sw ${a.on?'on':''}" data-alon="${a.id}" role="switch" aria-checked="${a.on}" aria-label="${esc(p?p.n:a.n||'My alarm')}"></button></div>
    <div class="almr"><input type="time" data-alt="${a.id}" value="${a.t}" aria-label="Time"><select data-als="${a.id}" aria-label="Tune">${ALM_TUNES.map(([k,n])=>`<option value="${k}"${a.tune===k?' selected':''}>${n}</option>`).join('')}<option value="uri"${a.tune==='uri'?' selected':''}>${a.tune==='uri'&&a.un?esc(a.un):'Choose from phone…'}</option></select><button class="almp${almPv===a.id?' on':''}" data-alp="${a.id}" aria-label="${almPv===a.id?'Stop':'Play tune'}">${almPv===a.id?'■':'▶'}</button></div>
    <div class="almd">${ALM_DAYS.map((n,i)=>`<button class="${a.d.includes(i)?'on':''}" data-ald="${a.id}" data-day2="${i}" aria-pressed="${a.d.includes(i)}">${n}</button>`).join('')}</div>
    ${p?'':`<button class="btn ghost almx" data-alx="${a.id}">Remove</button>`}</div>`}
function vAlarms(){const L=almList();
  return `<p class="sub">Switch on an alarm, then choose its time, days and tune.</p>${L.map(almCard).join('')}
  ${L.length<ALM_MAX?'<button class="btn" style="width:100%" data-aladd>+ Add my own alarm</button>':''}
  <p class="note">${ATP?'Alarms use the phone’s alarm volume, so they also ring when the phone is on silent. They stop by themselves after 5 minutes.':'Alarms ring in the Android app.'}</p>`}
async function almPerm(){if(!LN)return;try{let p=await LN.checkPermissions();if(p.display!=='granted')p=await LN.requestPermissions();if(p.display!=='granted')toast('Notifications are blocked — allow them in phone settings')}catch(e){}}
async function almPick(id){if(!ATP){toast('Alarms ring in the Android app.');render();return}
  try{const r=await ATP.pickTone({uri:(almList().find(a=>a.id===id)||{}).uri||''});if(r&&r.uri){almSet(id,{tune:'uri',uri:r.uri,un:String(r.name||'').slice(0,40)});almPlay(id)}}catch(e){}render()}
/* a tapped alarm notification opens the matching screen */
function almOpen(v){if(v==='qaza'||v==='quran'||v==='tasbih')go(v);
  else if(v==='zikr')go('tasbih');else if(v==='mulk'||v==='kahf'){go('quran');qSur=v==='mulk'?67:18;render()}}
function almOpened(){if(ATP)ATP.opened().then(r=>{if(r&&r.view)almOpen(r.view)}).catch(()=>{})}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.alp){if(almPv===d.alp)almStop();else almPlay(d.alp);render()}
  else if(d.alon){const a=almList().find(x=>x.id===d.alon);almSet(a.id,{on:!a.on});if(!a.on)almPerm();render()}
  else if(d.ald){const a=almList().find(x=>x.id===d.ald),n=+d.day2,days=a.d.includes(n)?a.d.filter(x=>x!==n):[...a.d,n];almSet(a.id,{d:days});render()}
  else if(d.alx){S.alm=S.alm.filter(x=>x.id!==d.alx);save();resched();render()}
  else if(d.aladd!==undefined){S.alm.push({...almNew({id:'c'+Date.now().toString(36),t:'08:00'}),on:true});save();resched();almPerm();render()}});
document.addEventListener('change',e=>{const d=e.target.dataset||{},v=e.target.value;
  if(d.alt&&/^\d{2}:\d{2}$/.test(v)){almSet(d.alt,{t:v,on:true});almPerm();render()}
  else if(d.als){if(v==='uri')almPick(d.als);else{almSet(d.als,{tune:v});almPlay(d.als);render()}}
  else if(d.aln)almSet(d.aln,{n:v.trim().slice(0,40)})});
if(ATP){setTimeout(almOpened,1200);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(almOpened,300)})}
