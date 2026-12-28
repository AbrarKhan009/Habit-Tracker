/* state: see README, 'Project structure' */
const APPV='1.22.0',APPCODE=60,UPD_BASE='https://abrarkhan009.github.io/Habit-Tracker/',UPD_URL=UPD_BASE+'version.json';
const P=[{k:'fajr',n:'Fajr',a:'الفجر'},{k:'dhuhr',n:'Dhuhr',a:'الظهر'},{k:'asr',n:'Asr',a:'العصر'},{k:'maghrib',n:'Maghrib',a:'المغرب'},{k:'isha',n:'Isha',a:'العشاء'},{k:'witr',n:'Witr',a:'الوتر'}];
const LS='qaza-tracker-v1',MON=['January','February','March','April','May','June','July','August','September','October','November','December'];
const DHX=[{id:'dk1',n:'Strengthen your Imaan',t:3,a:'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ نَبِيًّا',l:'Raditu billahi rabban, wa bil-islami dinan, wa bi-Muhammadin nabiyya',tr:'I am pleased with Allah as my Lord, with Islam as my religion and with Muhammad ﷺ as my Prophet.'},
 {id:'dk2',n:'Reward of entire Quran',t:3,a:'قُلْ هُوَ اللَّهُ أَحَدٌ ۝ اللَّهُ الصَّمَدُ ۝ لَمْ يَلِدْ وَلَمْ يُولَدْ ۝ وَلَمْ يَكُن لَّهُ كُفُوًا أَحَدٌ',l:'Qul huwa Allahu ahad. Allahus-samad. Lam yalid wa lam yulad. Wa lam yakun lahu kufuwan ahad.',tr:'Surah Al-Ikhlas equals a third of the Quran; reciting it three times carries the reward of the whole Quran.'},
 {id:'dk3',n:'For repentance',t:3,a:'أَسْتَغْفِرُ اللَّهَ الَّذِي لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ',l:'Astaghfirullahal-ladhi la ilaha illa huwal-Hayyul-Qayyumu wa atubu ilayh',tr:'I seek forgiveness from Allah — there is no god but He, the Ever-Living, the Sustainer — and I turn to Him in repentance.'},
 {id:'dk4',n:'Protection from the Fire',t:3,a:'اللَّهُمَّ أَجِرْنِي مِنَ النَّارِ',l:'Allahumma ajirni minan-nar',tr:'O Allah, protect me from the Fire.'}];
const DEFH=()=>[{id:'qr',n:'Quran',m:0},...DHX.map(x=>({...x}))].map(h=>({...h,c:today()}));
const CHIPS=[['cv','Worked on CV'],['li','Updated LinkedIn'],['js','Searched jobs'],['ai','AI learning / project'],['lt','Wrote a cover letter']];
const zeros=()=>Object.fromEntries(P.map(p=>[p.k,0]));
const blank=()=>({v:1,ord:{tb:[],du:{},hid:null},wo:{},bdg:null,witr:true,alm:[],xc:[],days:{},backlog:zeros(),made:zeros(),sd:{},rt:{},sinInit:true,careerInit:true,goalV2:true,dhV1:true,dod:{},dc:{},mn:{show:false,on:false,len:6,cyc:28,p:[]},geo:null,asrH:true,cm:'karachi',cmAuto:true,cang:{f:18,i:18,im:0},adj:{},mm:null,theme:'light',mosq:true,city:'',cityInit:true,safe:true,exInit:true,xw:{},why:{},rev:{},sn:{},sx:{},rem:{on:true,start:true,warn:true,warnMin:30,nudge:false,mark:false,exOn:false,evOn:false,goals:false,week:false,v2:true,pm:{},ad:'athan',adf:'',t:{},ex:'09:00',ev:'21:30'},hab:DEFH(),hd:{},cl:{},ja:{},autoFrom:today(),autoTo:'',noAuto:false,tbd:{},tbFrom:today(),cols:[],dsv:[],rst:0,qrInit:true,qn:{l:'',b:[],s:{ur:true,en:true,fs:26,rc:'Alafasy_128kbps',ao:false,sp:1,mv:false,dk:false},g:1,pg:1},qp:{},tb:{i:'sb',t:33,tg:{},c:0,r:0,tot:{},td:{},dd:'',dn:0,v:true,an:true}});
const SEED={};
const seeded=()=>({...blank()});
const $=id=>document.getElementById(id);
const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
const today=()=>ymd(new Date());
const parse=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d)};
const addDays=(k,n)=>{const d=parse(k);d.setDate(d.getDate()+n);return ymd(d)};
const int=v=>{v=Math.floor(Number(v));return Number.isFinite(v)&&v>0?Math.min(v,999999):0};
const RC=[['Alafasy_128kbps','Mishary Rashid Alafasy','Alafasy'],['Abdul_Basit_Murattal_192kbps','Abdul Basit Abdus-Samad (Murattal)','Abdul Basit'],['Abdurrahmaan_As-Sudais_192kbps','Abdur-Rahman as-Sudais','Sudais'],['Abu_Bakr_Ash-Shaatree_128kbps','Abu Bakr al-Shatri','Shatri'],['Hani_Rifai_192kbps','Hani ar-Rifai','Rifai'],['Husary_128kbps','Mahmoud Khalil al-Husary','Husary'],['Minshawy_Murattal_128kbps','Mohamed Siddiq al-Minshawi (Murattal)','Minshawi'],['Saood_ash-Shuraym_128kbps','Saud ash-Shuraym','Shuraym']],RCI=Object.fromEntries(RC),RCS=Object.fromEntries(RC.map(r=>[r[0],r[2]]));
function clean(o){const s=blank();if(!o||typeof o!=='object')return s;s.witr=o.witr!==false;s.theme=['light','dark','auto'].includes(o.theme)?o.theme:'light';s.bdg=Array.isArray(o.bdg)?o.bdg.filter(x=>typeof x==='string'&&/^[ps]\d{1,5}$/.test(x)).slice(0,40):null;s.asrH=o.asrH!==false;s.cm=/^(karachi|mwl|isna|uqu|egas|uoif|muis|kemenag|jakim|tunisia|algeria|russia|diyanet)$/.test(o.cm)?o.cm:s.asrH?'karachi':'mwl';s.mosq=o.mosq!==false;s.safe=o.safe!==false;s.city=typeof o.city==='string'&&/^[a-z]{2,12}$/.test(o.city)?o.city:'';if(o.cityInit!==true)s.city='';
  if(o.geo&&typeof o.geo==='object'&&Number.isFinite(+o.geo.lat)&&Number.isFinite(+o.geo.lng)&&Math.abs(o.geo.lat)<=90&&Math.abs(o.geo.lng)<=180){const g=o.geo;s.geo={lat:+g.lat,lng:+g.lng};if(typeof g.n==='string'&&g.n)s.geo.n=g.n.slice(0,60);if(/^[A-Z]{2}$/.test(g.cc))s.geo.cc=g.cc;if(typeof g.reg==='string'&&g.reg)s.geo.reg=g.reg.slice(0,60);if(typeof g.tz==='string'&&/^[A-Za-z0-9_+\-\/]{1,40}$/.test(g.tz)&&tzOk(g.tz))s.geo.tz=g.tz}if(s.city==='gps'&&!s.geo)s.city='';
  if(o.mn&&typeof o.mn==='object'){const m=o.mn,dk=/^\d{4}-\d{2}-\d{2}$/;s.mn.show=m.show===true;s.mn.on=m.on===true;s.mn.len=Math.min(10,Math.max(3,int(m.len)||6));s.mn.cyc=Math.min(45,Math.max(21,int(m.cyc)||28));if(Array.isArray(m.p))s.mn.p=m.p.filter(x=>Array.isArray(x)&&dk.test(x[0])&&(x[1]===''||dk.test(x[1])&&x[1]>=x[0])).map(x=>[x[0],x[1]]).sort((a,b)=>a[0]<b[0]?-1:1).slice(-36);if(s.mn.on&&!s.mn.p.some(x=>!x[1]))s.mn.on=false}
  if(o.days&&typeof o.days==='object')for(const k in o.days){const v=o.days[k];if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&typeof v==='string'&&/^[pm-]{6}$/.test(v))s.days[k]=v}
  for(const p of P){s.backlog[p.k]=int(o.backlog&&o.backlog[p.k]);s.made[p.k]=int(o.made&&o.made[p.k])}
  if(o.sd&&typeof o.sd==='object')for(const k in o.sd)if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&(o.sd[k]==='c'||o.sd[k]==='r'))s.sd[k]=o.sd[k];
  if(o.sx&&typeof o.sx==='object')for(const k in o.sx)if(s.sd[k]==='r'){const n=int(o.sx[k]);if(n>1)s.sx[k]=Math.min(20,n)}
  if(o.rt&&typeof o.rt==='object')for(const k in o.rt){const t=Number(o.rt[k]);if(s.sd[k]==='r'&&Number.isFinite(t)&&t>0)s.rt[k]=t}
  if(o.sinInit!==true)Object.assign(s.sd,SEED);
  {const D=/^\d{4}-\d{2}-\d{2}$/,ID=/^t[a-z0-9]{1,10}$/,ST=/^[a-z]{3,8}$/,nm=v=>String(v||'').slice(0,30);
    s.trIntro=o.trIntro===true;s.trHide=o.trHide===true;if(+o.sinx>0)s.sinx=Math.floor(+o.sinx);s.trx=Array.isArray(o.trx)?o.trx.filter(x=>ID.test(x)).slice(-60):[];
    s.trm=o.trm&&ST.test(o.trm.t)?{n:nm(o.trm.n),t:o.trm.t}:null;
    s.tr=(Array.isArray(o.tr)?o.tr:[]).filter(x=>x&&ID.test(x.id)&&ST.test(x.t)&&!s.trx.includes(x.id)).slice(0,6).map(x=>{const r={id:x.id,n:nm(x.n),t:x.t,sd:{},rt:{},sx:{},sn:{}};
      for(const k in x.sd||{})if(D.test(k)&&(x.sd[k]==='c'||x.sd[k]==='r'))r.sd[k]=x.sd[k];
      for(const k in x.sx||{})if(r.sd[k]==='r'&&int(x.sx[k])>1)r.sx[k]=Math.min(20,int(x.sx[k]));
      for(const k in x.rt||{})if(r.sd[k]==='r'&&+x.rt[k]>0)r.rt[k]=+x.rt[k];
      for(const k in x.sn||{})if(D.test(k)&&typeof x.sn[k]==='string'&&x.sn[k].trim())r.sn[k]=x.sn[k].slice(0,400);return r})}
  if(Array.isArray(o.hab)){s.hab=o.hab.filter(h=>h&&/^[a-z0-9]{1,12}$/.test(h.id)&&typeof h.n==='string').slice(0,40).map(h=>({id:h.id,n:h.n.slice(0,40),m:Math.min(600,int(h.m)),c:/^\d{4}-\d{2}-\d{2}$/.test(h.c)?h.c:today(),e:/^\d{4}-\d{2}-\d{2}$/.test(h.e)?h.e:'',t:Math.min(1000,int(h.t)),a:typeof h.a==='string'?h.a.slice(0,1500):'',l:typeof h.l==='string'?h.l.slice(0,800):'',tr:typeof h.tr==='string'?h.tr.slice(0,800):''}))}
  const ids=new Set(s.hab.map(h=>h.id)),cids=new Set(CHIPS.map(c=>c[0])),dk=k=>/^\d{4}-\d{2}-\d{2}$/.test(k);
  if(o.hd&&typeof o.hd==='object')for(const k in o.hd)if(dk(k)&&Array.isArray(o.hd[k])){const a=o.hd[k].filter(x=>typeof x==='string'&&/^[a-z0-9]{1,12}$/.test(x));if(a.length)s.hd[k]=a}
  if(o.cl&&typeof o.cl==='object')for(const k in o.cl)if(dk(k)&&Array.isArray(o.cl[k])){const a=o.cl[k].filter(x=>cids.has(x));if(a.length)s.cl[k]=a}
  if(o.ja&&typeof o.ja==='object')for(const k in o.ja)if(dk(k)&&int(o.ja[k]))s.ja[k]=int(o.ja[k]);
  if(o.xw&&typeof o.xw==='object')for(const k in o.xw){const v=o.xw[k];if(!/^\d{4}-\d{2}-\d{2}$/.test(k)||!v||typeof v!=='object')continue;const r={};for(const id in v){if(!(EXI[id]||/^u[a-z0-9]{1,12}$/.test(id)))continue;const x=v[id];if(x==='d'||x==='s')r[id]=x;else if(Array.isArray(x)&&x.length===2){const a=Math.min(20,int(x[0])),b=Math.min(600,int(x[1]));if(b)r[id]=[a,b]}}if(Object.keys(r).length)s.xw[k]=r}
  if(o.exInit!==true)s.hab=s.hab.filter(x=>x.id!=='ex');
  if(o.rem&&typeof o.rem==='object'){const r=o.rem,tm=v=>typeof v==='string'&&/^\d{2}:\d{2}$/.test(v)?v:'';for(const k of ['on','start','warn'])s.rem[k]=r[k]!==false;/* the others start off, also once on phones saved before v2 */for(const k of ['nudge','mark','exOn','evOn','goals','week'])s.rem[k]=r.v2===true&&r[k]===true;s.rem.warnMin=[15,30,45,60].includes(r.warnMin)?r.warnMin:30;s.rem.ex=tm(r.ex);s.rem.ev=tm(r.ev);s.rem.t={};if(r.t&&typeof r.t==='object')for(const k in r.t)if(/^[a-z0-9]{1,12}$/.test(k))s.rem.t[k]=tm(r.t[k])}
  if(o.rem&&o.rem.pm&&typeof o.rem.pm==='object')for(const k of ['fajr','dhuhr','asr','maghrib','isha'])if(['s','b','q','m'].includes(o.rem.pm[k]))s.rem.pm[k]=o.rem.pm[k];
  if(o.rem){if(ATHID.includes(o.rem.ad))s.rem.ad=o.rem.ad;if(ATHID.includes(o.rem.adf))s.rem.adf=o.rem.adf}
  if(Array.isArray(o.alm))s.alm=o.alm.filter(a=>a&&typeof a.id==='string'&&/^(wake|tahajjud|qaza|quran|mulk|kahf|zikr|c[a-z0-9]{1,12})$/.test(a.id)).slice(0,12).map(a=>({id:a.id,t:/^\d{2}:\d{2}$/.test(a.t)?a.t:'08:00',d:Array.isArray(a.d)?[...new Set(a.d.filter(n=>Number.isInteger(n)&&n>=0&&n<7))]:[],on:a.on===true,tune:['alarm','ring','notify','athan','vib','uri'].includes(a.tune)?a.tune:'alarm',uri:typeof a.uri==='string'&&/^content:\/\/[\w.\/%?=&-]{1,200}$/.test(a.uri)?a.uri:'',un:typeof a.un==='string'?a.un.slice(0,40):'',n:typeof a.n==='string'?a.n.slice(0,40):''}));
  if(Array.isArray(o.xc))s.xc=o.xc.filter(c=>c&&typeof c.id==='string'&&/^u[a-z0-9]{1,12}$/.test(c.id)&&typeof c.n==='string').slice(0,60).map(c=>({id:c.id,n:c.n.replace(/[<>&"`]/g,'').slice(0,40),u:c.u==='min'?'min':'reps',q:Math.min(600,Math.max(1,parseInt(c.q)||10)),s:Math.min(20,Math.max(1,parseInt(c.s)||3)),del:c.del===true}));
  {const c=o.cang||{},a=(v,d)=>{const x=parseFloat(v);return x>=9&&x<=22?x:d},m=parseInt(c.im);s.cang={f:a(c.f,18),i:a(c.i,18),im:m>=60&&m<=120?m:0}}if(o.cm==='custom')s.cm='custom';
  s.cmAuto=o.cmAuto===true;if(o.adj&&typeof o.adj==='object')for(const k of ['fajr','dhuhr','asr','maghrib','isha']){const v=parseInt(o.adj[k]);if(v)s.adj[k]=Math.max(-30,Math.min(30,v))}
  if(o.mm&&typeof o.mm==='object'){const m=o.mm,a={};for(const k of ['fajr','dhuhr','asr','maghrib','isha']){const v=parseInt(m.adj&&m.adj[k]);if(v)a[k]=Math.max(-30,Math.min(30,v))}s.mm={cm:/^[a-z]{1,12}$/.test(m.cm)?m.cm:'karachi',cmAuto:m.cmAuto===true,asrH:m.asrH!==false,adj:a,mosq:m.mosq!==false}}
  if(o.goalV2!==true){s.hab=s.hab.filter(h=>h.id!=='de'&&h.id!=='ca');delete s.rem.t.de;delete s.rem.t.ca}
  s.noAuto=o.noAuto===true;if(/^\d{4}-\d{2}-\d{2}$/.test(o.tbFrom))s.tbFrom=o.tbFrom;if(Array.isArray(o.cols))s.cols=o.cols.filter(x=>typeof x==='string'&&/^[a-z0-9]{1,12}$/.test(x)).slice(0,6);if(o.ord&&typeof o.ord==='object'){const ids=a=>Array.isArray(a)?[...new Set(a.filter(x=>typeof x==='string'&&/^[a-z0-9]{1,14}$/.test(x)))].slice(0,200):[];s.ord.tb=ids(o.ord.tb);if(Array.isArray(o.ord.hid))s.ord.hid=ids(o.ord.hid);if(o.ord.du&&typeof o.ord.du==='object')for(const k of Object.keys(o.ord.du).slice(0,80)){const v=ids(o.ord.du[k]);if(k.length<=120&&k.includes('|')&&v.length)s.ord.du[k]=v}}if(Array.isArray(o.dsv))s.dsv=[...new Set(o.dsv.filter(x=>typeof x==='string'&&x.length&&x.length<=200))].slice(0,300);if(+o.rst>0)s.rst=Math.floor(+o.rst);if(o.tbd&&typeof o.tbd==='object')for(const k in o.tbd)if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&int(o.tbd[k]))s.tbd[k]=int(o.tbd[k]);
  s.savedAt=Number.isFinite(+o.savedAt)?+o.savedAt:0;
  {const DQ=/^\d{4}-\d{2}-\d{2}$/;s.autoFrom=DQ.test(o.autoFrom)?o.autoFrom:addDays(today(),-1);s.autoTo=DQ.test(o.autoTo)?o.autoTo:''}
  if(o.sn&&typeof o.sn==='object')for(const k in o.sn)if(/^\d{4}-\d{2}-\d{2}$/.test(k)&&typeof o.sn[k]==='string'&&o.sn[k].trim())s.sn[k]=o.sn[k].slice(0,400);
  const DK=/^\d{4}-\d{2}-\d{2}$/,RS=['scroll','night','insta','xapp','otherapp','bored','stress','nosleep','blocker','alone','lazy','late','sleep','noalarm','snooze','tired','phone','shift','noplan','forgot','sick','busy','other','unmk','company','anger','habit'];
  if(o.wo&&typeof o.wo==='object')for(const k in o.wo){if(!DK.test(k)||!o.wo[k]||typeof o.wo[k]!=='object')continue;const r={};for(const key in o.wo[k])if(/^[pxgs]:[a-z0-9]{1,12}$/.test(key)&&typeof o.wo[k][key]==='string'&&o.wo[k][key].trim())r[key]=o.wo[k][key].trim().slice(0,200);if(Object.keys(r).length)s.wo[k]=r}
  if(o.why&&typeof o.why==='object')for(const k in o.why){if(!DK.test(k)||!o.why[k]||typeof o.why[k]!=='object')continue;const r={};for(const key in o.why[k])if(/^[pxgs]:[a-z0-9]{1,12}$/.test(key)&&typeof o.why[k][key]==='string'){const v=o.why[k][key].split(',').filter(x=>RS.includes(x)).join(',');if(v)r[key]=v};if(Object.keys(r).length)s.why[k]=r}
  if(o.rev&&typeof o.rev==='object')for(const k in o.rev){const v=o.rev[k];if(!DK.test(k)||!v||typeof v!=='object')continue;const r={};for(const f of ['good','bad','next'])if(typeof v[f]==='string')r[f]=v[f].slice(0,600);if(Number.isFinite(+v.at))r.at=+v.at;s.rev[k]=r}
  if(o.qrInit!==true&&!s.hab.some(h=>h.id==='qr')&&s.hab.length<12)s.hab.push({id:'qr',n:'Quran',m:0,c:today()});
  {const QK=/^\d{1,3}:\d{1,3}$/,TK=/^(n\d{1,2}|[a-z]{2}|u[a-z0-9]{1,12})$/;if(o.qn&&typeof o.qn==='object'){const q=o.qn,Q=s.qn;if(QK.test(q.l))Q.l=q.l;Q.lm=q.lm==='p'?'p':'v';if(Array.isArray(q.b))Q.b=q.b.filter(x=>typeof x==='string'&&QK.test(x)).slice(0,300);if(q.s&&typeof q.s==='object'){Q.s.ur=q.s.ur!==false;Q.s.en=q.s.en!==false;const f=+q.s.fs;if(f>=18&&f<=44)Q.s.fs=f;if(RCI[q.s.rc])Q.s.rc=q.s.rc;Q.s.ao=q.s.ao===true;Q.s.mv=q.s.mv===true;Q.s.dk=q.s.dk===true;if(q.s.ml===13||q.s.ml===16)Q.s.ml=q.s.ml;if([0.75,1,1.25,1.5,2].includes(q.s.sp))Q.s.sp=q.s.sp}const g=int(q.g);if(g)Q.g=Math.min(20,g);const pg=int(q.pg);if(pg>=1&&pg<=847)Q.pg=pg}
  if(o.qp&&typeof o.qp==='object')for(const k in o.qp)if(DK.test(k)&&Array.isArray(o.qp[k])){const a=[...new Set(o.qp[k].filter(x=>Number.isInteger(x)&&x>0&&x<=847))];if(a.length)s.qp[k]=a}
  if(o.dod&&typeof o.dod==='object')for(const k in o.dod)if(DK.test(k)&&o.dod[k])s.dod[k]=1;
  if(o.dc&&typeof o.dc==='object')for(const k in o.dc)if(DK.test(k)&&o.dc[k]&&typeof o.dc[k]==='object'){const r={};for(const id in o.dc[k]){const n=int(o.dc[k][id]);if(n&&/^[a-z0-9]{1,12}$/.test(id))r[id]=Math.min(1000,n)}if(Object.keys(r).length)s.dc[k]=r}
  if(o.dhV1!==true)DHX.forEach(x=>{if(s.hab.length<12&&!s.hab.some(h=>h.id===x.id))s.hab.push({...x,m:0,c:today(),e:''})});
  /* the salawat sign is not part of this dua; take it out of copies saved earlier */
  s.hab.forEach(h=>{if(h.id==='dk1'&&typeof h.a==='string')h.a=h.a.replace(' ﷺ','')});
  if(o.tb&&typeof o.tb==='object'){const b=o.tb,T=s.tb;if(Array.isArray(b.my))T.my=b.my.filter(m=>m&&/^u[a-z0-9]{1,12}$/.test(m.id)&&typeof m.n==='string'&&typeof m.a==='string'&&m.a).slice(0,30).map(m=>({id:m.id,n:m.n.slice(0,80),a:m.a.slice(0,1500),e:typeof m.e==='string'?m.e.slice(0,800):''}));if(typeof b.i==='string'&&TK.test(b.i))T.i=b.i==='sa'?'sw':b.i;if(b.tg&&typeof b.tg==='object')for(const k in b.tg){const v=Math.floor(+b.tg[k]);if(TK.test(k)&&v>=1&&v<=9999)T.tg[k]=v}T.c=int(b.c);T.r=int(b.r);if(b.tot&&typeof b.tot==='object')for(const k in b.tot)if(TK.test(k)&&int(b.tot[k]))T.tot[k]=int(b.tot[k]);if(b.td&&typeof b.td==='object')for(const k in b.td)if(TK.test(k)&&int(b.td[k]))T.td[k]=int(b.td[k]);if(DK.test(b.dd))T.dd=b.dd;T.dn=int(b.dn);T.v=b.v!==false;T.an=b.an!==false}}
  return s}
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let loadFailed=false,S=seeded(),view='today',cur=today(),calY,calM,ref=null,saving=false,again=false,timer,confirmRestore=false,confirmReset=false;
{const d=new Date();calY=d.getFullYear();calM=d.getMonth()}
const act=()=>P.map((p,i)=>({...p,i})).filter(p=>p.k!=='witr'||S.witr);
const st=(d,i)=>(S.days[d]||'------')[i];
function setSt(d,i,c){let s=(S.days[d]||'------').split('');s[i]=c;s=s.join('');if(s==='------')delete S.days[d];else S.days[d]=s}
function missedCount(i){let m=0;for(const d in S.days)if(S.days[d][i]==='m'&&!inPer(d))m++;return m}
const pending=p=>Math.max(0,S.backlog[p.k]+missedCount(p.i)-S.made[p.k]);
const totalPending=()=>act().reduce((a,p)=>a+pending(p),0);
function syncMsg(t){$('sync').textContent=t}
let tt;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('show'),3200)}
function save(){setTimeout(()=>{try{widgetPush();cloudSoon()}catch(e){}},0);if(loadFailed){toast('Saving paused: your data could not be read. Restore a backup in Settings.');return}S.savedAt=Date.now();const js=JSON.stringify(S);try{localStorage.setItem(LS,js)}catch(e){}try{window.__pref&&window.__pref.set({key:LS,value:js})}catch(e){}if(typeof resched==='function')resched();clearTimeout(timer);timer=setTimeout(flush,600)}
async function flush(){if(!ref)return;if(saving){again=true;return}saving=true;syncMsg('Saving…');
  try{await ref.set(JSON.parse(JSON.stringify(S)));syncMsg('Saved ✓')}catch(e){syncMsg('Saved on this phone')}
  saving=false;if(again){again=false;flush()}}
function fmtDay(k){const d=parse(k);return d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'})}
function rel(k){const t=today();return k===t?'Today':k===addDays(t,-1)?'Yesterday':parse(k).getFullYear()}
