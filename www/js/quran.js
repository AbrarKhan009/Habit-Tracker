/* quran: see README, 'Project structure' */
/* ---------- v1.8: Quran reader ---------- */
const QSP=[0.75,1,1.25,1.5,2];
let qPg=null,qPgT=0,qFs=0;
let QD=null,qLoading=null,qSur=null,qList='all',qFind='',qAud=null,qPlay=null,qVis=new Set(),qObs=null,qSaveT=null;
const pad3=n=>String(n).padStart(3,'0'),arNum=n=>String(n).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
function qLoad(){if(QD)return Promise.resolve(QD);if(qLoading)return qLoading;
  const g=f=>fetch('quran/'+f+'.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()});
  qLoading=Promise.all(['meta','ar','ur','en','mp','urtq','topics','ruku'].map(g)).then(([m,ar,ur,en,mp,urtq,tp,ru])=>{const W=[],WK=[];ar.forEach((S_,i)=>S_.forEach((A,j)=>A.forEach(w=>{W.push(w);WK.push((i+1)+':'+(j+1))})));QD={m,ar,ur,en,mp,urtq,tp,ru,W,WK};return QD}).catch(e=>{qLoading=null;throw e});return qLoading}
/* two Urdu translations; the user's choice is kept in S.qn.s.tr */
const qTq=()=>S.qn.s.tr==='tq',qUr=(s,j)=>(qTq()?QD.urtq:QD.ur)[s-1][j],qUrBy=()=>qTq()?'Mufti Taqi Usmani':'Fateh Muhammad Jalandhari';
/* where each para starts in the IndoPak mushaf */
const QPARA='1:1 2:142 2:253 3:92 4:24 4:148 5:83 6:111 7:88 8:41 9:94 11:6 12:53 15:1 17:1 18:75 21:1 23:1 25:21 27:60 29:45 33:31 36:22 39:32 41:47 46:1 51:31 58:1 67:1 78:1'.split(' ');
const qQuiet=()=>{clearTimeout(qSaveT);qSaveT=setTimeout(()=>{qSaveT=null;save()},2500)};
/* "Continue where you left off?" once each time the user comes back to the app and opens the Quran section */
let qAsk=true;
document.addEventListener('visibilitychange',()=>{if(document.hidden){qAsk=true;if(qSaveT){clearTimeout(qSaveT);qSaveT=null;save()}}else if(view==='quran'&&!qSur&&!qPg)render()});
function qResume(){if(!qAsk||!S.qn.l)return;qAsk=false;setTimeout(()=>{if(view!=='quran'||qSur||qPg||$('gsh')||$('wnm'))return;
  const[s,a]=S.qn.l.split(':').map(Number),p=S.qn.lm==='p';
  shOpen(`<h3>Continue where you left off?</h3><p><b>${esc(QD.m[s-1][1])}</b> · ${p?'mushaf page '+S.qn.pg:'verse '+a}</p>${p?`<p>Surah page ${S.qn.pg-QD.m[s-1][5][0]+1} of ${QD.m[s-1][5][QD.m[s-1][4]-1]-QD.m[s-1][5][0]+1}</p>`:''}<div class="actions" style="margin-top:12px"><button class="btn" data-qresume>Continue</button><button class="btn ghost" data-shx>Not now</button></div>`)},200)}
const qToday=()=>(S.qp[today()]||[]).length;
const qTopA=()=>{if(window.scrollY<60)return null;const el=[...document.querySelectorAll('.ay')].find(e=>e.getBoundingClientRect().bottom>80);return el?+el.dataset.a:null};
function qAddPages(ps){const t=today(),a=new Set(S.qp[t]||[]),n=a.size;ps.forEach(p=>a.add(p));if(a.size===n)return;S.qp[t]=[...a];
  if(a.size>=S.qn.g&&S.hab.some(h=>h.id==='qr')&&!isDone(t,'qr')){setDone(t,'qr',true);whySet(t,'g:qr',null);toast('Quran goal done today ✓ MashaAllah')}
  qQuiet();if(view==='quran'){$('tot').textContent=a.size}}
/* a page counts once one of its verses has stayed on screen for a few seconds */
setInterval(()=>{if(view!=='quran'||!QD||document.hidden)return;if(qPg){if(Date.now()-qPgT>4000)qAddPages([qPg]);return}if(!qSur)return;const pg=QD.m[qSur-1][5],ps=[...qVis].map(a=>pg[a-1]).filter(Boolean);if(ps.length)qAddPages(ps)},6000);
function qObserve(){qVis.clear();if(qObs)qObs.disconnect();if(view!=='quran'||!qSur||!window.IntersectionObserver)return;
  qObs=new IntersectionObserver(es=>es.forEach(e=>{const a=+e.target.dataset.a;if(e.isIntersecting)qVis.add(a);else qVis.delete(a)}),{threshold:.1,rootMargin:'-15% 0px -15% 0px'});document.querySelectorAll('.ay').forEach(e=>qObs.observe(e))}
window.addEventListener('scroll',()=>{if(view!=='quran'||!qSur)return;clearTimeout(window.__qsT);window.__qsT=setTimeout(()=>{const a=qTopA()||1,l=qSur+':'+a;if(S.qn.l!==l){S.qn.l=l;qQuiet()}},500)},{passive:true});
function vQuran(){if(!QD){qLoad().then(()=>{if(view==='quran')render()},()=>{const e=$('qload');if(e)e.textContent='Could not load the Quran files.'});return '<p class="sub" id="qload">Loading the Quran…</p>'}
  if(!qPg&&!qSur)qResume();return qPg?qMushaf():qSur?qReader():qIndex()}
function qIndex(){const M=QD.m,l=S.qn.l,[ls,la]=l?l.split(':').map(Number):[0,0],g=S.qn.g,n=qToday();
  return `<div class="qsrch"><input id="qfind" type="search" placeholder="${qList==='tp'?'Search topics, or type a surah number':'Search surah, e.g. Yaseen'}" value="${esc(qFind)}" autocomplete="off" aria-label="Search surah"></div>
  ${ls?`<button class="card qcont" data-qopen="${l}"><small>Continue reading</small><b>${esc(M[ls-1][1])} · ${ls}:${la}</b><span>›</span></button>`:''}
  <div class="card qgoal"><b>Today: ${n} of ${g} ${g===1?'page':'pages'} read</b><div class="bar"><i style="width:${Math.min(100,Math.round(n*100/g))}%"></i></div><small>A page counts when it stays on screen for a few seconds. Change the goal under More → Goals.</small></div>
  <button class="card qcont" data-qmp="${S.qn.pg}"><small>IndoPak mushaf · 15 lines</small><b>Open the mushaf · page ${S.qn.pg} of 610</b><span>📖</span></button>
  <div class="segtab"><button class="${qList==='all'?'on':''}" data-qlist="all">Surahs</button><button class="${qList==='pa'?'on':''}" data-qlist="pa">Paras</button><button class="${qList==='tp'?'on':''}" data-qlist="tp">Topics</button><button class="${qList==='bm'?'on':''}" data-qlist="bm">Bookmarks (${S.qn.b.length})</button></div>
  <div id="qlist">${qRows()}</div>
  <p class="note">Ruku divisions: Tanzil.net (CC BY 3.0). Arabic text, page layout and font: IndoPak Nastaleeq script and the 15-line Qudratullah mushaf layout, from the Quranic Universal Library (QUL, Tarteel). Page numbers follow this 610-page mushaf. Urdu: Fateh Muhammad Jalandhari or Mufti Taqi Usmani. English: Saheeh International. Recitation streamed from everyayah.com (needs internet). Tafsir: Tafsir-e-Usmani (text from Quran.com) and Mufti Taqi Usmani’s notes; a few verses also have Ma’ariful Quran scans. Taqi Usmani text and topic list: Quran-Text-with-Translations-And-Tafsirs (GitHub).</p>`}
function qRows(){const M=QD.m;
  if(qList==='bm'){const b=S.qn.b;return b.length?b.map(x=>{const[s,a]=x.split(':').map(Number);return `<button class="qrow" data-qopen="${x}"><span class="qn">${s}:${a}</span><span class="qt"><b>${esc(M[s-1][1])}</b><small>${esc((QD.en[s-1][a-1]||'').slice(0,90))}…</small></span></button>`}).join(''):'<p class="sub">No bookmarks yet. Tap 🔖 on a verse to save it.</p>'}
  if(qList==='pa')return QPARA.map((k,i)=>{const[s,a]=k.split(':').map(Number);return `<button class="qrow" data-qopen="${k}"><span class="qn">${i+1}</span><span class="qt"><b>Para ${i+1}</b><small>Starts at ${esc(M[s-1][1])} ${k}</small></span><span class="qa" lang="ar">${QD.ar[s-1][a-1].slice(0,2).join(' ')}</span></button>`}).join('');
  if(qList==='tp'){const t=qFind.trim().toLowerCase(),L=!t?QD.tp:/^\d{1,3}$/.test(t)?QD.tp.filter(x=>x[0]===+t):QD.tp.filter(x=>x[3].includes(t)||x[4].toLowerCase().includes(t));
    return (L.map(x=>`<button class="qrow" data-qopen="${x[0]}:${x[1]}"><span class="qn">${x[0]}:${x[1]}</span><span class="qt"><b dir="rtl" lang="ur">${esc(x[3])}</b><small>${esc(x[4])}</small></span></button>`).slice(0,80).join('')||'<p class="sub">No topic found.</p>')+(L.length>80?`<p class="sub">Showing 80 of ${L.length}. Type a word or a surah number to narrow it down.</p>`:'')}
  const f=qFind.trim().toLowerCase(),norm=x=>x.toLowerCase().replace(/[^a-z0-9]/g,''),sk=x=>norm(x).replace(/[aeiou]/g,'').replace(/(.)\1+/g,'$1').replace(/h$/,''),nf=norm(f),kf=sk(f),jm=f.match(/^(\d{1,3})\s*[:.]\s*(\d{1,3})$/);
  if(jm&&+jm[1]>=1&&+jm[1]<=114&&+jm[2]>=1&&+jm[2]<=M[+jm[1]-1][4])return `<button class="qrow" data-qopen="${+jm[1]}:${+jm[2]}"><span class="qn">${+jm[1]}:${+jm[2]}</span><span class="qt"><b>Go to ${esc(M[+jm[1]-1][1])}, verse ${+jm[2]}</b></span></button>`;
  const L=M.map((m,i)=>({m,i})).filter(({m,i})=>!f||String(i+1)===f||(nf&&norm(m[1]).includes(nf))||(kf.length>1&&sk(m[1]).includes(kf))||m[2].toLowerCase().includes(f)||m[0].includes(f));
  return L.length?L.map(({m,i})=>`<button class="qrow" data-qopen="${i+1}:1"><span class="qn">${i+1}</span><span class="qt"><b>${esc(m[1])}</b><small>${esc(m[2])} · ${m[4]} verses · ${m[3]==='K'?'Makki':'Madani'} · page ${m[5][0]}</small></span><span class="qa" lang="ar">${m[0]}</span></button>`).join(''):'<p class="sub">No surah found.</p>'}
function qReader(){const s=qSur,m=QD.m[s-1],Q=S.qn.s,bm=new Set(S.qn.b);
  if(Q.ao){const fl=QD.ar[s-1].map((t,j)=>`<span class="ay ai" id="ay-${j+1}" data-a="${j+1}">${t.join(' ')}</span>`).join(' ');
    return qBar(s,m,Q)+`${s!==1&&s!==9?`<p class="bsm" lang="ar" dir="rtl">${QD.ar[0][0].slice(0,4).join(' ')}</p>`:''}<div class="card"><p class="qar qflow" lang="ar" dir="rtl" style="font-size:${Q.fs}px">${fl}</p></div>`+qFoot(s)}
  const ays=QD.ar[s-1].map((t,j)=>{const a=j+1,k=s+':'+a;return `<div class="ay" id="ay-${a}" data-a="${a}"><div class="ayh"><span class="qn">${a}</span>${m[6].includes(a)?'<span class="sj">Sajdah</span>':''}<span class="sp"></span><button class="tfbt" data-qtf="${k}" aria-label="Tafsir of verse ${a}">Tafsir</button><button data-qplay="${a}" aria-label="Play verse ${a}">▶</button><button data-qbm="${k}" class="${bm.has(k)?'on':''}" aria-label="Bookmark verse ${a}">🔖</button><button data-qcopy="${a}" aria-label="Copy verse ${a}">⧉</button></div>
    <p class="qar" lang="ar" dir="rtl" style="font-size:${Q.fs}px">${t.join(' ')}</p>${Q.ur?`<p class="qur" lang="ur" dir="rtl">${esc(qUr(s,j))}</p>`:''}${Q.en?`<p class="qen">${esc(QD.en[s-1][j])}</p>`:''}</div>`}).join('');
  const by=Q.en?'<small class="trby">English: Saheeh International</small>':'';
  return qBar(s,m,Q)+`${Q.ur?`<button class="chip trsw" data-qtr>Urdu: ${qUrBy()} · change</button>`:''}${by}${s!==1&&s!==9?`<p class="bsm" lang="ar" dir="rtl">${QD.ar[0][0].slice(0,4).join(' ')}</p>`:''}${ays}`+qFoot(s)}
function qBar(s,m,Q){return `<div class="qbar"><button class="ib" data-qback aria-label="Back to surah list">‹</button><div class="lbl"><b>${s}. ${esc(m[1])} <span class="ar" lang="ar">${m[0]}</span></b><small>${esc(m[2])} · ${m[4]} verses · page ${m[5][0]}</small></div><button class="ib" data-qsl aria-label="All surahs">☷</button></div>
  <div class="qtools">${Q.ao?'':`<button class="${Q.ur?'on':''}" data-qtog="ur" aria-pressed="${Q.ur}">اردو</button><button class="${Q.en?'on':''}" data-qtog="en" aria-pressed="${Q.en}">English</button>`}<button class="${Q.ao?'on':''}" data-qtog="ao" aria-pressed="${Q.ao}">Arabic only</button><button data-qtf="${s}:0">📚 Tafsir</button><button data-qmv>📖 Mushaf</button><button data-qfs="-2" aria-label="Smaller Arabic">A−</button><button data-qfs="2" aria-label="Bigger Arabic">A+</button><button data-qrc>🎙 ${esc(RCS[Q.rc]||'Reciter')}</button><button data-qsp aria-label="Recitation speed">⏩ ${Q.sp}×</button><button data-qall>▶ Play surah</button><button data-qoff>⬇ Offline</button></div>`}
function qFoot(s){return `<div class="actions qnav">${s>1?`<button class="btn ghost" data-qopen="${s-1}:1">‹ ${esc(QD.m[s-2][1])}</button>`:''}${s<114?`<button class="btn" data-qopen="${s+1}:1">${esc(QD.m[s][1])} ›</button>`:''}</div>`}
/* ---------- v1.9: IndoPak 15-line mushaf ---------- */
/* ruku: QD.ru[surah-1] holds the first verse of every ruku (Tanzil metadata) */
const qRukuOf=(s,a)=>QD.ru[s-1].filter(x=>x<=a).length;
/* true when word i is the last word of a ruku */
function qRukuEnd(i){const k=QD.WK[i-1];if(QD.WK[i]===k)return false;const[s,a]=k.split(':').map(Number);return a===QD.m[s-1][4]||QD.ru[s-1].includes(a+1)}
const qWords=(f,l)=>{let h='';for(let i=f;i<=l;i++)h+=`<span>${QD.W[i-1]}${qRukuEnd(i)?'<i class="rk">ع</i>':''}</span>`;return h};
let qFull=false,qFbar=false;
/* the page is fitted again each time, so the bar never covers a line */
function qFbarSet(on){qFbar=on;document.body.classList.toggle('qfbar-on',on);qFit()}
/* for every surah on a page: its own page number and the rukus shown */
function qWhere(p){const at={};QD.mp[p-1].forEach(x=>{if(typeof x[0]!=='number')return;for(let i=x[0];i<=x[1];i++){const[s,a]=QD.WK[i-1].split(':').map(Number),r=qRukuOf(s,a),o=at[s]||(at[s]=[r,r]);o[1]=r}});
  return Object.keys(at).map(Number).map(s=>{const m=QD.m[s-1],first=m[5][0],last=m[5][m[4]-1],[a,b]=at[s],n=QD.ru[s-1].length;
    return `<span class="qwh"><span>${esc(m[1])} page ${p-first+1} of ${last-first+1}</span> · <span>${a===b?`Ruku ${a} of ${n}`:`Ruku ${a}–${b} of ${n}`}</span></span>`}).join('')}
/* the surah's own page number, under the Quran page number */
function qSurPg(p){const ids=[...new Set(QD.mp[p-1].filter(x=>typeof x[0]==='number').map(x=>+QD.WK[x[0]-1].split(':')[0]))];
  return `<div class="qsp">${ids.map(s=>{const m=QD.m[s-1],f=m[5][0];return `<span>${esc(m[1])}: ${p-f+1} of ${m[5][m[4]-1]-f+1}</span>`}).join('')}</div>`}
function qMushaf(){const p=qPg,L=QD.mp[p-1],M=QD.m,ss=[...new Set(L.filter(x=>typeof x[0]==='number').map(x=>+QD.WK[x[0]-1].split(':')[0]))];
  const lines=L.map(x=>x[0]==='s'?`<div class="msh">سُورَةُ ${M[x[1]-1][0]}</div>`:x[0]==='b'?`<div class="ml c">${qWords(1,4)}</div>`:`<div class="ml${x[2]?' c':''}">${qWords(x[0],x[1])}</div>`).join('');
  return `<div class="qbar"><button class="ib" data-qback aria-label="Back to surah list">‹</button><div class="lbl"><b>${ss.map(s=>esc(M[s-1][1])).join(' · ')}</b><small>Page ${p} of 610 · swipe to turn</small>${qWhere(p)}</div><button class="ib" data-qdk aria-label="${S.qn.s.dk?'Light page':'Dark page'}">${S.qn.s.dk?'☀':'☾'}</button></div>
  <div class="mact"><button data-qsl><i>☷</i><b>Surah list</b></button><button data-qvv><i>📖</i><b>Translation & Tafsir</b><small>with recitation</small></button><button data-qfull><i>⛶</i><b>Full screen</b></button></div>
  <div class="mpg${S.qn.s.dk?' dk':''}" id="mpg" lang="ar" style="${qFs?'font-size:'+qFs+'px':''}">${lines}</div>
  <div class="mnav"><button class="btn" data-qpg="1" ${p>=610?'disabled':''}>‹ Next</button><input id="qpgin" type="number" inputmode="numeric" min="1" max="610" value="${p}" aria-label="Go to page"><button class="btn ghost" data-qpg="-1" ${p<=1?'disabled':''}>Previous ›</button></div>${qSurPg(p)}
  <p class="note">Swipe right for the next page, left for the previous one, or type a page number. A page counts toward your goal after a few seconds on screen.</p>
  <div class="qffoot${S.qn.s.dk?' dk':''}">${qWhere(p)}<span class="qfpg">${p}</span></div>
  <div class="qfbar"><div class="qfrow"><button class="btn ghost" data-qfull>✕ Exit</button><span>Swipe to turn the page</span><button class="btn ghost" data-qdk>${S.qn.s.dk?'☀':'☾'}</button></div>
  <div class="mnav"><button class="btn" data-qpg="1" ${p>=610?'disabled':''}>‹ Next</button><input id="qpgfs" type="number" inputmode="numeric" min="1" max="610" value="${p}" aria-label="Go to page"><button class="btn ghost" data-qpg="-1" ${p<=1?'disabled':''}>Previous ›</button></div>${qSurPg(p)}</div>`}
document.addEventListener('click',e=>{if(qFull&&e.target.closest&&e.target.closest('#mpg')){qFbarSet(!qFbar)}});
function qFit(){const p=$('mpg');if(!p)return;const go=()=>{const e=$('mpg');if(!e)return;const fb=document.querySelector('.qfbar');document.documentElement.style.setProperty('--qfbh',(qFull&&qFbar&&fb?fb.offsetHeight:0)+'px');e.style.fontSize='20px';e.classList.add('meas');let mx=0;e.querySelectorAll('.ml').forEach(l=>{mx=Math.max(mx,l.getBoundingClientRect().width)});e.classList.remove('meas');
  const cs=getComputedStyle(e),av=e.clientWidth-parseFloat(cs.paddingLeft)-parseFloat(cs.paddingRight)-2;if(mx>0){const n=e.querySelectorAll('.ml').length,full=e.querySelectorAll('.ml:not(.c)').length;let fs=20*av/mx;if(qFull)fs=Math.min(fs,(e.clientHeight-parseFloat(cs.paddingTop)-parseFloat(cs.paddingBottom))/(n*1.9));if(!full||n<8)fs=Math.min(fs,av/11);qFs=full&&n>=8?fs:qFs;e.style.fontSize=Math.max(12,Math.min(fs,60))+'px'}};
  go();if(document.fonts&&document.fonts.load)document.fonts.load('20px IndoPak').then(go,()=>{})}
function qPage(p){p=Math.max(1,Math.min(610,p|0));if(!QD){qLoad().then(()=>qPage(p),()=>toast('Could not load the Quran files'));return}
  qLeave();tbFullShow(false);view='quran';qSur=null;qPg=p;qPgT=Date.now();S.qn.pg=p;S.qn.lm='p';const L=QD.mp[p-1].find(x=>typeof x[0]==='number');if(L)S.qn.l=QD.WK[L[0]-1];qQuiet();render();window.scrollTo(0,0);requestAnimationFrame(qFit)}
(function(){let x0=null,y0=0;document.addEventListener('touchstart',e=>{const t=e.target.closest&&e.target.closest('#mpg');x0=t?e.touches[0].clientX:null;y0=e.touches[0].clientY},{passive:true});
  document.addEventListener('touchend',e=>{if(x0===null||!qPg)return;const dx=e.changedTouches[0].clientX-x0,dy=e.changedTouches[0].clientY-y0;x0=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5)qPage(qPg+(dx>0?1:-1))},{passive:true})})();
document.addEventListener('change',e=>{if(e.target.id==='qpgin'||e.target.id==='qpgfs'){const v=+e.target.value;if(v>=1&&v<=610)qPage(v);else e.target.value=qPg}});
window.addEventListener('resize',()=>{if(qPg){qFs=0;qFit()}});
function qOpen(k){const[s,a]=String(k).split(':').map(Number);if(!(s>=1&&s<=114))return;if(!QD){qLoad().then(()=>qOpen(k),()=>toast('Could not load the Quran files'));return}
  if(S.qn.s.mv){qPage(QD.m[s-1][5][(a||1)-1]||1);return}
  qPg=null;if(qPlay&&qPlay.s!==s)qLeave();tbFullShow(false);view='quran';qSur=s;S.qn.lm='v';S.qn.l=s+':'+(a||1);qQuiet();render();
  requestAnimationFrame(()=>{const e=$('ay-'+(a||1));if(a>1&&e)e.scrollIntoView({block:'start'});else window.scrollTo(0,0)})}
/* recitation: one mp3 per verse from everyayah.com */
function qAudio(){if(!qAud){qAud=new Audio();qAud.preload='auto';qAud.addEventListener('ended',qNext);qAud.addEventListener('error',()=>{if(!qPlay)return;toast('Recitation needs internet');qStop()});qAud.addEventListener('play',qMark);qAud.addEventListener('pause',qMark)}return qAud}
const qUrl=(s,a)=>`https://everyayah.com/data/${S.qn.s.rc}/${pad3(s)}${pad3(a)}.mp3`;
function qGo(){qAud.src=qPlay.b?qUrl(1,1):qUrl(qPlay.s,qPlay.a);qAud.defaultPlaybackRate=qAud.playbackRate=S.qn.s.sp||1;qAud.play().catch(()=>{})}
function qStart(s,a,all){wnForget();if(QN){qnStart(s,a,all);return}qAudio();qPlay={s,a,all,b:all&&a===1&&s!==1&&s!==9};qGo();qMark(true)}
function qNext(){if(!qPlay)return;if(qPlay.b){qPlay.b=false;qGo();return}
  if(qPlay.all&&qPlay.a<QD.m[qPlay.s-1][4]){qPlay.a++;qGo();qMark(true);return}qStop()}
function qStop(){if(QN&&qPlay)qnCtl('stop');if(qAud&&!qAud.paused)qAud.pause();qPlay=null;qMark()}
function qMark(scroll){document.querySelectorAll('.ay.pl').forEach(e=>e.classList.remove('pl'));document.querySelectorAll('[data-qplay]').forEach(b=>b.textContent='▶');
  const on=qOn(),all=document.querySelector('[data-qall]');if(all)all.textContent=qPlay&&qPlay.all&&qPlay.s===qSur&&on?'⏸ Pause':'▶ Play surah';
  if(!qPlay||qPlay.s!==qSur)return;const e=$('ay-'+qPlay.a);if(!e)return;e.classList.add('pl');const b=e.querySelector('[data-qplay]');if(b)b.textContent=on?'⏸':'▶';if(scroll===true)qCentre(e)}
/* put the playing verse in the middle of what is visible between the surah bar and the tabs; a tall one starts just under the bar */
function qCentre(e){const bar=document.querySelector('.qbar'),tabs=document.querySelector('.tabs'),top=bar?(parseFloat(getComputedStyle(bar).top)||0)+bar.offsetHeight:0,free=innerHeight-top-(tabs?tabs.offsetHeight:0),r=e.getBoundingClientRect();
  window.scrollTo({top:scrollY+r.top-top-Math.max(6,(free-r.height)/2),behavior:'smooth'})}
function qPickRows(f){const o=qFind,l=qList;qFind=f;qList='all';const h=qRows();qFind=o;qList=l;return h}
function qSurPick(){let m=$('qsm');if(m){m.remove();return}m=document.createElement('div');m.id='qsm';m.className='modal';
  m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="Go to surah"><h3>Go to surah</h3><div class="qsrch"><input id="qsmf" type="search" placeholder="Type a surah name or number" autocomplete="off" aria-label="Filter surahs"></div><div class="qrcl" id="qsml">${qPickRows('')}</div><div class="actions" style="margin-top:12px"><button class="btn ghost" data-qslx>Close</button></div></div>`;document.body.appendChild(m);
  const c=$('qsml').querySelector(`[data-qopen="${qSur||+(S.qn.l||'1').split(':')[0]}:1"]`);if(c){c.classList.add('on');c.scrollIntoView({block:'center'})}}
function qRcPick(){let m=$('qrcm');if(m){m.remove();return}m=document.createElement('div');m.id='qrcm';m.className='modal';
  m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="Reciter"><h3>Reciter</h3><div class="qrcl">${RC.map(([id,n])=>`<button data-qrcs="${id}" class="${S.qn.s.rc===id?'on':''}">${esc(n)}${S.qn.s.rc===id?' ✓':''}</button>`).join('')}</div><div class="actions" style="margin-top:12px"><button class="btn ghost" data-qrcx>Close</button></div></div>`;document.body.appendChild(m)}
function qGoalExtra(k){const n=(S.qp[k]||[]).length,g=S.qn.g;return `<div class="cnt">Pages read <b>${n}</b> · goal <button class="ib" data-qg="-1" aria-label="Lower page goal">−</button><b>${g}</b><button class="ib" data-qg="1" aria-label="Raise page goal">+</button></div><button class="btn ghost qgo" data-qcont>📖 ${S.qn.l?'Continue reading':'Open Quran'}</button>`}
function qClick(d){
  if(d.qopen){const m=$('qsm');m&&m.remove();qOpen(d.qopen);return true}
  if(d.qdk!==undefined){S.qn.s.dk=!S.qn.s.dk;qQuiet();render();return true}
  if(d.qsl!==undefined){qSurPick();return true}
  if(d.qfull!==undefined){qFull=!qFull;qFbar=qFull;qFs=0;render();window.scrollTo(0,0);if(qFull)setTimeout(()=>{if(qFull&&qFbar)qFbarSet(false)},2500);return true}
  if(d.qslx!==undefined){const m=$('qsm');m&&m.remove();return true}
  if(d.qcont!==undefined){qOpen(S.qn.l||'1:1');return true}
  if(d.qback!==undefined){qLeave();qSur=null;qPg=null;render();window.scrollTo(0,0);return true}
  if(d.qlist){qList=d.qlist;qFind='';render();return true}
  if(d.qtog){const a=qTopA();S.qn.s[d.qtog]=!S.qn.s[d.qtog];qQuiet();render();if(a){const e=$('ay-'+a);e&&e.scrollIntoView({block:'start'})}return true}
  if(d.qmp){S.qn.s.mv=true;qQuiet();qPage(+d.qmp);return true}
  if(d.qmv!==undefined){S.qn.s.mv=true;qQuiet();qOpen(qSur+':'+(qTopA()||1));return true}
  if(d.qvv!==undefined){S.qn.s.mv=false;qQuiet();qOpen(S.qn.l||'1:1');return true}
  if(d.qpg){qPage(qPg+ +d.qpg);return true}
  if(d.qsp!==undefined){const Q=S.qn.s,i=QSP.indexOf(Q.sp);Q.sp=QSP[(i+1)%QSP.length];qQuiet();if(qAud)qAud.defaultPlaybackRate=qAud.playbackRate=Q.sp;if(QN&&qPlay)qnCtl('speed',Q.sp);const b=document.querySelector('[data-qsp]');if(b)b.textContent='⏩ '+Q.sp+'×';toast('Recitation speed '+Q.sp+'×');return true}
  if(d.qfs){S.qn.s.fs=Math.max(18,Math.min(44,S.qn.s.fs+ +d.qfs));qQuiet();document.querySelectorAll('.qar').forEach(e=>e.style.fontSize=S.qn.s.fs+'px');return true}
  if(d.qresume!==undefined){shClose();if(S.qn.lm==='p')qPage(S.qn.pg);else{S.qn.s.mv=false;qOpen(S.qn.l)}return true}
  if(d.qoff!==undefined){qOffline();return true}
  if(d.qoffget!==undefined){qOffGet();return true}
  if(d.qoffdel!==undefined){qOffDel();return true}
  if(d.qoffstop!==undefined){if(QN)QN.cancelDownload().catch(()=>{});shClose();toast('Download stopped');return true}
  if(d.qtr!==undefined){const a=qTopA();S.qn.s.tr=qTq()?'':'tq';qQuiet();render();const e=a&&$('ay-'+a);if(e)e.scrollIntoView();toast('Urdu translation: '+qUrBy());return true}
  if(d.qrc!==undefined){qRcPick();return true}
  if(d.qrcs){S.qn.s.rc=d.qrcs;qQuiet();qStop();const m=$('qrcm');m&&m.remove();const b=document.querySelector('[data-qrc]');if(b)b.textContent='🎙 '+RCS[d.qrcs];toast('Reciter: '+RCI[d.qrcs]);return true}
  if(d.qrcx!==undefined){const m=$('qrcm');m&&m.remove();return true}
  if(d.qplay){const a=+d.qplay;if(qPlay&&qPlay.s===qSur&&qPlay.a===a&&!qPlay.b){qToggle()}else qStart(qSur,a,true);return true}
  if(d.qall!==undefined){if(qPlay&&qPlay.all&&qPlay.s===qSur){qToggle()}else qStart(qSur,qTopA()||1,true);return true}
  if(d.qbm){const b=S.qn.b,i=b.indexOf(d.qbm);if(i>=0)b.splice(i,1);else{b.unshift(d.qbm);if(b.length>300)b.length=300}qQuiet();const e=document.querySelector(`[data-qbm="${d.qbm}"]`);if(e)e.classList.toggle('on',i<0);toast(i>=0?'Bookmark removed':'Bookmarked');return true}
  if(d.qcopy){const s=qSur,j=+d.qcopy-1,m=QD.m[s-1],tx=`${QD.ar[s-1][j].join(' ').replace(/[\ue000-\uf8ff]/g,'').trim()} (${j+1})\n\n${qUr(s,j)}\n\n${QD.en[s-1][j]}\n— ${m[1]} ${s}:${j+1}`;navigator.clipboard.writeText(tx).then(()=>toast('Verse copied'),()=>toast('Could not copy'));return true}
  if(d.qg){S.qn.g=Math.max(1,Math.min(20,S.qn.g+ +d.qg));const t=gD();if(S.hab.some(h=>h.id==='qr')&&(S.qp[t]||[]).length>=S.qn.g)setDone(t,'qr',true);save();render();return true}
  return false}
/* ---------- v1.8: Tasbih ---------- */
