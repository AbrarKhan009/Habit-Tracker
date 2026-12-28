/* prayer-times: see README, 'Project structure' */
const CITIES=[['arnstadt','Arnstadt',50.835,10.946],['erfurt','Erfurt',50.978,11.029],['chemnitz','Chemnitz',50.833,12.921],['leipzig','Leipzig',51.340,12.375],['dresden','Dresden',51.050,13.738],['berlin','Berlin',52.520,13.405],['frankfurt','Frankfurt',50.110,8.682],['munich','Munich',48.137,11.575],['hamburg','Hamburg',53.551,9.994],['cologne','Cologne',50.938,6.960],['karachi','Karachi (PK time)',24.861,67.010,5]];
const getLoc=()=>{if(S.city==='gps'&&S.geo)return{n:S.geo.n||'My location',lat:S.geo.lat,lng:S.geo.lng,tz:S.geo.tz};const c=CITIES.find(x=>x[0]===S.city);return c?{n:c[1],lat:c[2],lng:c[3],tz:c[4]}:{n:'Choose your location',lat:0,lng:0}};
const RD=Math.PI/180,sn=x=>Math.sin(x*RD),cs=x=>Math.cos(x*RD),tn=x=>Math.tan(x*RD),fx=(a,b)=>((a%b)+b)%b;
function jdate(y,m,d){if(m<=2){y--;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sunPos(j){const D=j-2451545,g=fx(357.529+.98560028*D,360),q=fx(280.459+.98564736*D,360),L=fx(q+1.915*sn(g)+.02*sn(2*g),360),e=23.439-.00000036*D,RA=fx(Math.atan2(cs(e)*sn(L),cs(L))/RD/15,24),dec=Math.asin(sn(e)*sn(L))/RD;return{dec,eq:fx(q/15-RA+12,24)-12}}
const ptCache={},MQ=()=>(S.mosq&&S.city==='chemnitz'),CMD=()=>cmId()==='custom'?['Custom angles',S.cang.f,S.cang.im?-S.cang.im:S.cang.i]:CM[cmId()]||CM.karachi,cmName=k=>k==='custom'?'Custom angles':CM[k][0],FA=()=>MQ()?18:CMD()[1],IA=()=>MQ()?16:CMD()[2],HA=()=>S.asrH&&!MQ();
const CM={karachi:['University of Islamic Sciences, Karachi',18,18],mwl:['Muslim World League (MWL)',18,17],isna:['North America (ISNA)',15,15],uqu:['Umm Al-Qura, Makkah',18.5,-90],egas:['Egyptian General Authority of Survey',19.5,17.5],uoif:['Union of Islamic Organisations of France',12,12],muis:['Majlis Ugama Islam Singapura',20,18],kemenag:['Kemenag, Indonesia',20,18],jakim:['JAKIM, Malaysia',18,18],tunisia:['Tunisian Ministry of Religious Affairs',18,18],algeria:['Algerian Ministry of Religious Affairs',18,17],russia:['Spiritual Administration of Muslims of Russia',16,15],diyanet:['Diyanet İşleri Başkanlığı, Turkey',18,17]};
/* the method used in the country of the chosen location, known from its time zone */
const CMTZ={'Asia/Karachi':'karachi','Asia/Kolkata':'karachi','Asia/Calcutta':'karachi','Asia/Dhaka':'karachi','Asia/Kabul':'karachi','Asia/Kathmandu':'karachi','Asia/Riyadh':'uqu','Asia/Qatar':'uqu','Asia/Bahrain':'uqu','Africa/Cairo':'egas','Europe/Istanbul':'diyanet','Asia/Istanbul':'diyanet','Asia/Kuala_Lumpur':'jakim','Asia/Kuching':'jakim','Asia/Singapore':'muis','Asia/Jakarta':'kemenag','Asia/Pontianak':'kemenag','Asia/Makassar':'kemenag','Asia/Jayapura':'kemenag','Europe/Paris':'uoif','Europe/Moscow':'russia','Africa/Tunis':'tunisia','Africa/Algiers':'algeria'};
function cmFor(tz){if(typeof tz!=='string')tz=Intl.DateTimeFormat().resolvedOptions().timeZone||'';return CMTZ[tz]||(tz.startsWith('America/')?'isna':'mwl')}
const cmId=()=>S.cmAuto?cmFor(getLoc().tz):S.cm;
/* the user's own minutes added to each prayer, to match the local mosque */
const ADJ=[['fajr','Fajr'],['dhuhr','Dhuhr'],['asr','Asr'],['maghrib','Maghrib'],['isha','Isha']];
function adjSel(){return `<div class="adj"><b>Match your mosque</b><p class="note">Add or take away minutes for each prayer.</p>${ADJ.map(([k,n])=>{const v=S.adj[k]||0;return `<div class="adjr"><span>${n}</span><button class="ib" data-adj="${k}" data-by="-1" aria-label="One minute earlier">−</button><b>${v>0?'+':''}${v} min</b><button class="ib" data-adj="${k}" data-by="1" aria-label="One minute later">+</button></div>`}).join('')}</div>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-adj]');if(!b)return;const k=b.dataset.adj;S.adj[k]=Math.max(-30,Math.min(30,(S.adj[k]||0)+ +b.dataset.by));for(const x in ptCache)delete ptCache[x];save();render();resched()});
/* Match my mosque: try every method with both Asr rules against the times on the mosque's board, keep the closest,
   and turn what is left over into minute adjustments. Start (azan) times only: jamaat times follow no formula. */
let mmOpen=false,mmIn={},mmRes=null;
const MMK=['fajr','dhuhr','asr','maghrib','isha'];
function mmMatch(want){const old=[S.cm,S.cmAuto,S.asrH,S.adj,S.mosq],cur=cmId();let best=null;
  S.cmAuto=false;S.adj={};S.mosq=false;
  for(const cm of [cur,...Object.keys(CM).filter(k=>k!==cur)])for(const asrH of [old[2],!old[2]]){S.cm=cm;S.asrH=asrH;const W=windows(today()),d={};
    let sum=0,max=0;for(const k of MMK){const[h,m]=want[k].split(':').map(Number),x=fx(h*60+m-Math.round(W[k][2]*60)+720,1440)-720;d[k]=x;sum+=Math.abs(x);max=Math.max(max,Math.abs(x))}
    if(!best||sum<best.sum)best={cm,asrH,d,sum,max}}
  [S.cm,S.cmAuto,S.asrH,S.adj,S.mosq]=old;return best}
function mmApply(r){if(!S.mm)S.mm={cm:S.cm,cmAuto:S.cmAuto,asrH:S.asrH,adj:{...S.adj},mosq:S.mosq};
  S.cm=r.cm;S.cmAuto=false;S.asrH=r.asrH;S.mosq=false;S.adj={};for(const k of MMK)if(r.d[k])S.adj[k]=r.d[k]}
function mmUndo(){const o=S.mm;if(!o)return;S.cm=o.cm;S.cmAuto=o.cmAuto;S.asrH=o.asrH;S.adj={...o.adj};S.mosq=o.mosq;S.mm=null}
function mmSel(){const names=Object.fromEntries(ADJ);
  if(!mmOpen)return `<div class="mm"><button class="btn ghost" style="width:100%" data-mm="open">🕌 Match my mosque timings</button>${S.mm?'<button class="btn ghost" style="width:100%" data-mm="undo">Undo mosque match</button>':''}</div>`;
  const res=!mmRes?'':mmRes.max>30?'<p class="note badt">These times are very far from any method. Check that each time and your location are right.</p>':
    `<div class="mmres"><b>${cmName(mmRes.cm)}</b><small>${mmRes.asrH?'Hanafi (later Asr)':'Shafi / Maliki / Hanbali'}</small>${MMK.map(k=>`<p><span>${names[k]}</span><b>${mmRes.d[k]>0?'+':''}${mmRes.d[k]} min</b></p>`).join('')}<button class="btn" style="width:100%" data-mm="apply">Use this</button></div>`;
  return `<div class="mm"><b>Match my mosque timings</b><p class="note">Enter today’s waqt start times from a printed timetable, not the jamaat times on the mosque clock.</p>${ADJ.map(([k,n])=>`<label class="mmr"><span>${n}</span><input type="time" data-mmt="${k}" value="${mmIn[k]||''}"></label>`).join('')}
  <div class="actions"><button class="btn" data-mm="find">Find the match</button><button class="btn ghost" data-mm="close">Cancel</button></div>${res}</div>`}
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.mmt;if(k){mmIn[k]=e.target.value;mmRes=null}});
document.addEventListener('click',e=>{const b=e.target.closest('[data-mm]');if(!b)return;const a=b.dataset.mm;
  if(a==='open'){if(!hasLoc()){toast('Choose your location first');return}mmOpen=true;mmRes=null}
  else if(a==='close'){mmOpen=false;mmRes=null}
  else if(a==='find'){if(!MMK.every(k=>/^\d{2}:\d{2}$/.test(mmIn[k]||''))){toast('Enter all five times');return}mmRes=mmMatch(mmIn)}
  else{if(a==='apply'&&mmRes){mmApply(mmRes);mmOpen=false;mmRes=null;toast('Prayer times matched to your mosque')}else if(a==='undo')mmUndo();for(const x in ptCache)delete ptCache[x];save();resched()}
  render()});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.hj!==undefined){S.hj=+e.target.value;save();render()}});
const hjSel=()=>`<label class="mmr hjr"><span>Islamic date</span><select data-hj>${[-2,-1,0,1,2].map(n=>`<option value="${n}"${(S.hj||0)===n?' selected':''}>${n>0?'+'+n:n}</option>`).join('')}</select></label><p class="note">Moon sighting can differ by a day. Change this if the date is not right.</p>`;
const cmSub=k=>{const m=CM[k];return 'Fajr '+m[1]+'°, Isha '+(m[2]<0?(-m[2])+' min after sunset':m[2]+'°')};
/* the user's own angles; Isha can instead be a fixed number of minutes after sunset */
const cangNum=(v,lo,hi,d)=>{const x=parseFloat(v);return isFinite(x)?Math.round(Math.max(lo,Math.min(hi,x))*10)/10:d};
function cangSel(){const c=S.cang,num=(k,n,v,lo,hi,step)=>`<label class="mmr"><span>${n}</span><input type="number" inputmode="decimal" data-cang="${k}" min="${lo}" max="${hi}" step="${step}" value="${v}"></label>`;
  return `<div class="mm cang">${num('f','Fajr angle',c.f,9,22,.5)}<label class="mmr"><span>Isha by</span><select data-cang="mode"><option value="a"${c.im?'':' selected'}>Angle</option><option value="m"${c.im?' selected':''}>Minutes after sunset</option></select></label>${c.im?num('im','Isha minutes',c.im,60,120,1):num('i','Isha angle',c.i,9,22,.5)}<p class="note">Angles from 9° to 22°, or 60 to 120 minutes.</p></div>`}
document.addEventListener('change',e=>{const k=e.target.dataset&&e.target.dataset.cang,v=e.target.value,c=S.cang;if(!k)return;
  if(k==='mode')c.im=v==='m'?90:0;else if(k==='im')c.im=Math.round(cangNum(v,60,120,90));else c[k]=cangNum(v,9,22,18);
  for(const x in ptCache)delete ptCache[x];save();render();resched()});
function methSel(){return `<label class="f">Juristic method (Asr time)<select data-jur><option value="h" ${S.asrH?'selected':''}>Hanafi (later Asr)</option><option value="s" ${S.asrH?'':'selected'}>Shafi / Maliki / Hanbali</option></select></label><label class="f">Calculation method<select data-cm><option value="auto" ${S.cmAuto?'selected':''}>Automatic (by your country)</option>${Object.keys(CM).map(k=>`<option value="${k}" ${!S.cmAuto&&S.cm===k?'selected':''}>${CM[k][0]} — ${cmSub(k)}</option>`).join('')}<option value="custom" ${!S.cmAuto&&S.cm==='custom'?'selected':''}>Custom angles (set your own)</option></select></label>${!S.cmAuto&&S.cm==='custom'?cangSel():''}`}
function ptimes(k){const L=getLoc(),key=k+S.city+(S.city==='gps'&&S.geo?S.geo.lat+','+S.geo.lng+S.geo.tz:'')+S.asrH+cmId()+JSON.stringify([S.adj,S.cang])+MQ();if(ptCache[key])return ptCache[key];
  const[y,m,d]=k.split('-').map(Number),tz=typeof L.tz==='number'?L.tz:L.tz?tzOff(L.tz,y,m,d):-new Date(y,m-1,d,12).getTimezoneOffset()/60,j=jdate(y,m,d)-L.lng/360,lat=Math.max(-65,Math.min(65,L.lat));/* beyond 65° the sun may not rise or set */
  const ang=(a,t,ccw)=>{const{dec,eq}=sunPos(j+t/24),v=(-sn(a)-sn(dec)*sn(lat))/(cs(dec)*cs(lat));if(Math.abs(v)>1)return NaN;const h=Math.acos(v)/RD/15;return ccw?12-eq-h:12-eq+h};
  const asr=f=>{const{dec}=sunPos(j+13/24);return ang(-Math.atan(1/(f+tn(Math.abs(lat-dec))))/RD,13,false)};
  const IV=IA(),T={fajr:ang(FA(),5,true),sunrise:ang(.833,6,true),dhuhr:12-sunPos(j+.5).eq+(MQ()?5:2)/60,asr:MQ()?asr(1)+5/60:asr(S.asrH?2:1),asr2:asr(2),asr1:asr(1),sunset:ang(.833,18,false),isha:IV<0?0:ang(IV,18,false)};if(IV<0)T.isha=T.sunset-IV/60;
  const night=24-(T.sunset-T.sunrise);
  /* summer fallback: Takaful Mosque uses 22% / 20% of the night (fitted to its 2026 timetable) */
  const rf=MQ()?.22:FA()/60,ri=MQ()?.20:IV<0?1:IV/60;
  if(isNaN(T.fajr)||T.sunrise-T.fajr>rf*night)T.fajr=T.sunrise-rf*night;
  if(isNaN(T.isha)||T.isha-T.sunset>ri*night)T.isha=T.sunset+ri*night;
  /* Turkey’s official timetable keeps its own margins (Diyanet “temkin” minutes) */
  if(cmId()==='diyanet'){T.sunrise-=7/60;T.dhuhr+=3/60;for(const x of ['asr','asr1','asr2'])T[x]+=4/60;T.sunset+=7/60}
  const A=S.adj;for(const[n,k]of[['fajr','fajr'],['dhuhr','dhuhr'],['asr','asr'],['asr1','asr'],['asr2','asr'],['sunset','maghrib'],['isha','isha']])T[n]+=(A[k]||0)/60;
  const off=tz-L.lng/15,base=Date.UTC(y,m-1,d),H={},M={};
  for(const n in T){H[n]=T[n]+off;M[n]=base+(H[n]-tz)*36e5}
  return ptCache[key]={h:H,ms:M}}
const fmtH=h=>{h=fx(h,24);let hh=Math.floor(h),mm=Math.round((h-hh)*60);if(mm===60){mm=0;hh=(hh+1)%24}return (hh%12||12)+':'+String(mm).padStart(2,'0')+' '+(hh<12?'AM':'PM')};
function windows(k){const a=ptimes(k),b=ptimes(addDays(k,1)),mid=(a.ms.sunset+b.ms.fajr)/2,midH=a.h.sunset+(b.h.fajr+24-a.h.sunset)/2;
  const sf=S.safe?1:0,fe=MQ()?8:8*sf,ms=MQ()?8:0;
  const W={fajr:[a.ms.fajr,a.ms.sunrise-fe*6e4,a.h.fajr,a.h.sunrise-fe/60],dhuhr:[a.ms.dhuhr,a.ms.asr,a.h.dhuhr,a.h.asr],dsafe:[a.ms.asr1,a.h.asr1],asr:[a.ms.asr,a.ms.sunset,a.h.asr,a.h.sunset],maghrib:[a.ms.sunset+ms*6e4,a.ms.isha,a.h.sunset+ms/60,a.h.isha],isha:[a.ms.isha,b.ms.fajr,a.h.isha,b.h.fajr]};
  W.witr=W.isha;W.mid=midH;return W}
const dur=ms=>{const m=Math.max(0,Math.round(ms/6e4)),h=Math.floor(m/60);return h?`${h}h ${m%60}m`:`${m} min`};
function nowLine(){const now=Date.now(),W=windows(today()),ps=act().filter(p=>p.k!=='witr');
  const cur_=ps.find(p=>now>=W[p.k][0]&&now<W[p.k][1]);
  if(cur_&&cur_.k==='dhuhr'&&HA()&&st(today(),cur_.i)!=='p'){const w=W.dhuhr,sf=W.dsafe;return now<sf[0]?{k:'dhuhr',t:`Dhuhr time now — pray before ${fmtH(sf[1])} to be safe (${dur(sf[0]-now)} left) · Hanafi until ${fmtH(w[3])}`,urgent:sf[0]-now<30*6e4}:{k:'dhuhr',t:`Pray Dhuhr now — safe time passed at ${fmtH(sf[1])}, Hanafi time ends in ${dur(w[1]-now)} (${fmtH(w[3])})`,urgent:true}}
  if(cur_){const w=W[cur_.k],s=st(today(),cur_.i);return {k:cur_.k,t:s==='p'?`${cur_.n} prayed ✓ — ${cur_.n} time ends at ${fmtH(w[3])}`:`${cur_.n} time now — becomes qaza in ${dur(w[1]-now)} (at ${fmtH(w[3])})`,urgent:s!=='p'&&w[1]-now<30*6e4}}
  const yW=windows(addDays(today(),-1));if(now>=yW.isha[0]&&now<yW.isha[1]){const s=st(addDays(today(),-1),4);return{k:'isha-y',t:s==='p'?`Next: Fajr at ${fmtH(W.fajr[2])} (in ${dur(W.fajr[0]-now)})`:`Last night’s Isha ends in ${dur(yW.isha[1]-now)} (at ${fmtH(yW.isha[3])})`,urgent:false}}
  const nx=ps.map(p=>({p,t:W[p.k][0]})).filter(x=>x.t>now).sort((a,b)=>a.t-b.t)[0];
  return nx?{k:'',t:`No prayer time now. Next: ${nx.p.n} at ${fmtH(W[nx.p.k][2])} (in ${dur(nx.t-now)})`,urgent:false}:{k:'',t:'',urgent:false}}
setInterval(()=>{if(view!=='today'||cur!==today())return;const e=$('nowb');if(!e)return;const n=nowLine();e.querySelector('span').textContent=n.t;e.classList.toggle('urg',n.urgent)},20000);
