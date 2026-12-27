/* v1.10: worldwide location picker (GeoNames cities15000, CC BY 4.0), city time zones, prayer marking locks */
let PL=null,plL=null,plErr=false,plCC='',plQ='';
const plReg=c=>PL.r[c[4]]||'';
function plLoad(){if(PL)return Promise.resolve(PL);return plL||(plL=fetch('geo/cities.json').then(r=>r.json()).then(j=>(PL=j)).catch(e=>{plL=null;plErr=true;throw e}))}
const hasLoc=()=>S.city==='gps'?!!S.geo:!!S.city;
const plFold=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase();
const tzFmt={};
/* hours ahead of UTC in an IANA time zone on a given day */
function tzOff(tz,y,m,d){const f=tzFmt[tz]||(tzFmt[tz]=new Intl.DateTimeFormat('en-US',{timeZone:tz,hourCycle:'h23',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',minute:'numeric'}));
  const t=Date.UTC(y,m-1,d,12),p={};f.formatToParts(new Date(t)).forEach(x=>p[x.type]=+x.value);return (Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute)-t)/36e5}
const tzOk=tz=>{try{new Intl.DateTimeFormat('en-US',{timeZone:tz});return true}catch(e){return false}};
function plSet(city,geo){S.city=city;if(geo)S.geo=geo;S.cityInit=true;for(const x in ptCache)delete ptCache[x];plQ='';save();plRedraw();try{scheduleAll()}catch(e){}toast('Prayer times: '+getLoc().n)}
function plRedraw(){render();if($('onb'))onbDraw()}
/* the chosen location, shown in Settings; the only way to set it is GPS */
function plHTML(){if($('onb')||!hasLoc())return '';const g=S.city==='gps'&&S.geo;
  return `<p class="plcur">📍 <b>${esc(getLoc().n)}</b>${g&&g.reg?', '+esc(g.reg):''}${g&&g.cc?', '+esc((PL&&PL.n[g.cc])||g.cc):''}</p>`}
/* follow the user to another city: a quiet check each time the app is opened (never picks up a hand-chosen city) */
let plAt=0,plNo=false;
async function plAuto(){if(plNo||$('onb')||!navigator.geolocation||!(S.city==='gps'&&S.geo||S.city==='chemnitz')||Date.now()-plAt<6e5)return;
  if(!CAP){try{if((await navigator.permissions.query({name:'geolocation'})).state!=='granted')return}catch(e){return}}
  plAt=Date.now();
  navigator.geolocation.getCurrentPosition(p=>plMoved(+p.coords.latitude.toFixed(3),+p.coords.longitude.toFixed(3)),e=>{if(e&&e.code===1)plNo=true},{enableHighAccuracy:false,timeout:15000,maximumAge:3e5})}
/* 30 km is enough to change the times by a minute or so; less than that is the same city */
function plMoved(la,ln){const L=getLoc();if(Math.hypot(L.lat-la,(L.lng-ln)*Math.cos(la*RD))*111<30)return Promise.resolve(false);
  return plGeo(la,ln).then(()=>{toast(T('Location updated')+': '+getLoc().n);return true})}
setTimeout(plAuto,2500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)plAuto()});
/* after a GPS fix: name the point after the nearest listed city (times stay on the exact GPS point) */
function plGeo(la,ln){const near=(a,b)=>Math.hypot(a-la,(b-ln)*Math.cos(la*RD))*111;
  if(near(50.836,12.929)<15){plSet('chemnitz');return Promise.resolve()}
  return plLoad().then(()=>{let best=null,bd=40;for(const cc in PL.c)for(const c of PL.c[cc]){if(Math.abs(c[1]-la)>.5)continue;const d=near(c[1],c[2]);if(d<bd){bd=d;best=[cc,c]}}
    plSet('gps',{lat:la,lng:ln,...(best?{n:best[1][0],cc:best[0]}:{})})},()=>plSet('gps',{lat:la,lng:ln}))}
/* a prayer can't be marked before its time starts; future days can't be marked at all */
const lockedP=(k,i)=>k>today()||hasLoc()&&Date.now()<windows(k)[P[i].k][0];
const allOpen=k=>k<=today()&&(!hasLoc()||Date.now()>=windows(k).isha[0]);
let lockSig='';
setInterval(()=>{if(view!=='today'||cur!==today()||$('gsh')||$('onb'))return;const s=act().map(p=>lockedP(cur,p.i)?1:0).join('')+allOpen(cur);if(lockSig&&s!==lockSig){lockSig=s;render()}else lockSig=s},5000);
/* one time: remove marks made (before this version) on prayers of today that have not started */
function fixEarly(){if(localStorage.getItem('fx-early')||!hasLoc())return;const t=today();let n=0;act().forEach(p=>{if(st(t,p.i)!=='-'&&lockedP(t,p.i)){setSt(t,p.i,'-');n++}});localStorage.setItem('fx-early','1');if(n){save();render()}}
setTimeout(()=>{try{fixEarly()}catch(e){console.error('fixEarly',e)}},1500);
