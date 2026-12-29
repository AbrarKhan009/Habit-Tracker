/* app: see README, 'Project structure' */
const isDark=()=>{const t=S.theme||'light';return t==='dark'||(t==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches)};
function thbSync(){const b=$('thb');if(b){b.textContent=isDark()?'☀':'☾';b.setAttribute('aria-label',isDark()?'Switch to light theme':'Switch to dark theme')}}
function thApply(){const t=S.theme||'light';if(t==='auto')delete document.documentElement.dataset.theme;else document.documentElement.dataset.theme=t;
  /* dark phone buttons on the light theme, white ones on dark; the status bar stays white over the purple header */
  if(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()&&window.capacitorExports&&capacitorExports.SystemBars)capacitorExports.SystemBars.setStyle({style:isDark()?'DARK':'LIGHT',bar:'NavigationBar'}).catch(()=>{})}
function render(){exSync();if(view!=='ex')xForm=null;if(view!=='sin'){sinOpen=false;sinPage=''}thApply();thbSync();if($('onb')&&(onbS===1||onbS===5))setTimeout(onbDraw,0);
  $('ttl').textContent={today:'Today’s Namaz',qaza:'Qaza Namaz History',history:'Profile',more:'Features',duas:'Duas & Dhikr',dotd:'Dua of the day',period:'Period calendar',adhkar:'Daily Adhkar',sin:'Sin Tracker',goals:'Daily Goals',ex:'Exercise',qibla:'Qibla',quran:'Quran',tasbih:'Tasbih',namaz:'How to Pray',alarms:'Alarms',settings:'Settings'}[view]||'Azan';
  if(view==='qibla'){const L=getLoc();$('tot').textContent=hasLoc()?Math.round(qiblaBearing(L.lat,L.lng))+'°':'—';$('totl').textContent='qibla from North · '+L.n}
  else if(view==='ex'){$('tot').textContent=xDone(xD())+'/'+NX;$('totl').textContent='exercises done '+(xK?'on '+shortDay(xK):'today')}
  else if(view==='goals'){const n=goalsL().filter(x=>isDone(gD(),x.id)).length;$('tot').textContent=n+'/'+goalsL().length;$('totl').textContent='habits done '+(gDay?'on '+shortDay(gDay):'today')}
  else if(view==='sin'){const d=sinDays(),h=sinHidden();$('tot').textContent=h?'🛡':d;$('totl').textContent=h?'private':d===1?'day clean':'days clean'}
  else if(view==='history'){const t=today(),m=t.slice(0,8);let a=0,n=0;for(let k=m+'01';k<=t;k=addDays(k,1)){n++;if(dayScore(k)>=.99)a++}$('tot').textContent=a+'/'+n;$('totl').textContent='days fully done this month'}
  else if(view==='quran'){$('tot').textContent=qToday();$('totl').textContent=`of ${S.qn.g} ${S.qn.g===1?'page':'pages'} read today`}
  else if(view==='tasbih'){tbDay();$('tot').textContent=S.tb.dn;$('totl').textContent='dhikr counted today'}
  else if(view==='qaza'){$('tot').textContent=totalPending();$('totl').textContent=totalPending()===1?'qaza prayer pending':'qaza prayers pending'}
  const isDay=view==='today';document.querySelector('.hero').classList.toggle('day',isDay);$('nxt').hidden=!isDay||!hasLoc();$('bigw').hidden=isDay||view==='settings'||view==='more'||view==='duas'||view==='dotd'||view==='period'||view==='adhkar'||view==='namaz'||view==='alarms'||(view==='quran'&&!!qSur);if(isDay)ringUpd();
  const qa=view==='quran'&&qSur&&QD?qTopA():null;
  $('view').innerHTML=view==='today'?vToday():view==='qaza'?`<button class="btn ghost dback" data-tab="today">‹ Back</button>`+vQaza()+`<h3 class="dgh">Namaz history</h3>`+vHistory():view==='history'?vProfile():view==='more'?vMore():view==='duas'?vDuas():view==='dotd'?vDotd():view==='period'?vPeriod():view==='adhkar'?vAdhkar():view==='sin'?vSin():view==='goals'?vGoals():view==='ex'?vEx():view==='qibla'?vQibla():view==='quran'?vQuran():view==='tasbih'?vTasbih():view==='namaz'?vNamaz():view==='alarms'?vAlarms():vSettings();
  if(qa){const e=$('ay-'+qa);e&&e.scrollIntoView({block:'start'})}if(!(view==='quran'&&qPg))qFull=false;document.body.classList.toggle('qfull',qFull);document.body.classList.toggle('qfbar-on',qFull&&qFbar);if(view==='quran'){qObserve();qMark();if(qPg)qFit()}
  updTicker();setTimeout(bdgCheck,0);setTimeout(pvMark,0);
  if(!hasLoc()&&!S.noloc&&!$('onb')&&localStorage.getItem('onb2')){onbGate=true;onbS=1;onbDraw()}
  const MG=['sin','goals','ex','qibla','history','settings','more','dotd','period','namaz','alarms'],tv=MG.includes(view)?'more':view==='qaza'||view==='adhkar'?'today':view;document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===tv))}
function go(v){almStop();pvStop();qLeave();duStop();shClose();duSel=null;nzG=null;nzI=-1;tfClose();const dm=$('dsm');dm&&dm.remove();qSur=null;qPg=null;tbFullShow(false);view=v;revOpen=false;confirmRestore=confirmReset=false;urge=slipped=editH=false;gSel=null;xSel=null;hSel=null;gDay=xK=null;render();window.scrollTo(0,0)}
document.addEventListener('click',e=>{
  const b=e.target.closest('button,tr[data-pick]');if(!b||b.disabled)return;const d=b.dataset;if(e.target.closest('[data-tbfx]')){tbFullShow(false);return}if(d.thb!==undefined){S.theme=isDark()?'light':'dark';save();render();if($('tbfs'))tbFullShow(true);return}if(qClick(d)||tbClick(d)||duClick(d)||nzClick(d)||tfClick(d,b)||wnClick(d)||sinClick(d))return;
  if(d.tab){if(d.tab==='today')cur=today();go(d.tab);return}
  if(d.set!==undefined){const i=+d.set;if(lockedP(cur,i))return;const nv=st(cur,i)===d.v?'-':d.v;setSt(cur,i,nv);if(nv==='p')notifDone(cur,i);if(nv!=='m')whySet(cur,'p:'+P[i].k,null);save();render();if(nv==='m')whyAsk(cur,'p:'+P[i].k,P[i].n+' missed');return}
  if(d.whyt){const wo=$('whyother');if(wo&&askWhy)askWhy.ot=wo.value;const sn=$('slipnote');if(sn&&askWhy)K().sn[askWhy.k]=sn.value.slice(0,400);if(askWhy){const s=askWhy.sel,i=s.indexOf(d.whyt);if(i>=0)s.splice(i,1);else s.push(d.whyt);renderWhy()}return}
  if(d.why!==undefined){if(askWhy&&d.why&&askWhy.sel.length){const k=askWhy.k,rv=askWhy.sel.join(','),wo=$('whyother'),ot=(wo?wo.value:askWhy.ot||'').trim().slice(0,200),setO=key=>{const o={...(S.wo[k]||{})};if(ot&&rv.split(',').includes('other'))o[key]=ot;else delete o[key];if(Object.keys(o).length)S.wo[k]=o;else delete S.wo[k]};
      if(askWhy.key==='G:all'){goalsL().forEach(x=>{if(!isDone(k,x.id)){whySet(k,'g:'+x.id,rv);setO('g:'+x.id)}});toast('Goals marked skipped for this day')}
      else if(askWhy.key==='X:all'){EX.filter(e=>!e.del).forEach(e=>{if(!xIsDone(xget(k,e.id))){xset(k,e.id,'s');whySet(k,'x:'+e.id,rv)}});toast('Exercise marked skipped for this day')}
      else{whySet(k,askWhy.key,rv);setO(askWhy.key);if(askWhy.key.startsWith('s:')){const n=$('slipnote'),sn=K().sn;if(n&&n.value.trim())sn[k]=n.value.trim().slice(0,400);else delete sn[k]}}save();render()}askWhy=null;renderWhy();return}
  if(d.gall!==undefined){whyAsk(gD(),'G:all','all goals skipped');return}
  if(d.xall2!==undefined){whyAsk(xD(),'X:all','no exercise');return}
  if(d.all){if(!allOpen(cur))return;act().forEach(p=>{if(st(cur,p.i)==='-'){setSt(cur,p.i,'p');notifDone(cur,p.i)}});save();render();toast('Unmarked prayers set to prayed');return}
  if(d.day){const n=addDays(cur,+d.day);if(n<=today()){cur=n;render()}return}
  if(d.go){cur=today();render();return}
  if(d.made){const p=act().find(x=>x.k===d.made);if(!p)return;if(pending(p)>0){S.made[p.k]++;save();render();toast(p.n+' qaza recorded — may Allah accept it')}return}
  if(d.undo){if(S.made[d.undo]>0){S.made[d.undo]--;save();render()}return}
  if(d.mon){calM+=+d.mon;if(calM<0){calM=11;calY--}if(calM>11){calM=0;calY++}render();return}
  if(d.pick){hSel=hSel===d.pick?null:d.pick;render();if(hSel){const r=document.querySelector('.rep');r&&r.scrollIntoView({behavior:'smooth',block:'start'})}return}
  if(d.editday){cur=d.editday;go('today');return}
  if(d.slipwhy){whyAsk(d.slipwhy,K().key,'slip');return}
  if(d.clean){const t=today(),v=K().sd[t]===d.clean?'':d.clean;if(!sdChange(t,v))return;if(v==='r')whyAsk(t,K().key,'slip');if(v==='c')toast('MashaAllah! Another day won');return}
  if(d.sx){const t=today(),{sd,sx}=K();if(sd[t]==='r'){const n=Math.max(1,Math.min(20,(sx[t]||1)+ +d.sx));if(n>1)sx[t]=n;else delete sx[t];save();render()}return}
  if(d.sd){sdSheet(d.sd);return}
  if(d.sdk){if(sdChange(d.sdk,d.sdv||''))shClose();return}
  if(d.hsk){const t=gD(),key='g:'+d.hsk,hh=S.hab.find(x=>x.id===d.hsk);if(whyGet(t,key)){whySet(t,key,null);save();render()}else whyAsk(t,key,(hh?hh.n:'Goal')+' skipped');return}
  if(d.revopen!==undefined){revOpen=true;render();const c=$('revc');c&&c.scrollIntoView({behavior:'smooth',block:'start'});return}
  if(d.revclose!==undefined){revOpen=false;render();return}
  if(d.revdone!==undefined){const ws=wkStart(today());S.rev[ws]={...(S.rev[ws]||{}),at:Date.now()};save();revOpen=false;render();toast('Weekly review saved ✓');return}
  if(d.acmode){acMode=d.acmode;acErr='';acMsg='';render();return}
  if(d.acgo){acDo(d.acgo);return}
  if(d.acg!==undefined){acGoogle();return}
  if(d.acgx!==undefined){acCancelGoogle();return}
  if(d.acout!==undefined){acSignOut();return}
  if(d.acdel!==undefined){acDelete();return}
  if(d.updchk!==undefined){checkUpd(true);return}
  if(d.updlater!==undefined){const m=$('updm');m&&m.remove();return}
  if(d.hd){const t=gD();shClose();if(isDone(t,d.hd)&&S.dc[t]){delete S.dc[t][d.hd];if(!Object.keys(S.dc[t]).length)delete S.dc[t]}whySet(t,'g:'+d.hd,null);setDone(t,d.hd,!isDone(t,d.hd));save();render();if(isDone(t,d.hd))toast('Nice! Keep the streak going');return}
  if(d.tm){if(TM&&TM.id===d.tm){TM=null}else{const h=S.hab.find(x=>x.id===d.tm);if(h)TM={id:h.id,end:Date.now()+h.m*6e4,day:today()}}saveTM();render();return}
  if(d.chip){const t=gD();let c=(S.cl[t]||[]).filter(x=>x!==d.chip);if(!(S.cl[t]||[]).includes(d.chip)){c.push(d.chip);if(S.hab.some(h=>h.id==='ca'))setDone(t,'ca',true)}const rm=(S.cl[t]||[]).includes(d.chip);if(c.length)S.cl[t]=c;else delete S.cl[t];if(rm)caUnlog(t);save();render();return}
  if(d.ja){const t=gD(),was=S.ja[t]||0,n=Math.max(0,was+ +d.ja);if(n)S.ja[t]=n;else delete S.ja[t];if(+d.ja>0&&S.hab.some(h=>h.id==='ca'))setDone(t,'ca',true);if(n<was)caUnlog(t);save();render();return}
  if(d.xd){const t=xD(),e=EXI[d.xd],v=xget(t,e.id);let s=Array.isArray(v)?v[0]:0,r=Array.isArray(v)?v[1]:e.reps;
    if(d.f==='0')s=Math.max(0,Math.min(20,s+ +d.by));else r=Math.max(e.step,Math.min(600,r+ +d.by));
    const was=xDay(t);xset(t,e.id,(s||r!==e.reps)?[s,r]:null);save();render();if(!was&&xDay(t))toast('Workout counted for today ✓');return}
  if(d.xdn){const t=xD(),v=xget(t,d.xdn);xset(t,d.xdn,v==='d'?null:'d');save();render();return}
  if(d.xsk){const t=xD(),v=xget(t,d.xsk);xset(t,d.xsk,v==='s'?null:'s');if(v==='s')whySet(t,'x:'+d.xsk,null);save();render();if(v!=='s')whyAsk(t,'x:'+d.xsk,EXI[d.xsk].n+' skipped');return}
  if(d.xpick){xK=d.xpick===today()?null:d.xpick;render();window.scrollTo(0,0);return}
  if(d.gday){const n=addDays(gD(),+d.gday);if(n<=today()){gDay=n===today()?null:n;render()}return}
  if(d.xday){const n=addDays(xD(),+d.xday);if(n<=today()){xK=n===today()?null:n;render()}return}
  if(d.wt!==undefined){WT=WT&&WT.end>Date.now()?null:{end:Date.now()+30*6e4};saveWT();render();return}
  if(d.gsub){gsub=d.gsub;gSel=null;render();return}
  if(d.smon){[sY,sM]=monStep(sY,sM,+d.smon);render();return}
  if(d.xmon){[xY,xM]=monStep(xY,xM,+d.xmon);xSel=null;render();return}
  if(d.gmon){gM+=+d.gmon;if(gM<0){gM=11;gY--}if(gM>11){gM=0;gY++}gSel=null;render();return}
  if(d.gpick){gSel=gSel===d.gpick?null:d.gpick;render();return}
  if(d.ghd){if(gSel){setDone(gSel,d.ghd,!isDone(gSel,d.ghd));save();render()}return}
  if(d.hedit!==undefined){editH=!editH;render();return}
  if(d.hdel){goalDel(d.hdel);return}
  if(d.gnadd!==undefined){const n=($('gn-n').value||'').trim().slice(0,40);if(!n){toast('Type a goal name first');$('gn-n').focus();return}if(S.hab.length>=40)return;if(S.hab.some(x=>x.n.toLowerCase()===n.toLowerCase())){toast('You already have this goal');return}let id;do{id='h'+Math.random().toString(36).slice(2,8)}while(S.hab.some(h=>h.id===id));const dd=+$('gn-d').value,r=$('gn-r').value;S.hab.push({id,n,m:Math.min(600,int($('gn-m').value)),c:today(),e:dd?addDays(today(),dd-1):''});if(/^\d{2}:\d{2}$/.test(r))S.rem.t[id]=r;save();render();toast('Goal added: '+n);return}
  if(d.hadd!==undefined){if(S.hab.length<40){let id;do{id='h'+Math.random().toString(36).slice(2,8)}while(S.hab.some(h=>h.id===id));S.hab.push({id,n:'New habit',m:15,c:today()});save();render()}return}
  if(d.urge!==undefined){urge=!urge;render();return}
  if(d.tkon!==undefined){localStorage.setItem('tk-on',tkOn()?'0':'1');tkLast='';render();return}
  if(d.safe!==undefined){S.safe=!S.safe;save();render();return}
  if(d.rem){S.rem[d.rem]=!S.rem[d.rem];save();render();return}
  if(d.test!==undefined){testNotif();return}
  if(d.mosq!==undefined){S.mosq=!S.mosq;save();render();return}
  if(d.asrh!==undefined){S.asrH=!S.asrH;save();render();return}
  if(d.stats!==undefined){setStats(statsOff());render();return}
  if(d.witr!==undefined){S.witr=!S.witr;save();render();return}
  if(d.copy!==undefined){if(!confirm('This copies ALL your data to the clipboard, including private entries such as period and streak records. Other apps may be able to read the clipboard. Copy anyway?'))return;navigator.clipboard.writeText(JSON.stringify(S)).then(()=>toast('Backup copied'),()=>{const t=$('rest');t.value=JSON.stringify(S);t.select();toast('Copy the selected text')});return}
  if(d.restore!==undefined){const txt=$('rest').value.trim();if(!txt){toast('Paste a backup first');return}
    let o;try{o=JSON.parse(txt)}catch(_){toast('That backup text is not valid');return}
    if(!confirmRestore){confirmRestore=true;render();$('rest').value=txt;return}
    S=clean(o);loadFailed=false;confirmRestore=false;save();render();toast('Backup restored');return}
  if(d.reset!==undefined){if(!confirm('Delete all your history, counts and goals on this phone'+(AU?' and in your online account':'')+'?\n\nThis cannot be undone. Copy a backup first if you may want it back.'))return;S=blank();S.rst=Date.now();loadFailed=false;confirmReset=false;save();render();toast('All data deleted');return}
});
document.addEventListener('change',e=>{const ds=e.target.dataset||{};if(ds.jur!==undefined||ds.cm!==undefined){if(ds.jur!==undefined)S.asrH=e.target.value==='h';else if(e.target.value==='auto')S.cmAuto=true;else{S.cmAuto=false;S.cm=CM[e.target.value]||e.target.value==='custom'?e.target.value:'karachi'}for(const x in ptCache)delete ptCache[x];save();render();if($('onb'))onbDraw();if(typeof schedOnce==='function')try{schedOnce()}catch(_){}toast('Prayer times updated');return}if(e.target.dataset&&e.target.dataset.dkc){setCount(e.target.dataset.dkc,Math.max(1,Math.min(1000,+e.target.value||3)));return}const he=e.target.dataset&&e.target.dataset.he;if(he){const h=S.hab.find(x=>x.id===he);if(h){h.e=/^\d{4}-\d{2}-\d{2}$/.test(e.target.value)?e.target.value:'';save();render();toast(h.e?'Ends on '+shortDay(h.e):'No end date')}return}const rt=e.target.dataset&&e.target.dataset.rt;if(rt){const v=/^\d{2}:\d{2}$/.test(e.target.value)?e.target.value:'';if(rt==='ex'||rt==='ev')S.rem[rt]=v;else S.rem.t[rt]=v;const sw=rt==='ex'?'exOn':rt==='ev'?'evOn':'goals',was=S.rem[sw];if(v)S.rem[sw]=true;save();if(was!==S.rem[sw])render();toast(v?'Reminder set for '+v:'Reminder off');return}
  if(e.target.id==='warnMin'){S.rem.warnMin=+e.target.value;save();return}
  if(e.target.id==='mncyc'){S.mn.cyc=Math.min(45,Math.max(21,int(e.target.value)||28));save();render();return}if(e.target.id==='city'){S.city=e.target.value;save();toast('Prayer times: '+getLoc().n);if($('onb'))onbDraw()}});
document.addEventListener('input',e=>{if(e.target.id==='duq'){duQ=e.target.value;const l=$('dul');if(l)l.innerHTML=duList();return}if(e.target.id==='qsmf'){const l=$('qsml');if(l)l.innerHTML=qPickRows(e.target.value);return}if(e.target.id==='qfind'){qFind=e.target.value;if(qList!=='tp')qList='all';const l=$('qlist');if(l)l.innerHTML=qRows();return}if(e.target.id&&e.target.id in acV){acV[e.target.id]=e.target.value;return}const ds=e.target.dataset||{};
  if(ds.rv){const ws=wkStart(today());S.rev[ws]={...(S.rev[ws]||{}),[ds.rv]:e.target.value.slice(0,600)};clearTimeout(window.__rvT);window.__rvT=setTimeout(save,700);return}
  if(ds.hn){const h=S.hab.find(x=>x.id===ds.hn);if(h){h.n=e.target.value.slice(0,40)||'Habit';save()}return}
  if(ds.hm){const h=S.hab.find(x=>x.id===ds.hm);if(h){h.m=Math.min(600,int(e.target.value));save()}return}
  if(ds.ht){const h=S.hab.find(x=>x.id===ds.ht);if(h){h.t=Math.max(1,Math.min(1000,int(e.target.value)||1));save()}return}
  const k=ds.back;if(!k)return;S.backlog[k]=int(e.target.value);save();
  $('tot').textContent=totalPending()});
window.addEventListener('focus',()=>{if(view==='today'&&cur<today()&&!document.querySelector('.row'))render()});
{const render0=render;render=function(){render0.apply(this,arguments);a11y()}}
/* load saved data only after everything above is defined */
{let raw=null;try{raw=localStorage.getItem(LS)}catch(e){}
 if(raw){try{S=clean(JSON.parse(raw))}catch(e){console.error('load',e);loadFailed=true;try{localStorage.setItem(LS+'-recovery-'+Date.now(),raw)}catch(_){}}}}
render();
setTimeout(()=>{try{widgetPush();if(CAP)checkUpd(false);if(AU)cloudSync('pull')}catch(e){}},1500);
syncMsg('v'+APPV);
setTimeout(()=>{if(!localStorage.getItem('onb2'))onbOpen()},700);
/* the web version: a note with the Android download, and nothing that only works on a phone */
if(!CAP){document.documentElement.classList.add('web');
  const m=document.querySelector('main');
  if(m&&!localStorage.getItem('azan-web-note')){const n=document.createElement('div');n.id='webnote';
    n.innerHTML='<p><span>This is the web version.</span> <span>Azan alerts and alarms need the Android app.</span></p><a href="https://abrarkhan009.github.io/azan/" target="_blank" rel="noopener">Get the Android app</a><button class="ib" aria-label="Close">✕</button>';
    n.querySelector('button').onclick=()=>{localStorage.setItem('azan-web-note','1');n.remove()};
    m.parentNode.insertBefore(n,m)}}
/* the phone's own clock, in the top bar */
const clkUpd=()=>{const e=document.getElementById('clk');if(!e)return;const d=new Date(),t=fmtH(d.getHours()+d.getMinutes()/60);if(e.textContent!==t)e.textContent=t;const day=d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}),x=document.getElementById('cdt');if(x.dataset.d!==day){x.dataset.d=day;x.textContent=day}};
clkUpd();setInterval(clkUpd,1000);
