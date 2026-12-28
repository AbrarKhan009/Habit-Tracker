/* duas: see README, 'Project structure' */
/* ---------- Duas (data: fitrahive/dua-dhikr, MIT) ---------- */
let DU=null,duL=null,duOpen=-1,duSel=null,duQ='',duBmOnly=false,duBg=0;
const DUBG=[['#1f7a52','#0d4730'],['#e0485a','#9e0f20'],['#22344a','#0a1220','arch'],['#13294a','#030a16','stars'],['#0e4a47','#06302d','geo'],['#6b3f86','#25103a','geo'],['#a8782a','#4a2f08','arch'],['#2c2c2c','#000000','stars']];
function bgPat(c,W,H,t){if(!t)return;c.save();c.strokeStyle='rgba(255,255,255,.13)';c.fillStyle='rgba(255,255,255,.55)';c.lineWidth=3;
  if(t==='arch'){for(let i=0;i<6;i++){const x=W*(i/5);c.beginPath();c.ellipse(x,H*1.05,W*.42,H*.75,0,Math.PI,2*Math.PI);c.stroke()}c.beginPath();c.ellipse(W/2,H*1.1,W*.7,H*.95,0,Math.PI,2*Math.PI);c.stroke()}
  if(t==='stars'){let r=7;const rnd=()=>(r=(r*9301+49297)%233280)/233280;for(let i=0;i<140;i++){c.globalAlpha=.25+rnd()*.6;c.beginPath();c.arc(rnd()*W,rnd()*H,1+rnd()*2.4,0,7);c.fill()}c.globalAlpha=.35;c.fillStyle='#fff';c.beginPath();c.arc(W-130,70,46,0,Math.PI*2);c.arc(W-110,58,40,0,Math.PI*2);c.fill('evenodd')}
  if(t==='geo'){const s=150;for(let y=0;y<H+s;y+=s)for(let x=0;x<W+s;x+=s){c.strokeRect(x-40,y-40,80,80);c.save();c.translate(x,y);c.rotate(Math.PI/4);c.strokeRect(-40,-40,80,80);c.restore()}}
  c.restore()}
let SHARE=null,FSY=null;function duPl(){if(CAP&&!SHARE){SHARE=capacitorExports.registerPlugin('Share');FSY=capacitorExports.registerPlugin('Filesystem')}}
/* first comes one flat list in the owner's order (duas/order.json), with the framed card; then every category unchanged */
function duTop(mine,order,cats){const f=x=>({t:x.t,a:x.a,e:x.e,u:x.u,s:x.s,n:x.n,l:x.l||'',b:x.b||'',fr:true});
  const a=order.map(r=>r[0]==='mine'?mine.find(x=>x.id===r[1]):((cats.find(c=>c.g.toLowerCase()===r[0]&&c.n===r[1])||{a:[]}).a[r[2]])).filter(Boolean).map(f);
  return a.length?[{g:'',n:'Duas',i:'🤲',a,flat:true},...cats]:cats}
/* a dua in the top list also sits in its category: search and dua of the day count it once */
function duOnce(){const seen=new Set(),o=[];DU.forEach((c,ci)=>c.a.forEach((x,i)=>{if(!seen.has(x.a)){seen.add(x.a);o.push([ci,i,x])}}));return o}
function duLoad(){if(DU)return Promise.resolve(DU);return duL||(duL=Promise.all([fetch('duas/duas.json').then(r=>r.json()),fetch('duas/mine.json').then(r=>r.json()).catch(()=>[]),fetch('duas/order.json').then(r=>r.json()).catch(()=>[])]).then(([j,mine,order])=>{const a=[];j.daily.forEach(c=>a.push({g:'Daily',n:c[0],i:c[1],a:c[2]}));j.azkar.forEach(c=>a.push({g:'Azkar',n:c[0],i:c[1],a:c[2]}));a.forEach((c,k)=>c.k=k);DU=duTop(mine,order,a);if(view==='duas'||view==='today')render();return DU}).catch(()=>{duL=null;duErr=true;if(['duas','dotd','adhkar'].includes(view))render()}))}
let duErr=false;
function duWait(){if(duErr)return '<div class="card"><p>Could not load the duas. Check your internet, then try again.</p><button class="btn" data-duretry>Try again</button></div>';duLoad().then(()=>{if(['adhkar','dotd','duas'].includes(view))render()});return '<div class="card"><p class="note">Loading duas…</p></div>'}
/* saved duas live in the saved data (so they sync); older phones kept them in 'dua-bm' */
function duBM(){try{const old=localStorage.getItem('dua-bm');if(old){const a=JSON.parse(old);if(Array.isArray(a))S.dsv=[...new Set([...(S.dsv||[]),...a.filter(x=>typeof x==='string'&&x.length&&x.length<=200)])].slice(0,300);localStorage.removeItem('dua-bm');save()}}catch(e){}return S.dsv||[]}
const duCat=c=>(c.g||'')+'|'+(c.n||''),duKey=x=>tbKey(x.a);
/* positions of a category's duas in the user's order */
const duOrder=c=>ordBy(c.a.map((x,i)=>i),i=>duKey(c.a[i]),S.ord.du[duCat(c)]);
const duRows=(c,ci)=>duOrder(c).map(i=>`<button class="dli drr" data-du="${ci}.${i}" data-k="${duKey(c.a[i])}"><span class="drl">${esc(c.a[i].t)}</span>${DRG}</button>`).join('');
const duBox=(c,ci)=>`<div data-sort="du" data-cat="${esc(duCat(c))}">${duRows(c,ci)}</div>${ordChanged(c.a.map(duKey),S.ord.du[duCat(c)])?`<button class="dli" data-ordx="${ci}">↺ Reset order</button>`:''}`;
function duList(){const bm=duBM(),q=duQ.trim().toLowerCase();
  if(q||duBmOnly){const r=[];duOnce().forEach(([ci,i,x])=>{const c=DU[ci];if((!duBmOnly||bm.includes(x.t))&&(!q||(x.t+' '+x.e+' '+x.l+' '+c.n).toLowerCase().includes(q)))r.push(`<button class="dli" data-du="${ci}.${i}"><b>${esc(x.t)}</b><small>${c.i} ${esc(c.n)}</small></button>`)});
    return `<div class="card dl">${r.join('')||`<p class="note">${duBmOnly?'No saved duas yet — tap ☆ Save on a dua.':'Nothing found.'}</p>`}</div>`}
  let h='',g='';DU.forEach((c,ci)=>{if(c.flat){h+=`<div class="card dcat dtop">${duBox(c,ci)}</div>`;return}if(c.g!==g){g=c.g;h+=`<h3 class="dgh">${g}</h3>`}
    h+=`<div class="card dcat"><button class="dch" data-duc="${ci}" aria-expanded="${duOpen===ci}"><span class="dic">${c.i}</span><b>${esc(c.n)}</b><small>${c.a.length}</small><span class="dar">${duOpen===ci?'▴':'▾'}</span></button>${duOpen===ci?duBox(c,ci):''}</div>`});
  return h}
function vDuas(){if(!DU)return duWait();
  if(duSel)return duDetail();
  return `<div class="dsr"><input id="duq" type="search" placeholder="Search duas, e.g. travel" value="${esc(duQ)}" aria-label="Search duas"><button class="chip ${duBmOnly?'on':''}" data-dubm aria-pressed="${duBmOnly}">${duBmOnly?'★':'☆'} Saved</button></div><div id="dul">${duList()}</div>
  <p class="note">The first list was chosen by the app owner. Duas in the categories are from the open “dua-dhikr” collection (MIT licence). Always check a reference you are unsure of with a scholar.</p>`}
function duDetail(full=true){const [ci,i]=duSel,c=DU[ci],x=c.a[i],bm=duBM().includes(x.t),od=duOrder(c),at=od.indexOf(i),nx=at+1<od.length?[ci,od[at+1]]:ci+1<DU.length?[ci+1,duOrder(DU[ci+1])[0]]:null;
  return `${full?`<button class="btn ghost dback" data-duback>‹ ${c.i} ${esc(c.n)}</button>`:''}
  <div class="card${x.fr?' duf':''}"><h3 style="margin-top:0">${esc(x.t)}</h3>
  <p class="dua-ar" lang="ar" dir="rtl">${esc(x.a)}</p>${x.u?`<p class="dua-u" lang="ur" dir="rtl">${esc(x.u)}</p>`:''}${x.l?`<p class="dua-l">${esc(x.l)}</p>`:''}
  <h4>Translation</h4><p>${esc(x.e)}</p>${x.n?`<h4>Note</h4><p>${esc(x.n)}</p>`:''}${x.b?`<h4>Benefit</h4><p>${esc(x.b)}</p>`:''}${x.s?`<h4>Reference</h4><p class="dsrc">${esc(x.s)}</p>`:''}
  <div class="dtool"><button class="chip" data-dushare>⤴ Share image</button><button class="chip" data-ducopy>⧉ Copy</button><button class="chip ${bm?'on':''}" data-dusave aria-pressed="${bm}">${bm?'★ Saved':'☆ Save'}</button><button class="chip" data-duuse>🎯 Add to daily goals</button><button class="chip ${tbHas(x)?'on':''}" data-dutb aria-pressed="${tbHas(x)}">${tbHas(x)?'✓ In Tasbih':'📿 Add to Tasbih'}</button></div></div>
  ${full&&nx?`<button class="card qzc" data-du="${nx[0]}.${nx[1]}"><div><small>Next</small><b>${esc(DU[nx[0]].a[nx[1]].t)}</b></div><span class="chev">›</span></button>`:''}`}
function duImg(x,bg){const W=1080,P=80,cv=document.createElement('canvas'),c=cv.getContext('2d');
  const wrap=(t,f,w)=>{c.font=f;const o=[];let ln='';for(const wd of t.split(/\s+/)){const tt=ln?ln+' '+wd:wd;if(c.measureText(tt).width>w&&ln){o.push(ln);ln=wd}else ln=tt}if(ln)o.push(ln);return o};
  const FT='700 48px sans-serif',FA='80px IndoPak,"Noto Naskh Arabic",serif',FE='38px sans-serif',FR='600 32px sans-serif',w=W-2*P;
  const tl=wrap(x.t,FT,w),al=wrap(x.a,FA,w),el=wrap(x.e,FE,w),rl=wrap(x.s,FR,w);
  const H=P+tl.length*62+56+al.length*160+50+el.length*54+28+rl.length*44+P+90;cv.width=W;cv.height=H;
  const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,bg[0]);g.addColorStop(1,bg[1]);c.fillStyle=g;c.fillRect(0,0,W,H);bgPat(c,W,H,bg[2]);
  c.fillStyle='#fff';c.textBaseline='top';let y=P;c.font=FT;tl.forEach(l=>{c.fillText(l,P,y);y+=62});
  y+=18;c.fillRect(P,y,w,2);y+=38;c.font=FA;c.direction='rtl';c.textAlign='right';al.forEach(l=>{c.fillText(l,W-P,y);y+=160});
  c.direction='ltr';c.textAlign='left';c.fillRect(P,y,w,2);y+=40;c.font=FE;el.forEach(l=>{c.fillText(l,P,y);y+=54});y+=24;c.font=FR;rl.forEach(l=>{c.fillText(l,P,y);y+=44});
  c.fillStyle='rgba(0,0,0,.32)';c.fillRect(0,H-90,W,90);c.fillStyle='#fff';c.textAlign='left';c.font='600 30px sans-serif';c.fillText('Azan: Prayer Times & Dua · free app',P,H-80);c.font='24px sans-serif';c.globalAlpha=.85;c.fillText(APPURL.replace('https://',''),P,H-40);c.globalAlpha=1;return cv}
function duCur(){return DU[duSel[0]].a[duSel[1]]}
function duDay(k){const a=duOnce();const n=a.length,g=(x,y)=>y?g(y,x%y):x;let st=37;while(g(st,n)!==1)st++;const d=Math.round((parse(k)-new Date(2024,0,1))/864e5);return a[((d*st)%n+n)%n]}
function vDotd(){if(!DU)return duWait();
  const t=today(),[ci,i]=duDay(t);duSel=[ci,i];let prev='';
  for(let j=1;j<=6;j++){const k=addDays(t,-j),[a,b,x]=duDay(k);prev+=`<button class="card qzc" data-du="${a}.${b}"><div><small>${shortDay(k)}</small><b>${esc(x.t)}</b></div><span class="chev">›</span></button>`}
  return `<p class="sub" style="margin:0 0 10px">${fmtDay(t)} · a new dua every day</p>`+duDetail(false)+`<h3 class="dgh">Previous days</h3>${prev}`}
function duSharePick(){let m=$('dsm');if(m)m.remove();m=document.createElement('div');m.id='dsm';m.className='modal';
  m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="Share dua as image"><h3>Share this Dua</h3><p style="margin:0 0 8px">Pick a background. The image includes a link to download the app.</p><img id="dsimg" alt="Dua image preview" style="width:100%;max-height:52vh;object-fit:contain;border-radius:10px"><div class="dbgs">${DUBG.map((b,k)=>`<button class="dbg ${k===duBg?'on':''}" data-dubg="${k}" style="background:linear-gradient(135deg,${b[0]},${b[1]})" aria-label="Background ${k+1}">${b[2]==='arch'?'⌒':b[2]==='stars'?'☾':b[2]==='geo'?'✧':''}</button>`).join('')}</div><div class="actions"><button class="btn ghost" data-dsx>Cancel</button><button class="btn" data-dsgo>Share image</button></div></div>`;
  document.body.appendChild(m);$('dsimg').src=duImg(duCur(),DUBG[duBg]).toDataURL('image/png')}
async function duShare(){const x=duCur();return shareCv(duImg(x,DUBG[duBg]),x.t,'Salam! I am sharing this Dua from the Azan app: '+x.t+'. Download the free app and get access to all its duas: '+APPURL);duPl();const cv=null;
  try{if(SHARE&&FSY){const r=await FSY.writeFile({path:'dua.png',data:cv.toDataURL('image/png').split(',')[1],directory:'CACHE'});await SHARE.share({title:x.t,files:[r.uri]});return}
    const bl=await new Promise(r=>cv.toBlob(r,'image/png')),f=new File([bl],'dua.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:x.t});return}
    const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='dua.png';a.click()}catch(e){if(!/cancel/i.test(e&&e.message||''))toast('Could not share')}}
const dcGet=(k,id)=>(S.dc[k]||{})[id]||0;
