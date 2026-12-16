/* v1.11: recitation that keeps playing with the screen off (Android QuranService). In a browser QN is null. */
const QN=window.Capacitor&&Capacitor.isPluginAvailable&&Capacitor.isPluginAvailable('Quran')?capacitorExports.registerPlugin('Quran'):null;
let qnItems=[];
const qOn=()=>!!qPlay&&(QN?qPlay.on:!!qAud&&!qAud.paused);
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
