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
  const R=S.rem;if(!R.on){if(ATP)await ATP.schedule({items:[]});return}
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
  if(ATP)await ATP.schedule({items:AL});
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
function qiblaBearing(lat,lng){const la=lat*RD,lo=lng*RD,ka=21.4225*RD,ko=39.8262*RD,d=ko-lo;return fx(Math.atan2(Math.sin(d)*Math.cos(ka),Math.cos(la)*Math.sin(ka)-Math.sin(la)*Math.cos(ka)*Math.cos(d))/RD,360)}
/* magnetic declination from Android's world magnetic model; 0 in a browser */
const decl={};
function declin(){const L=getLoc(),k=L.lat+','+L.lng;if(!(k in decl)){decl[k]=0;if(ATP)ATP.declination({lat:L.lat,lng:L.lng}).then(r=>{decl[k]=+r.deg||0}).catch(()=>{})}return decl[k]}
let qHead=null,qLast=0,qHit=false;
function onOri(e){if(e.alpha==null)return;qHead=fx(360-e.alpha+declin(),360);qLast=Date.now();if(view==='qibla')drawQ()}
window.addEventListener('deviceorientationabsolute',onOri);
const dirName=b=>['N','NE','E','SE','S','SW','W','NW'][Math.round(b/45)%8];
function drawQ(){const L=getLoc(),qb=qiblaBearing(L.lat,L.lng),dial=$('dial'),tx=$('qtxt'),box=$('qbox');if(!dial)return;
  if(qHead==null||Date.now()-qLast>3000){tx.textContent=`No compass signal yet. Hold the phone flat. Qibla is ${Math.round(qb)}° (${dirName(qb)}) from North.`;return}
  dial.style.transform=`rotate(${-qHead}deg)`;let diff=fx(qb-qHead+180,360)-180,ok=Math.abs(diff)<=5;
  box.classList.toggle('ok',ok);tx.textContent=ok?'You are facing the qibla ✓':`Turn ${diff>0?'right':'left'} ${Math.round(Math.abs(diff))}°`;
  if(ok&&!qHit){try{navigator.vibrate&&navigator.vibrate(80)}catch(e){}}qHit=ok}
function vQibla(){const L=getLoc(),qb=qiblaBearing(L.lat,L.lng);
  let ticks='';for(let a=0;a<360;a+=30)ticks+=`<line x1="100" y1="12" x2="100" y2="${a%90?20:26}" transform="rotate(${a} 100 100)"/>`;
  return `<div class="qbox" id="qbox"><div class="qptr" aria-hidden="true"></div><svg class="dial" id="dial" viewBox="0 0 200 200" aria-label="Compass"><circle cx="100" cy="100" r="92"/><g class="tk2">${ticks}</g>
  <text x="100" y="44">N</text><text x="160" y="105">E</text><text x="100" y="166">S</text><text x="40" y="105">W</text>
  <g transform="rotate(${qb} 100 100)"><line class="ql" x1="100" y1="100" x2="100" y2="30"/><rect class="kb" x="91" y="14" width="18" height="18" rx="2"/><rect class="kb2" x="91" y="18" width="18" height="3"/></g></svg></div>
  <p class="qt" id="qtxt">Hold the phone flat…</p>
  <p class="sub" style="text-align:center">Qibla from ${esc(L.n)}: <b>${Math.round(qb)}° ${dirName(qb)}</b> from North. Turn until the Kaaba is under the gold pointer at the top.</p>
  <p class="note">Keep the phone flat and away from metal or magnets. If it seems wrong, move the phone in a figure-8 a few times to calibrate. Works offline.</p>`}
setInterval(()=>{if(view==='qibla')drawQ()},1000);
