/* v1.11: recitation that keeps playing with the screen off (Android QuranService). In a browser QN is null. */
const QN=window.Capacitor&&Capacitor.isPluginAvailable&&Capacitor.isPluginAvailable('Quran')?capacitorExports.registerPlugin('Quran'):null;
let qnItems=[];
const qOn=()=>!!qPlay&&(QN?qPlay.on:!!qAud&&!qAud.paused);
/* the screen stays on while a recitation is playing, and sleeps as usual once it is paused or stopped */
let qAwk=false,qLock=null,qAsking=false;
function qAwake(){const on=qOn();
  if(QN){if(on!==qAwk){qAwk=on;QN.keepScreen({on}).catch(()=>{})}return}
  if(!navigator.wakeLock)return;
  if(!on){if(qLock)qLock.release().catch(()=>{});qLock=null;return}
  if(qLock||qAsking||document.hidden)return;qAsking=true;
  navigator.wakeLock.request('screen').then(l=>{qAsking=false;if(!qOn()){l.release().catch(()=>{});return}qLock=l;l.addEventListener('release',()=>{if(qLock===l)qLock=null})},()=>{qAsking=false})}
document.addEventListener('visibilitychange',()=>qAwake());
function qLeave(){if(!QN)qStop()}
function qnCtl(action,speed){QN.control({action,speed:speed||1}).catch(()=>{})}
function qToggle(){if(QN){qnCtl(qPlay.on?'pause':'resume');return}qAud.paused?qAud.play().catch(()=>{}):qAud.pause()}
/* the whole list goes to the player, so it can move on while the app is asleep */
function qnStart(s,a,all){const last=all?QD.m[s-1][4]:a;qnItems=[];
  if(all&&a===1&&s!==1&&s!==9)qnItems.push({a:0,url:qUrl(1,1)});
  for(let i=a;i<=last;i++)qnItems.push({a:i,url:qUrl(s,i)});
  qPlay={s,a,all,b:qnItems[0].a===0,on:true};
  QN.play({items:qnItems,surah:QD.m[s-1][1],reciter:RCI[S.qn.s.rc]||'',speed:S.qn.s.sp||1}).catch(()=>{toast('Could not start the recitation');qPlay=null;qMark()});qMark(true)}
function qnState(st){if(!qPlay)return;if(st.index<0){qPlay=null;qMark();return}
  const it=qnItems[st.index];if(!it)return;const a=it.a||qPlay.a,moved=a!==qPlay.a;qPlay.a=a;qPlay.b=!it.a;qPlay.on=st.playing;
  if(st.error)toast('Recitation needs internet');qMark(moved)}
if(QN){QN.addListener('state',qnState);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)QN.state().then(qnState).catch(()=>{})})}

/* ---------- surah recitation saved on the phone for offline listening ---------- */
let qDl=null; /* {key,done,total} while a download is running */
const qMB=b=>(b/1048576).toFixed(b<10485760?1:0)+' MB';
const qFiles=s=>Array.from({length:QD.m[s-1][4]},(_,i)=>pad3(s)+pad3(i+1));
/* the Bismillah played before a surah is verse 1:1 */
const qWanted=s=>s!==1&&s!==9?['001001',...qFiles(s)]:qFiles(s);
function qOffSheet(html){const s=qSur;shOpen(`<h3>Offline recitation</h3><p><b>${esc(QD.m[s-1][1])}</b> · ${esc(RCI[S.qn.s.rc]||'')}</p><div id="qoff">${html}</div>`)}
function qOffSet(html){const e=$('qoff');if(e)e.innerHTML=html}
const qOffClose='<button class="btn ghost" data-shx>Close</button>';
const qOffProg=()=>`<p>Downloading… <b id="qoffn">${qDl.done} of ${qDl.total}</b> verses</p><p class="note">Keep the app open until it finishes.</p><div class="actions"><button class="btn ghost" data-qoffstop>Stop</button></div>`;
async function qOffline(){const s=qSur,rc=S.qn.s.rc,key=rc+':'+s,files=qWanted(s);
  if(!QN){toast('Downloading works in the Android app');return}
  qOffSheet('<p class="sub">Checking…</p>');
  if(qDl){qOffSet(qDl.key===key?qOffProg():'<p>Another surah is downloading. Try again when it finishes.</p><div class="actions"><button class="btn ghost" data-qoffstop>Stop it</button>'+qOffClose+'</div>');return}
  try{const have=await QN.offline({reciter:rc,files});
    if(have.saved===files.length){qOffSet(`<p>✓ Saved on this phone (${qMB(have.bytes)}). It plays without internet.</p><div class="actions"><button class="btn ghost" data-qoffdel>Delete</button>${qOffClose}</div>`);return}
    const{bytes}=await QN.size({reciter:rc,files});
    qOffSet(`<p>Download size: <b>${qMB(bytes)}</b>. Wi-Fi is best for large surahs.</p><div class="actions"><button class="btn" data-qoffget>Download</button>${have.saved?'<button class="btn ghost" data-qoffdel>Delete saved part</button>':''}${qOffClose}</div>`)}
  catch(e){qOffSet('<p>Could not check. Downloading needs internet.</p><div class="actions">'+qOffClose+'</div>')}}
async function qOffGet(){const s=qSur,rc=S.qn.s.rc,key=rc+':'+s,files=qWanted(s),name=QD.m[s-1][1];if(qDl||!QN)return;
  qDl={key,done:0,total:files.length};qOffSet(qOffProg());
  try{await QN.download({reciter:rc,files,key});toast(name+' saved for offline listening');if($('qoffn'))shClose()}
  catch(e){if(!/cancel/i.test(e&&e.message||'')){toast('Download stopped. Check your internet and try again.');if($('qoffn'))shClose()}}
  qDl=null}
/* Bismillah is shared by all surahs, so it stays */
function qOffDel(){const s=qSur,files=qFiles(s);if(!QN||!confirm('Delete the saved recitation of this surah?'))return;QN.removeOffline({reciter:S.qn.s.rc,files}).then(()=>{shClose();toast('Deleted')}).catch(()=>toast('Could not delete'))}
if(QN)QN.addListener('download',e=>{if(!qDl||e.key!==qDl.key)return;qDl.done=e.done;const n=$('qoffn');if(n)n.textContent=e.done+' of '+e.total});
