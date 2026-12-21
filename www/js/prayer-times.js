/* prayer-times: see README, 'Project structure' */
const CITIES=[['arnstadt','Arnstadt',50.835,10.946],['erfurt','Erfurt',50.978,11.029],['chemnitz','Chemnitz',50.833,12.921],['leipzig','Leipzig',51.340,12.375],['dresden','Dresden',51.050,13.738],['berlin','Berlin',52.520,13.405],['frankfurt','Frankfurt',50.110,8.682],['munich','Munich',48.137,11.575],['hamburg','Hamburg',53.551,9.994],['cologne','Cologne',50.938,6.960],['karachi','Karachi (PK time)',24.861,67.010,5]];
const getLoc=()=>{if(S.city==='gps'&&S.geo)return{n:S.geo.n||'My location',lat:S.geo.lat,lng:S.geo.lng,tz:S.geo.tz};const c=CITIES.find(x=>x[0]===S.city);return c?{n:c[1],lat:c[2],lng:c[3],tz:c[4]}:{n:'Choose your location',lat:0,lng:0}};
const RD=Math.PI/180,sn=x=>Math.sin(x*RD),cs=x=>Math.cos(x*RD),tn=x=>Math.tan(x*RD),fx=(a,b)=>((a%b)+b)%b;
function jdate(y,m,d){if(m<=2){y--;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sunPos(j){const D=j-2451545,g=fx(357.529+.98560028*D,360),q=fx(280.459+.98564736*D,360),L=fx(q+1.915*sn(g)+.02*sn(2*g),360),e=23.439-.00000036*D,RA=fx(Math.atan2(cs(e)*sn(L),cs(L))/RD/15,24),dec=Math.asin(sn(e)*sn(L))/RD;return{dec,eq:fx(q/15-RA+12,24)-12}}
const ptCache={},MQ=()=>(S.mosq&&S.city==='chemnitz'),CMD=()=>CM[S.cm]||CM.karachi,FA=()=>MQ()?18:CMD()[1],IA=()=>MQ()?16:CMD()[2],HA=()=>S.asrH&&!MQ();
const CM={karachi:['University of Islamic Sciences, Karachi',18,18],mwl:['Muslim World League (MWL)',18,17],isna:['North America (ISNA)',15,15],uqu:['Umm Al-Qura, Makkah',18.5,-90],egas:['Egyptian General Authority of Survey',19.5,17.5],uoif:['Union of Islamic Organisations of France',12,12],muis:['Majlis Ugama Islam Singapura',20,18],kemenag:['Kemenag, Indonesia',20,18],jakim:['JAKIM, Malaysia',18,18],tunisia:['Tunisian Ministry of Religious Affairs',18,18],algeria:['Algerian Ministry of Religious Affairs',18,17],russia:['Spiritual Administration of Muslims of Russia',16,15],diyanet:['Diyanet İşleri Başkanlığı, Turkey',18,17]};
const cmSub=k=>{const m=CM[k];return 'Fajr '+m[1]+'°, Isha '+(m[2]<0?(-m[2])+' min after sunset':m[2]+'°')};
function methSel(){return `<label class="f">Juristic method (Asr time)<select data-jur><option value="h" ${S.asrH?'selected':''}>Hanafi (later Asr)</option><option value="s" ${S.asrH?'':'selected'}>Shafi / Maliki / Hanbali</option></select></label><label class="f">Calculation method<select data-cm>${Object.keys(CM).map(k=>`<option value="${k}" ${S.cm===k?'selected':''}>${CM[k][0]} — ${cmSub(k)}</option>`).join('')}</select></label>`}
function ptimes(k){const L=getLoc(),key=k+S.city+(S.city==='gps'&&S.geo?S.geo.lat+','+S.geo.lng+S.geo.tz:'')+S.asrH+S.cm+MQ();if(ptCache[key])return ptCache[key];
  const[y,m,d]=k.split('-').map(Number),tz=typeof L.tz==='number'?L.tz:L.tz?tzOff(L.tz,y,m,d):-new Date(y,m-1,d,12).getTimezoneOffset()/60,j=jdate(y,m,d)-L.lng/360,lat=Math.max(-65,Math.min(65,L.lat));/* beyond 65° the sun may not rise or set */
  const ang=(a,t,ccw)=>{const{dec,eq}=sunPos(j+t/24),v=(-sn(a)-sn(dec)*sn(lat))/(cs(dec)*cs(lat));if(Math.abs(v)>1)return NaN;const h=Math.acos(v)/RD/15;return ccw?12-eq-h:12-eq+h};
  const asr=f=>{const{dec}=sunPos(j+13/24);return ang(-Math.atan(1/(f+tn(Math.abs(lat-dec))))/RD,13,false)};
  const IV=IA(),T={fajr:ang(FA(),5,true),sunrise:ang(.833,6,true),dhuhr:12-sunPos(j+.5).eq+(MQ()?5:2)/60,asr:MQ()?asr(1)+5/60:asr(S.asrH?2:1),asr2:asr(2),asr1:asr(1),sunset:ang(.833,18,false),isha:IV<0?0:ang(IV,18,false)};if(IV<0)T.isha=T.sunset-IV/60;
  const night=24-(T.sunset-T.sunrise);
  /* summer fallback: Takaful Mosque uses 22% / 20% of the night (fitted to its 2026 timetable) */
  const rf=MQ()?.22:FA()/60,ri=MQ()?.20:IV<0?1:IV/60;
  if(isNaN(T.fajr)||T.sunrise-T.fajr>rf*night)T.fajr=T.sunrise-rf*night;
  if(isNaN(T.isha)||T.isha-T.sunset>ri*night)T.isha=T.sunset+ri*night;
  const off=tz-L.lng/15,base=Date.UTC(y,m-1,d),H={},M={};
  for(const n in T){H[n]=T[n]+off;M[n]=base+(H[n]-tz)*36e5}
  return ptCache[key]={h:H,ms:M}}
const fmtH=h=>{h=fx(h,24);let hh=Math.floor(h),mm=Math.round((h-hh)*60);if(mm===60){mm=0;hh=(hh+1)%24}return (hh%12||12)+':'+String(mm).padStart(2,'0')+' '+(hh<12?'AM':'PM')};
function windows(k){const a=ptimes(k),b=ptimes(addDays(k,1)),mid=(a.ms.sunset+b.ms.fajr)/2,midH=a.h.sunset+(b.h.fajr+24-a.h.sunset)/2;
  const sf=S.safe?1:0,fe=MQ()?8:8*sf,ms=MQ()?8:5*sf;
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
