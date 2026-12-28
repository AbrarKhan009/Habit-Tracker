/* Anonymous usage counting with GoatCounter: a plain image request, no cookies, nothing personal.
   Dashboard: https://habittracker.goatcounter.com. The switch in Settings stops this and countMe() in account.js.
   What has been sent is remembered per phone (not in S, which is synced to other phones). */
const GC='https://habittracker.goatcounter.com/count',GCK='azan-gc',GCOFF='azan-stats-off';
function statsOff(){try{return localStorage.getItem(GCOFF)==='1'}catch(e){return true}}
function track(path,title,done){try{
  // A browser on this computer is development, never counted.
  if(statsOff()||!navigator.onLine||(!CAP&&/^(localhost|127\.0\.0\.1|\[::1\])?$/.test(location.hostname)))return;
  const i=new Image();i.referrerPolicy='no-referrer';if(done)i.onload=done;
  i.src=`${GC}?p=${encodeURIComponent('/'+(CAP?'android':'web')+'/'+path)}&t=${encodeURIComponent(title)}&e=true&rnd=${Math.random().toString(36).slice(2)}`;return true}catch(e){}}
function gcRead(){try{return JSON.parse(localStorage.getItem(GCK))||{}}catch(e){return {}}}
const gcBusy={};
// Sends once per value of key; remembered only after the request succeeded, so an offline phone tries again.
function gcOnce(key,val,path,title){if(gcRead()[key]===val||gcBusy[key])return;
  // Busy only if a request really went out (not when switched off or offline).
  if(!track(path,title,()=>{try{const c=gcRead();c[key]=val;localStorage.setItem(GCK,JSON.stringify(c))}catch(e){}}))return;
  gcBusy[key]=1;setTimeout(()=>delete gcBusy[key],15000)}
function gcOpen(){try{const d=today();gcOnce('i',1,'install','Install');gcOnce('d',d,'daily-open','Daily open');gcOnce('c',d+'-'+APPCODE,'content-v'+APPCODE,'App version '+APPCODE)}catch(e){}}
function setStats(on){try{on?localStorage.removeItem(GCOFF):localStorage.setItem(GCOFF,'1')}catch(e){}if(on){gcOpen();countMe()}}
setTimeout(gcOpen,5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)gcOpen()});
