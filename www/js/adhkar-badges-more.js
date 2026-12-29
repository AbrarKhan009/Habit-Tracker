/* adhkar-badges-more: see README, 'Project structure' */
function adkList(){const L=DHX.map(x=>({id:x.id,t:x.n,a:x.a,l:x.l,e:x.tr}));if(DU)DU.forEach((c,ci)=>{if(c.g!=='Azkar')return;c.a.forEach((x,i)=>L.push({id:'z'+c.k+'i'+i,t:x.t,a:x.a,l:x.l,e:x.e}))});return L}
function vAdhkar(){if(!DU)return duWait();
  return `<p class="sub" style="margin:0 0 12px">Select your favourite dhikr to do every day. Each one you turn on shows on Home with a counter.</p>`+adkList().map(x=>{const h=S.hab.find(y=>y.id===x.id),on=!!h,n0=on&&h.t>0?h.t:3;
    return `<div class="card adk ${on?'on':''}"><div class="tog"><b>${esc(x.t)}</b><button class="sw ${on?'on':''}" data-adk="${x.id}" role="switch" aria-checked="${on}" aria-label="${esc(x.t)}"></button></div><p class="dua-ar adka" lang="ar" dir="rtl">${esc(x.a)}</p>${x.l?`<p class="dua-l adkl">${esc(x.l)}</p>`:''}<label class="adc"><span>Count per day</span><select data-dkc="${x.id}">${cntList(n0).map(n=>`<option value="${n}" ${n0===n?'selected':''}>${n} ${n===1?'time':'times'}</option>`).join('')}</select></label></div>`}).join('')}
/* how many times a day: the same choices on the dua list and in the three-dot menu */
const cntList=cur=>[...new Set([1,3,7,10,11,33,100,cur])].sort((a,b)=>a-b);
function adkAdd(id,n){const x=adkList().find(y=>y.id===id);if(!x)return false;if(S.hab.length>=40){toast('Maximum 40 goals — remove one first');return false}S.hab.push({id,n:x.t.slice(0,40),m:0,c:today(),e:'',t:n,a:(x.a||'').slice(0,1500),l:(x.l||'').slice(0,800),tr:(x.e||'').slice(0,800)});save();render();return true}
function setCount(id,n){const h=S.hab.find(x=>x.id===id);if(!h)return adkAdd(id,n)&&toast('Added to Home');const t=today(),c=dcGet(t,id);h.t=n;if(c>=n)setDone(t,id,true);else if(c>0&&isDone(t,id))setDone(t,id,false);save();render();toast('Count: '+n+(n===1?' time':' times')+' a day')}
function duClick(d){
  if(athClick(d)||trackClick(d))return true;
  if(d.bdgx!==undefined){const m=$('bdgm');m&&m.remove();return true}
  if(d.bdgsh!==undefined&&bdgCur){const I=bdgInfo(...bdgCur);shareCv(bdgImg(...bdgCur),'Badge: '+I.name,'Alhamdulillah! I earned the "'+I.name+'" badge ('+I.sub+') in the Azan app. Download it free: '+APPURL);return true}
  if(d.bdgv){const ty=d.bdgv[0],n=+d.bdgv.slice(1);if(bdgEarned().includes(d.bdgv))bdgShow(ty,n);else{const I=bdgInfo(ty,n);toast(I.name+': '+(ty==='p'?(n-prTotal())+' more prayers to go':'reach a '+n+'-day streak'))}return true}
  if(d.onbskip!==undefined){pvStop();S.noloc=true;save();if(onbGate){onbDone();return true}onbS=4;onbMsg='';onbDraw();return true}
  if(d.onbn!==undefined){pvStop();if(onbS===1&&!hasLoc())return true;onbS=Math.min(ONBN-1,onbS+1);if((!CAP||!hasLoc())&&(onbS===2||onbS===3))onbS=4;onbMsg='';onbDraw();return true}
  if(d.onbb!==undefined){pvStop();onbS=Math.max(0,onbS-1);if((!CAP||!hasLoc())&&(onbS===2||onbS===3))onbS=1;onbDraw();return true}
  if(d.onbdone!==undefined){onbDone();return true}
  if(d.onbgeo!==undefined){onbMsg='Finding your location…';onbDraw();useGeo(()=>{onbMsg='';onbDraw()});return true}
  if(d.onbr){const k=d.onbr;if(k==='ev')S.rem.ev=S.rem.ev?'':'21:30';else S.rem[k]=!S.rem[k];S.rem.on=true;save();onbDraw();return true}
  if(d.onbmn!==undefined){S.mn.show=!S.mn.show;save();onbDraw();return true}
  if(d.onbperm!==undefined){(async()=>{try{if(typeof LN!=='undefined'&&LN){const p=await LN.checkPermissions();if(p.display!=='granted')await LN.requestPermissions()}}catch(e){}onbS=3;onbDraw()})();return true}
  if(d.geo!==undefined){toast('Finding your location…');useGeo();return true}
  if(d.mnshow!==undefined){S.mn.show=!S.mn.show;if(!S.mn.show&&S.mn.on)mnOff();save();render();return true}
  if(d.mnt!==undefined){if(S.mn.on||perOpen())mnOff();else if(view==='period')mnOn();else mnSheet();return true}
  if(d.mnyes!==undefined){shClose();mnOn();toast('Menstrual Mode on — prayers are excused');return true}
  if(d.mnlen){S.mn.len=+d.mnlen;save();render();return true}
  if(d.pmon){pM+= +d.pmon;if(pM<0){pM=11;pY--}if(pM>11){pM=0;pY++}render();return true}
  if(d.pday){const k=d.pday,t=today(),y=S.mn.p.find(z=>k>=z[0]&&k<=(z[1]||addDays(z[0],9)));
    if(k>t){toast('You can only mark today or earlier');return true}
    shOpen(`<h3>${fmtDay(k)}</h3><div class="shl">${y?`<button data-pend="${k}">Period ended on this day</button>${y[0]!==k?`<button data-pst2="${k}">Period started on this day</button>`:''}<button class="red" data-prm="${y[0]}">Remove this period</button>`:`<button data-pst="${k}">Period started on this day</button>`}<button data-shx>Cancel</button></div>`);return true}
  if(d.pst){const k=d.pst,t=today();let e=addDays(k,S.mn.len-1);if(e>=t){if(perOpen()){shClose();toast('Finish your current period first');return true}S.mn.p.push([k,'']);S.mn.on=true}else S.mn.p.push([k,e]);S.mn.p.sort((a,b)=>a[0]<b[0]?-1:1);save();shClose();render();try{scheduleAll()}catch(_){}toast('Period start saved');return true}
  if(d.pst2){const k=d.pst2,y=S.mn.p.find(z=>k>=z[0]&&k<=(z[1]||addDays(z[0],9)));if(y){y[0]=k;if(y[1]&&y[1]<k)y[1]=k}save();shClose();render();return true}
  if(d.pend){const k=d.pend,y=S.mn.p.find(z=>k>=z[0]&&k<=(z[1]||addDays(z[0],9)));if(y){y[1]=k;if(!perOpen())S.mn.on=false}save();shClose();render();try{scheduleAll()}catch(_){}toast('Period end saved');return true}
  if(d.duretry!==undefined){duErr=false;duL=null;render();return true}
  if(d.prm){if(!confirm('Remove this period from your calendar?'))return true;S.mn.p=S.mn.p.filter(z=>z[0]!==d.prm);if(!perOpen())S.mn.on=false;save();shClose();render();try{scheduleAll()}catch(_){}toast('Period removed');return true}
  if(d.duplay){const h=+d.duplay;if(DA&&DA.h===h){if(DA.paused)DA.play().catch(()=>{});else DA.pause();render();return true}duStop();DA=new Audio('https://www.hisnmuslim.com/audio/ar/'+h+'.mp3');DA.h=h;DA.onended=DA.onpause=()=>render();DA.onerror=()=>{toast('Could not play — check your internet');DA=null;render()};DA.play().then(()=>render()).catch(()=>{});toast('Loading recitation…');return true}
  if(d.theme){S.theme=d.theme;save();render();return true}
  if(d.shx!==undefined){shClose();return true}
  if(d.hsur){go('quran');qOpen(d.hsur+':1');return true}
  if(d.adk){const id=d.adk,h=S.hab.find(x=>x.id===id);if(h){if(goalDel(id,!Object.values(S.hd).some(a=>a.includes(id))))toast('Removed from Home')}else if(adkAdd(id,+document.querySelector('[data-dkc="'+id+'"]')?.value||3))toast('Added to Home');return true}
  if(d.dos!==undefined){dodSheet();return true}
  if(d.dodd!==undefined){const t=today();if(S.dod[t])delete S.dod[t];else{S.dod[t]=1;toast('Dua of the day done ✓')}save();shClose();render();return true}
  if(d.dom!==undefined){if(!DU)return true;const [ci,i]=duDay(today());duSel=[ci,i];shOpen(`<h3>Dua of the day</h3><div class="shl"><button data-tab="dotd">Full details &amp; previous days</button><button data-dushare>Share as image</button><button data-shx>Cancel</button></div>`);return true}
  if(d.gm){const h=S.hab.find(x=>x.id===d.gm);if(h)shOpen(`<h3>${esc(h.n)}</h3>${h.t>0?`<p class="cntl">Count per day</p><div class="cnts">${cntList(h.t).map(n=>`<button class="${h.t===n?'on':''}" data-gmc="${n}" data-gmid="${h.id}" aria-pressed="${h.t===n}">${n}</button>`).join('')}</div>`:''}<div class="shl"><button data-gme="${h.id}">Edit goal</button><button class="red" data-gmr="${h.id}">Remove</button><button data-shx>Cancel</button></div>`);return true}
  if(d.gmc){shClose();setCount(d.gmid,+d.gmc);return true}
  if(d.gme){const id=d.gme;shClose();go('goals');editH=true;render();const el=document.querySelector('[data-hn="'+id+'"]');el&&el.scrollIntoView({block:'center'});return true}
  if(d.gmr){shClose();goalDel(d.gmr);return true}
  if(d.dks){dkSheet(d.dks);return true}
  if(d.dkt){const h=S.hab.find(x=>x.id===d.dkt),t=today();if(!h||isDone(t,h.id))return true;const r=S.dc[t]||(S.dc[t]={}),n=Math.min(h.t,(r[h.id]||0)+1);r[h.id]=n;try{navigator.vibrate&&navigator.vibrate(n>=h.t?[120,80,120]:25)}catch(e){}if(n>=h.t){setDone(t,h.id,true);whySet(t,'g:'+h.id,null);toast(h.n+' done ✓ MashaAllah')}save();render();dkSheet(h.id);return true}
  if(d.dutb!==undefined){tbToggle(duCur());render();return true}
  if(d.duuse!==undefined){const x=duCur();if(S.hab.some(h=>h.n===x.t)){toast('Already in your goals');return true}if(S.hab.length>=40){toast('Maximum 40 goals — delete one first');return true}let id;do{id='h'+Math.random().toString(36).slice(2,8)}while(S.hab.some(h=>h.id===id));S.hab.push({id,n:x.t.slice(0,40),m:0,c:today(),e:'',t:3,a:x.a.slice(0,1500),l:(x.l||'').slice(0,800),tr:(x.e||'').slice(0,800)});save();toast('Added to your daily goals (3× a day)');return true}
  if(d.qhome){go('quran');qOpen(d.qhome+':1');return true}
  if(d.hsug){if(S.hab.length<40&&!S.hab.some(x=>x.n===d.hsug)){let id;do{id='h'+Math.random().toString(36).slice(2,8)}while(S.hab.some(h=>h.id===id));S.hab.push({id,n:d.hsug,m:0,c:today()});save();render();toast('Goal added: '+d.hsug)}return true}
  if(d.duc!==undefined){duOpen=duOpen===+d.duc?-1:+d.duc;render();return true}
  if(d.du){duSel=d.du.split('.').map(Number);duLoad().then(()=>{if(view!=='duas')go('duas');duSel=d.du.split('.').map(Number);render();window.scrollTo(0,0)});return true}
  if(d.duback!==undefined){duSel=null;render();return true}
  if(d.dubm!==undefined){duBmOnly=!duBmOnly;render();return true}
  if(d.dusave!==undefined){const t=duCur().t,b=duBM(),k=b.indexOf(t);k<0?b.push(t):b.splice(k,1);S.dsv=b;save();toast(k<0?'Saved':'Removed from saved');render();return true}
  if(d.ducopy!==undefined){const x=duCur();navigator.clipboard.writeText(`${x.t}\n\n${x.a}\n\n${x.u?x.u+'\n\n':''}${x.l?x.l+'\n\n':''}${x.e}${x.s?'\n— '+x.s:''}`).then(()=>toast('Dua copied'));return true}
  if(d.dushare!==undefined){duSharePick();return true}
  if(d.dubg!==undefined){duBg=+d.dubg;duSharePick();return true}
  if(d.dsx!==undefined){$('dsm').remove();return true}
  if(d.dsgo!==undefined){$('dsm').remove();duShare();return true}
  return false}
function vMore(){return `<div class="card"><div class="tog"><div><b>Scrolling info bar</b><p style="margin:0">Shows next prayer, qaza, streak and goals in a moving line at the top.</p></div><button class="sw ${tkOn()?'on':''}" data-tkon role="switch" aria-checked="${tkOn()}" aria-label="Scrolling info bar"></button></div></div><div class="card"><div class="fgrid">${FTILES}${PTILE}</div></div><div class="actions"><button class="btn ghost" data-wnopen>✨ What’s New</button><button class="btn ghost" data-wgopen>🧭 App guide</button></div>`}
const APPURL='https://abrarkhan009.github.io/Habit-Tracker/';
const PB=[[5,'Initiator'],[10,'Committed'],[15,'Steady'],[20,'Devoted'],[40,'Forty Strong'],[50,'Dedicated'],[100,'Centurion'],[200,'Persistent'],[300,'Resolute'],[500,'Steadfast'],[700,'Unwavering'],[1000,'Thousand Sujood'],[2000,'Pillar of Faith'],[5000,'Mountain of Faith'],[10000,'Lifelong Worshipper']];
const SBD=[[7,'One Week Strong'],[30,'One Month Strong'],[100,'Hundred Days Strong']];
const kfmt=n=>n>=1000?n/1000+'k':''+n;
const pDay=k=>((S.days[k]||'').slice(0,5).match(/p/g)||[]).length;
function prTotal(){let n=0;for(const k in S.days)n+=pDay(k);return n}
function prStreak(){const ok=k=>pDay(k)===5||inPer(k);let k=today(),n=0;if(!ok(k))k=addDays(k,-1);for(let i=0;i<4000&&ok(k);i++){if(!inPer(k))n++;k=addDays(k,-1)}return n}
function bdgEarned(){const t=prTotal(),sk=prStreak();return [...PB.filter(b=>t>=b[0]).map(b=>'p'+b[0]),...SBD.filter(b=>sk>=b[0]).map(b=>'s'+b[0])]}
const coin=(n,on,big)=>`<span class="coin ${on?'':'off'} ${big?'cbig':''}">${kfmt(n)}</span>`;
function bdgNext(){const t=prTotal(),nx=PB.find(b=>t<b[0]),pv=[...PB].reverse().find(b=>t>=b[0]);return {t,nx,pv}}
function bdgHome(){const {t,nx}=bdgNext();if(!nx)return '';const pv=[0,...PB.map(b=>b[0])].filter(n=>n<=t).pop();return `<button class="card hg bdh" data-tab="history">${coin(nx[0],false)}<div><b>Next badge: ${nx[1]}</b><small>${nx[0]-t} ${nx[0]-t===1?'prayer':'prayers'} away · ${t} offered</small><span class="bbar"><i style="width:${Math.round((t-pv)/(nx[0]-pv)*100)}%"></i></span></div><span class="chev">›</span></button>`}
function bdgCheck(){if(!S||!S.days)return;const e=bdgEarned();if(S.bdg===null||S.bdg===undefined){S.bdg=e;save();return}const nw=e.filter(x=>!S.bdg.includes(x));if(!nw.length)return;S.bdg=[...S.bdg,...nw].slice(-40);save();const pb=nw.filter(x=>x[0]==='p').map(x=>+x.slice(1)),sb=nw.filter(x=>x[0]==='s').map(x=>+x.slice(1));bdgShow(sb.length?'s':'p',sb.length?Math.max(...sb):Math.max(...pb))}
function bdgInfo(ty,n){const b=(ty==='p'?PB:SBD).find(x=>x[0]===n);return {n,name:b?b[1]:'',sub:ty==='p'?'Offered '+n+' prayers':n+'-day prayer streak',msg:ty==='p'?(n<=20?'Building a prayer habit is not easy, but you are off to a great start!':n<=200?'Your consistency is growing. Keep your prayers on time!':'MashaAllah! Steadfast in prayer — may Allah accept it.'):'Every prayer, every day. May Allah keep you steadfast!'}}
let bdgCur=null;
function bdgShow(ty,n){bdgCur=[ty,n];const I=bdgInfo(ty,n);let m=$('bdgm');if(!m){m=document.createElement('div');m.id='bdgm';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');document.body.appendChild(m)}
  m.innerHTML=`<button class="bdx" data-bdgx aria-label="Close">✕</button><div class="bdc"><div class="spk">✦ ✧ ✦</div>${coin(n,true,true)}<h2>${esc(I.name.toUpperCase())}</h2><p class="bds">${esc(I.sub)}</p><svg class="bdl" viewBox="0 0 300 30" aria-hidden="true"><path d="M0 26h110a12 12 0 0 1 16-10a24 24 0 0 1 48 0a12 12 0 0 1 16 10h110" fill="none" stroke="#fff" stroke-width="2"/></svg><p>${esc(I.msg)}</p></div><button class="btn ghost bdsh" data-bdgsh>Share</button>`}
function bdgImg(ty,n){const I=bdgInfo(ty,n),W=1080,H=1350,cv=document.createElement('canvas'),c=cv.getContext('2d');cv.width=W;cv.height=H;const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#13294a');g.addColorStop(1,'#06101e');c.fillStyle=g;c.fillRect(0,0,W,H);bgPat(c,W,H,'stars');
  const cx=W/2,cy=520;c.fillStyle='#f3c34a';c.beginPath();c.arc(cx,cy,190,0,7);c.fill();c.fillStyle='#ffd66b';c.beginPath();c.arc(cx,cy,140,0,7);c.fill();c.fillStyle='#c98f16';c.font='800 120px Figtree,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(kfmt(n),cx,cy+6);
  c.textBaseline='top';c.fillStyle='#f3c34a';c.font='700 72px Figtree,sans-serif';c.fillText(I.name.toUpperCase(),cx,780);c.fillStyle='#fff';c.font='44px Figtree,sans-serif';c.fillText(I.sub,cx,880);c.font='36px Figtree,sans-serif';c.globalAlpha=.85;c.fillText('Keeping my prayers on time with Azan',cx,960);c.globalAlpha=1;
  c.fillStyle='rgba(0,0,0,.3)';c.fillRect(0,H-110,W,110);c.fillStyle='#fff';c.font='600 34px Figtree,sans-serif';c.fillText('Azan: Prayer Times & Dua · free app',cx,H-88);c.font='26px Figtree,sans-serif';c.globalAlpha=.85;c.fillText(APPURL.replace('https://',''),cx,H-44);c.globalAlpha=1;return cv}
async function shareCv(cv,title,text){duPl();
  try{if(SHARE&&FSY){const r=await FSY.writeFile({path:'share.png',data:cv.toDataURL('image/png').split(',')[1],directory:'CACHE'});await SHARE.share({title,text,files:[r.uri],dialogTitle:title});return}
    const bl=await new Promise(r=>cv.toBlob(r,'image/png')),f=new File([bl],'share.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title,text});return}
    const a=document.createElement('a');a.href=URL.createObjectURL(bl);a.download='share.png';a.click()}catch(e){if(!/cancel/i.test(e&&e.message||''))toast('Could not share')}}
function vProfile(){const nm=AU?(AU.name||(AU.email||'').split('@')[0]):'';const em=AU?(AU.via==='username'?AU.email.split('@')[0]+' (username)':AU.email):'';
  return `<div class="card pcard"><div class="av">${AU?esc((nm||'?')[0].toUpperCase()):'👤'}</div><div>${AU?`<b>${esc(nm)}</b><small>${esc(em)}</small>`:`<b>Not signed in</b><small>Sign in under More → Settings to back up your data</small>`}</div></div>
`+vRewards()}
function vRewards(){const t=today(),pd=inPer(t)?5:pDay(t),gd=goalsL().filter(x=>isDone(t,x.id)).length,gn=goalsL().length,left=(5-pd)+(gn-gd),sk=prStreak(),{t:tot,nx}=bdgNext(),earned=bdgEarned();
  const seg=(v,n,col)=>`<i style="flex:${n||0.0001};background:linear-gradient(90deg,${col} ${n?v/n*100:0}%,var(--line) 0)"></i>`;
  let h=`<div class="card"><h3 style="margin:0 0 10px">${left>0?`Complete ${left} more ${left===1?'item':'items'} today`:'All done today — MashaAllah!'}</h3><div class="tbar">${seg(pd,5,'var(--ok)')}${seg(gd,gn,'var(--gold)')}</div><div class="tleg"><span><i style="background:var(--ok)"></i>${pd}/5 Prayers</span><span><i style="background:var(--gold)"></i>${gd}/${gn} Goals</span></div></div>`;
  h+=`<div class="card skc"><b>Prayer streak</b><div class="skn">${sk}<span>✦</span></div><small>${sk===1?'Day':'Days'} with all 5 prayers offered</small><p>Offer all five prayers every day to build your streak. Period days are excused and don’t break it.</p></div>`;
  h+=`<h3 class="dgh">Recent days</h3><div class="card rdl">`;for(let i=1;i<=6;i++){const k=addDays(t,-i),n=pDay(k),g=goalsL().filter(x=>isDone(k,x.id)).length,ex=inPer(k);h+=`<button data-tab="qaza" class="rd"><span class="rdc" style="--p:${ex?100:n*20}%"></span><div><b>${i===1?'Yesterday, ':''}${shortDay(k)}</b><small>${ex?'Excused (period)':n+'/5 prayers'} · ${g}/${gn} goals</small></div><span class="chev">›</span></button>`}h+=`</div>`;
  const pv=[0,...PB.map(b=>b[0])].filter(n=>n<=tot).pop();
  h+=`<h3 class="dgh">Badges</h3><div class="card">${nx?`<div class="bnx">${coin(nx[0],false)}<span>Your next badge is <b>${nx[0]-tot}</b> ${nx[0]-tot===1?'prayer':'prayers'} away.</span></div><div class="bbar2"><span class="bbar"><i style="width:${Math.round((tot-pv)/(nx[0]-pv)*100)}%"></i></span><small>${tot}/${nx[0]}</small></div>`:'<p>You earned every prayer badge. MashaAllah!</p>'}<div class="bgrid">${PB.map(b=>`<button data-bdgv="p${b[0]}" aria-label="${b[1]}: ${earned.includes('p'+b[0])?'earned':'locked'}">${coin(b[0],earned.includes('p'+b[0]))}</button>`).join('')}</div></div>`;
  h+=`<div class="card"><h3 style="margin-top:0">Streak badges</h3><div class="bgrid">${SBD.map(b=>`<button data-bdgv="s${b[0]}" aria-label="${b[1]}: ${earned.includes('s'+b[0])?'earned':'locked'}">${coin(b[0],earned.includes('s'+b[0]))}<small>${b[0]} days</small></button>`).join('')}</div></div>`;
  return h}
