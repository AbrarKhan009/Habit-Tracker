/* android: see README, 'Project structure' */
/* ---------- Android: reminders, qibla, back button ---------- */
const CAP=!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()&&window.capacitorExports);
const LN=CAP?capacitorExports.registerPlugin('LocalNotifications'):null;
const APP=CAP?capacitorExports.registerPlugin('App'):null;
const atTime=(k,tm)=>{const[h,m]=tm.split(':').map(Number);const d=parse(k);d.setHours(h,m,0,0);return d.getTime()};
const nslot=k=>1000+(((dd('2026-01-04',k))%14+14)%14)*100;
/* when a prayer is marked prayed: cancel its start + qaza-warning alarms and remove them from the tray */
function notifDone(k,i){if(!LN)return;if(ATP&&k===today())ATP.stop().catch(()=>{});const j=P.filter(p=>p.k!=='witr').findIndex(p=>p.k===P[i].k);if(j<0||dd(today(),k)>6)return;const ids=[nslot(k)+j,nslot(k)+10+j];
  LN.cancel({notifications:ids.map(id=>({id}))}).catch(()=>{});
  LN.getDeliveredNotifications().then(r=>{const L=(r&&r.notifications||[]).filter(n=>ids.includes(+n.id));if(L.length)LN.removeDeliveredNotifications({notifications:L})}).catch(()=>{});
  scheduleAll()}
const ATP=CAP&&window.Capacitor&&Capacitor.isPluginAvailable&&Capacitor.isPluginAvailable('Athan')?capacitorExports.registerPlugin('Athan'):null;
let schT;function resched(){if(!LN)return;clearTimeout(schT);schT=setTimeout(scheduleAll,800)}
let schRun=false,schAgain=false;
const ALLIDS=(()=>{const a=[];for(let d=0;d<14;d++)for(let j=0;j<90;j++)a.push({id:1000+d*100+j});return a})();
async function scheduleAll(){if(!LN)return;if(schRun){schAgain=true;return}schRun=true;try{await schedOnce()}finally{schRun=false;if(schAgain){schAgain=false;scheduleAll()}}}
async function schedOnce(){try{
  await LN.cancel({notifications:ALLIDS});
  const p=await LN.getPending();if(p.notifications&&p.notifications.length)await LN.cancel({notifications:p.notifications.filter(n=>n.id!==999).map(n=>({id:n.id}))});
  const R=S.rem;if(!R.on){if(ATP)await ATP.schedule({items:almItems()});return}
  const now=Date.now(),L=[],AL=[],t0=today(),P5=P.filter(p=>p.k!=='witr');
  const add=(id,at,title,body,v,ch,day)=>{if(at>now+5000)L.push({id,title,body,schedule:{at:new Date(at),allowWhileIdle:true},channelId:ch||'reminders',smallIcon:'ic_stat_notify',iconColor:'#d9a441',extra:{view:v,day}})};if(R.mark)unmarkedNotes(add,t0);
  for(let d=0;d<14;d++){const k=addDays(t0,d),W=windows(k),b=nslot(k);
    if(!inPer(k)&&hasLoc())P5.forEach((p,j)=>{const w=W[p.k],pm=(R.pm||{})[p.k]||'s';if(pm==='m')return;
      if(R.start&&st(k,p.i)!=='p'){const ti=`${p.n} time has started`,bo=`${p.n} becomes qaza at ${fmtH(w[3])}.`;if(pm==='s'&&ATP){if(w[0]>now+5000)AL.push({id:b+j,at:Math.round(w[0]),sound:athFor(p.k),title:ti,body:bo})}else add(b+j,w[0],ti,bo,'today',pm==='q'?'vib':pm==='b'?'beep':'')}
      if(R.warn&&st(k,p.i)!=='p'){if(p.k==='dhuhr'&&HA())add(b+10+j,W.dsafe[0]-R.warnMin*6e4,`Pray Dhuhr now — ${R.warnMin} min left (safe time)`,`To be safe, pray Dhuhr before ${fmtH(W.dsafe[1])}. Hanafi time lasts until ${fmtH(w[3])}.`,'today');else add(b+10+j,w[1]-R.warnMin*6e4,`${p.n} becomes qaza in ${R.warnMin} min`,`Pray now — ${p.n} time ends at ${fmtH(w[3])}.`,'today')}});
    S.hab.forEach((h,j)=>{const tm=R.t[h.id];if(!R.goals||!tm||isDone(k,h.id))return;const at=atTime(k,tm),s=hStats(h);
      add(b+20+j,at,`${h.n}${h.m?' — '+h.m+' min':''}`,d===0&&s.delay>=2?`Delayed ${s.delay} days. Start just 5 minutes now.`:'Start now — even 5 minutes counts.','goals');
      if(R.nudge)add(b+40+j,at+2*36e5,`${h.n} is still not done`,'Never miss two days in a row. Start for 5 minutes.','goals')});
    if(R.exOn&&R.ex&&!xDay(k)){const at=atTime(k,R.ex);add(b+60,at,'Exercise time','Warm-up, push-ups, squats, plank — 4 exercises count the day.','ex');if(R.nudge)add(b+61,at+2*36e5,'Exercise still not done','Even one set of 10 push-ups counts. Go!','ex')}
    if(R.evOn&&R.ev)add(b+70,atTime(k,R.ev),'Evening check-in','Mark today’s prayers, streak, goals and exercise.','today');
    if(R.week&&parse(k).getDay()===0&&!(S.rev[wkStart(k)]||{}).at)add(b+80,atTime(k,'20:00'),'Weekly review (2 min)','What went well, what you delayed, and one focus for next week.','goals')}
  for(const n of [...L,...AL]){n.title=T(n.title);n.body=T(n.body)}
  if(ATP)await ATP.schedule({items:[...AL,...almItems()]});
  if(L.length)await LN.schedule({notifications:L});
}catch(e){console.error('schedule',e)}}
async function testNotif(){if(!LN){toast('Notifications work only in the Android app');return}
  try{let p=await LN.checkPermissions();if(p.display!=='granted')p=await LN.requestPermissions();if(p.display!=='granted'){toast('Notifications are blocked — allow them in phone settings');return}
  await LN.schedule({notifications:[{id:999,title:T('Test reminder ✓'),body:T('Reminders are working, InshaAllah.'),schedule:{at:new Date(Date.now()+5000),allowWhileIdle:true},channelId:'reminders',smallIcon:'ic_stat_notify',iconColor:'#d9a441'}]});toast('Test reminder in 5 seconds')}catch(e){toast('Could not schedule: '+e.message)}}
if(CAP){(async()=>{try{
  await LN.createChannel({id:'reminders',name:'Reminders',description:'Prayer and habit reminders',importance:5,visibility:1,vibration:true});
  await LN.createChannel({id:'beep',name:'Beep prayer alerts',description:'Prayer alerts with a short beep',importance:5,visibility:1,vibration:true,sound:'beep.wav'});
  await LN.createChannel({id:'quiet',name:'Silent prayer alerts',description:'Prayer alerts without sound',importance:2,visibility:1,vibration:false});
  if(localStorage.getItem('onb2')){let p=await LN.checkPermissions();if(p.display!=='granted')await LN.requestPermissions()}
  LN.addListener('localNotificationActionPerformed',a=>{const v=a&&a.notification&&a.notification.extra&&a.notification.extra.view;if(v==='mark'){const k=a.notification.extra.day;cur=/^\d{4}-\d{2}-\d{2}$/.test(k)&&k<=today()?k:today();go('today')}else if(v){if(v==='today')cur=today();go(v)}});
  APP.addListener('backButton',()=>{if($('onb')){if(onbS>0){onbS--;onbDraw()}return}if($('tbfs')){tbFullShow(false);return}if(qFull&&!$('qsm')){qFull=false;qFs=0;render();return}if($('qrcm')){$('qrcm').remove();return}if($('qsm')){$('qsm').remove();return}if($('tbam')){$('tbam').remove();return}if($('dsm')){$('dsm').remove();return}if($('gsh')){shClose();return}{const mo=[...document.querySelectorAll('.modal,#bdgm')].pop();if(mo){if(mo.id==='whym')askWhy=null;mo.remove();return}}if(view==='namaz'&&nzBack())return;if(wnBack())return;if(view==='duas'&&duSel){duSel=null;render();return}if(view==='quran'&&(qSur||qPg)){qLeave();qSur=null;qPg=null;render();window.scrollTo(0,0);return}if(['sin','goals','ex','qibla','history','settings','dotd','period','namaz'].includes(view)){go('more')}else if(view!=='today'){cur=today();go('today')}else APP.exitApp()});
  scheduleAll()}catch(e){console.error('init',e)}})();
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){dayCheck(true);render();resched();widgetPush();checkUpd(false);if(AU)cloudSync('pull')}else{clearTimeout(schT);scheduleAll();if(AU){clearTimeout(cloudT);cloudSync('push')}}})
  const PREF=capacitorExports.registerPlugin('Preferences');window.__pref=PREF;
  PREF.get({key:LS}).then(r=>{let o=null;try{o=r&&r.value?JSON.parse(r.value):null}catch(e){}if(loadFailed&&o){try{S=clean(o);loadFailed=false;render();return}catch(e){}}
    if(o&&(+o.savedAt||0)>(S.savedAt||0)){S=clean(o);try{localStorage.setItem(LS,JSON.stringify(S))}catch(e){}render();resched()}
    else PREF.set({key:LS,value:JSON.stringify(S)})}).catch(e=>console.error('pref',e))}
/* move to the new day when the app was left open overnight */
let lastDay=today();
/* prayers are never marked by the app: see track.js */
function dayCheck(force){const t=today();if(t===lastDay)return;if(cur===lastDay||cur<t&&force)cur=t;const d=new Date();calY=d.getFullYear();calM=d.getMonth();gY=sY=xY=calY;gM=sM=xM=calM;lastDay=t;render()}
setInterval(()=>dayCheck(false),30000);
/* Qibla */
/* the direction (from true north) and the straight-line distance in km between two points on the globe */
function bearingTo(lat,lng,lat2,lng2){const a=lat*RD,b=lat2*RD,d=(lng2-lng)*RD;return fx(Math.atan2(Math.sin(d)*Math.cos(b),Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(d))/RD,360)}
function kmTo(lat,lng,lat2,lng2){const h=Math.sin((lat2-lat)*RD/2)**2+Math.cos(lat*RD)*Math.cos(lat2*RD)*Math.sin((lng2-lng)*RD/2)**2;return 12742*Math.asin(Math.min(1,Math.sqrt(h)))}
function qiblaBearing(lat,lng){return bearingTo(lat,lng,21.4225,39.8262)}
/* famous places for the Compass tab, stored in the app so it works without internet */
const QPL=[['Holy places',[['Makkah',21.4225,39.8262],['Madinah',24.4672,39.6111],['Masjid al-Aqsa',31.7761,35.2358]]],
  ['Pakistan',[['Karachi',24.8607,67.0011],['Lahore',31.5497,74.3436],['Islamabad',33.6844,73.0479],['Peshawar',34.0151,71.5249],['Quetta',30.1798,66.975],['Multan',30.1575,71.5249]]],
  ['World',[['Dubai',25.2048,55.2708],['Istanbul',41.0082,28.9784],['London',51.5074,-0.1278],['New York',40.7128,-74.006],['Kuala Lumpur',3.139,101.6869],['Beijing',39.9042,116.4074],['Berlin',52.52,13.405],['Moscow',55.7558,37.6173],['Astana',51.1694,71.4491],['Tokyo',35.6762,139.6503],['Hong Kong',22.3193,114.1694],['Singapore',1.3521,103.8198],['Sydney',-33.8688,151.2093],['Malé',4.1755,73.5093],['Cape Town',-33.9249,18.4241],['Nairobi',-1.2921,36.8219],['Riyadh',24.7136,46.6753]]]];
let qTab='q',qPl=null;
function qPlace(){if(!qPl)return null;const p=QPL.flatMap(g=>g[1]).find(x=>x[0]===qPl),L=getLoc(),km=kmTo(L.lat,L.lng,p[1],p[2]);return {n:p[0],km:Math.round(km),b:bearingTo(L.lat,L.lng,p[1],p[2]),here:km<5}}
document.addEventListener('click',e=>{const t=e.target.closest('[data-qtab]'),p=e.target.closest('[data-qpl]');if(t)qTab=t.dataset.qtab;else if(p)qPl=qPl===p.dataset.qpl?null:p.dataset.qpl;else return;
  qHit=false;render();drawQ();if(p)window.scrollTo({top:0,behavior:'smooth'})});
/* magnetic declination from Android's world magnetic model; 0 in a browser */
const decl={};
function declin(){const L=getLoc(),k=L.lat+','+L.lng;if(!(k in decl)){decl[k]=0;if(ATP)ATP.declination({lat:L.lat,lng:L.lng}).then(r=>{decl[k]=+r.deg||0}).catch(()=>{})}return decl[k]}
let qHead=null,qLast=0,qHit=false;
function onOri(e){if(e.alpha==null)return;qHead=fx(360-e.alpha+declin(),360);qLast=Date.now();if(view==='qibla')drawQ()}
window.addEventListener('deviceorientationabsolute',onOri);
const dirName=b=>['N','NE','E','SE','S','SW','W','NW'][Math.round(b/45)%8];
function drawQ(){const L=getLoc(),qb=qiblaBearing(L.lat,L.lng),dial=$('dial'),tx=$('qtxt'),box=$('qbox');if(!dial)return;
  const live=qHead!=null&&Date.now()-qLast<=3000,num=$('qnum');
  if(qTab==='c'){const P=qPlace();if(num&&!P)num.textContent=live?Math.round(qHead)%360+'°':'—';if(live)dial.style.transform=`rotate(${-qHead}deg)`;
    let msg,ok=false;
    if(!live)msg=T('No compass signal yet. Hold the phone flat.');
    else if(P&&!P.here){const diff=fx(P.b-qHead+180,360)-180;ok=Math.abs(diff)<=5;msg=ok?T('You are facing')+' '+T(P.n)+' ✓':T(diff>0?'Turn right':'Turn left')+' '+Math.round(Math.abs(diff))+'°'}
    else msg=T('You are facing')+' '+dirName(qHead)+' · '+Math.round(qHead)%360+'°';
    box.classList.toggle('ok',ok);tx.textContent=msg;if(ok&&!qHit){try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}}qHit=ok;return}
  if(!live){tx.textContent=`No compass signal yet. Hold the phone flat. Qibla is ${Math.round(qb)}° (${dirName(qb)}) from North.`;return}
  dial.style.transform=`rotate(${-qHead}deg)`;let diff=fx(qb-qHead+180,360)-180,ok=Math.abs(diff)<=5;
  box.classList.toggle('ok',ok);tx.textContent=ok?'You are facing the qibla ✓':`Turn ${diff>0?'right':'left'} ${Math.round(Math.abs(diff))}°`;
  if(ok&&!qHit){try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}}qHit=ok}
function dialHTML(tb,mark,mid,sub){
  const at=(a,r)=>[(100+r*Math.sin(a*RD)).toFixed(2),(100-r*Math.cos(a*RD)).toFixed(2)];
  let ticks='';for(let a=0;a<360;a+=2){const big=a%30===0,mid=a%10===0,[x1,y1]=at(a,97),[x2,y2]=at(a,big?87:mid?90:93.5);ticks+=`<line class="${big?'t3':mid?'t2':'t1'}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`}
  const lab=(a,r,txt,cls)=>`<text class="${cls}" transform="rotate(${a} 100 100)" x="100" y="${100-r}" dy=".35em">${txt}</text>`;
  let nums='';for(let a=0;a<360;a+=30)nums+=lab(a,78,a+'°','deg');
  const cards=['N','E','S','W'].map((c,i)=>lab(i*90,62,c,c==='N'?'qdir north':'qdir')).join('')+['NE','SE','SW','NW'].map((c,i)=>lab(45+i*90,64,c,'inter')).join('');
  return `<div class="qbox" id="qbox"><div class="qptr" aria-hidden="true"></div><div class="dclip"><svg class="dial" id="dial" viewBox="-10 -10 220 220" aria-label="Compass"><circle class="face" cx="100" cy="100" r="98"/><circle class="ring" cx="100" cy="100" r="52"/>
  <path class="star" d="M100 56L108 92L144 100L108 108L100 144L92 108L56 100L92 92Z"/><path class="star2" d="M128 72L110 100L128 128L100 110L72 128L90 100L72 72L100 90Z"/>${ticks}
  ${tb==null?`<path class="north-ndl" d="M100 14L107 100L93 100Z"/><path class="south-ndl" d="M100 186L107 100L93 100Z"/>`:`<g transform="rotate(${tb} 100 100)"><path class="qwedge" d="M100 100L88 6A95 95 0 0 1 112 6Z"/><path class="ndl" d="M100 14L106 100L94 100Z"/></g>`}${nums}${cards}
  ${tb==null?'':mark==='kaaba'?`<g transform="rotate(${tb} 100 100)"><g class="kaaba"><rect class="qk" x="89" y="-8" width="22" height="22" rx="3"/><rect class="qk2" x="89" y="-2" width="22" height="3.5"/><rect class="qk2" x="102" y="5" width="5" height="9"/></g></g>`:`<g transform="rotate(${tb} 100 100)"><circle class="qk" cx="100" cy="3" r="11"/><circle class="qk2" cx="100" cy="3" r="4.5"/></g>`}</svg></div>
  <div class="qmid"><b id="qnum">${mid}</b><small>${sub}</small></div></div>`}
const qTabs=()=>`<div class="qtabs">${[['q','Qibla'],['c','Compass']].map(([k,t])=>`<button class="btn${qTab===k?'':' ghost'}" data-qtab="${k}" aria-pressed="${qTab===k}">${t}</button>`).join('')}</div>`;
function vCompass(){const L=getLoc(),P=qPlace(),t=P&&!P.here?P:null;
  return qTabs()+dialHTML(t?t.b:null,'pin',t?Math.round(t.b)+'°':'—',t?t.n:'Heading')+`
  <p class="qt" id="qtxt">Hold the phone flat…</p>
  ${P?`<p class="sub" style="text-align:center"><b>${P.n}</b>: ${P.here?'<span>You are here</span>':`<b>${Math.round(P.b)}° ${dirName(P.b)}</b> · <b>${P.km.toLocaleString('en')} km</b>`}</p>`:'<p class="sub" style="text-align:center">Tap a place to see which way it is.</p>'}
  ${QPL.map(([g,l])=>`<h4 class="qgh">${g}</h4><div class="qpls">${l.map(([nm])=>`<button class="qpc${qPl===nm?' on':''}" data-qpl="${nm}" aria-pressed="${qPl===nm}">${nm}</button>`).join('')}</div>`).join('')}
  <p class="note">The arrow shows the straight direction across the globe, not the road or flight route. Works offline with your last location.</p>`}
function vQibla(){if(!hasLoc())return `<div class="card locc"><h4>Set your location to find the Qibla</h4><button class="btn" data-geo>📍 Use my location</button></div>`;if(qTab==='c')return vCompass();const L=getLoc(),qb=qiblaBearing(L.lat,L.lng);
  return qTabs()+dialHTML(qb,'kaaba',Math.round(qb)+'°','Qibla')+`
  <p class="qt" id="qtxt">Hold the phone flat…</p>
  <p class="sub" style="text-align:center">Qibla from ${esc(L.n)}: <b>${Math.round(qb)}° ${dirName(qb)}</b> from North. Turn until the Kaaba is under the gold pointer at the top.</p>
  <p class="note">Keep the phone flat and away from metal or magnets. If it seems wrong, move the phone in a figure-8 a few times to calibrate. Works offline.</p>`}
setInterval(()=>{if(view==='qibla')drawQ()},1000);
