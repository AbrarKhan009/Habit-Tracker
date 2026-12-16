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
function plPick(cc,i){const c=PL&&PL.c[cc]&&PL.c[cc][i];if(!c)return;plCC=cc;
  if(cc==='DE'&&c[0]==='Chemnitz')plSet('chemnitz');else plSet('gps',{lat:c[1],lng:c[2],n:c[0],cc,reg:plReg(c),tz:PL.tz[c[3]]})}
function plRedraw(){render();if($('onb'))onbDraw()}
/* cities are stored biggest first, so the index is the population rank */
const plBtn=(cc,i,land)=>{const c=PL.c[cc][i],r=plReg(c),dup=PL.c[cc].some((x,j)=>j!==i&&x[0]===c[0]);return `<button data-plp="${cc}:${i}"><b>${esc(c[0])}${dup&&r?', '+esc(r):''}</b><small>${esc([r,land?PL.n[cc]:''].filter(Boolean).join(' · '))}</small></button>`};
let plSorted={};
function plAZ(cc){return plSorted[cc]||(plSorted[cc]=PL.c[cc].map((c,i)=>i).sort((a,b)=>PL.c[cc][a][0].localeCompare(PL.c[cc][b][0])))}
function plRows(){if(!PL)return '';const q=plFold(plQ.trim()),hit=[];
  if(!q){if(!plCC)return '';return `<p class="plh">Major cities</p>${PL.c[plCC].slice(0,10).map((c,i)=>plBtn(plCC,i)).join('')}<p class="plh">All cities A–Z</p>${plAZ(plCC).map(i=>plBtn(plCC,i)).join('')}`}
  for(const cc in (plCC?{[plCC]:1}:PL.c)){const land=!plCC&&q.length>2&&plFold(PL.n[cc]).startsWith(q);PL.c[cc].forEach((c,i)=>{const a=plFold(c[0]),b=c[5]?plFold(c[5]):'';const r=a.startsWith(q)||b.startsWith(q)?0:land?1:a.includes(q)||b.includes(q)?2:9;if(r<9)hit.push([r,i,cc,a===q||b===q?0:1])})}
  /* starts-with first, biggest first; without a country an exact name wins */
  hit.sort((x,y)=>x[0]-y[0]||(plCC?0:x[3]-y[3])||x[1]-y[1]);
  return hit.slice(0,60).map(h=>plBtn(h[2],h[1],!plCC)).join('')||'<p class="note">No match. Try another spelling.</p>'}
function plHTML(){
  if(!PL){plLoad().then(plRedraw,plRedraw);return `<p class="note">${plErr?'Could not load the city list.':'Loading the city list…'}</p>`}
  const g=S.city==='gps'&&S.geo;
  const cur_=hasLoc()?`<p class="plcur">📍 <b>${esc(getLoc().n)}</b>${g&&g.reg?', '+esc(g.reg):''}${g&&g.cc?', '+esc(PL.n[g.cc]||g.cc):''}</p>`:'<p class="plcur none">No location chosen yet</p>';
  const lands=Object.keys(PL.c).sort((a,b)=>PL.n[a].localeCompare(PL.n[b]));
  return `${cur_}<label class="f">Country<select id="plcc"><option value="">All countries</option>${lands.map(k=>`<option value="${k}" ${k===plCC?'selected':''}>${esc(PL.n[k])}</option>`).join('')}</select></label>
  <label class="f">City<input id="plq" type="search" placeholder="${plCC?'Type to search this country':'Type a city or country'}" value="${esc(plQ)}" autocomplete="off"></label><div id="plr" class="plr">${plRows()}</div>`}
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
document.addEventListener('input',e=>{if(e.target.id==='plq'){plQ=e.target.value;const l=$('plr');if(l)l.innerHTML=plRows()}});
document.addEventListener('change',e=>{if(e.target.id!=='plcc')return;plCC=e.target.value;plQ='';
  /* during setup a new country means: nothing is chosen until a city is tapped */
  if($('onb')&&plCC&&hasLoc()&&!(S.city==='gps'&&S.geo&&S.geo.cc===plCC)){S.city='';for(const x in ptCache)delete ptCache[x];save()}
  plRedraw()});
