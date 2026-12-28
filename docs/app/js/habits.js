/* habits: see README, 'Project structure' */
const Q=[
 ['Say: My servants who have wronged themselves, do not lose hope in Allah’s mercy. Allah forgives all sins.','Az-Zumar 39:53 (meaning)'],
 ['Allah loves those who keep turning back to Him, and loves those who keep themselves pure.','Al-Baqarah 2:222 (meaning)'],
 ['Those who strive hard for Our sake, We will surely guide them to Our paths.','Al-Ankabut 29:69 (meaning)'],
 ['Whoever is mindful of Allah, He will make a way out for him, and provide for him from where he does not expect.','At-Talaq 65:2–3 (meaning)'],
 ['So surely with hardship comes ease. Surely with hardship comes ease.','Ash-Sharh 94:5–6 (meaning)'],
 ['Tell the believing men to lower their gaze and guard their chastity. That is purer for them.','An-Nur 24:30 (meaning)'],
 ['Allah does not burden a soul beyond what it can bear.','Al-Baqarah 2:286 (meaning)'],
 ['Every child of Adam makes mistakes, and the best of those who make mistakes are those who repent.','Hadith, Tirmidhi (meaning)'],
 ['The strong one is not the one who overpowers others, but the one who controls himself.','Hadith, Bukhari (meaning)'],
 ['Whoever guards what is between his jaws and between his legs, I guarantee him Paradise.','Hadith, Bukhari (meaning)'],
 ['Whoever cannot marry yet should fast, for fasting is a shield for him.','Hadith, Bukhari & Muslim (meaning)']];
const GOALS=[1,3,7,14,21,30,40,60,90,180,365];
const dd=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const rels=()=>{const sd=K().sd;return Object.keys(sd).filter(k=>sd[k]==='r').sort()};
function streakStart(){const r=rels();if(!r.length)return null;const l=r[r.length-1];return K().rt[l]||parse(addDays(l,1)).getTime()}
function elapsed(){const s=streakStart();return s===null?null:Math.max(0,Date.now()-s)}
function longest(){const r=rels();let best=0;for(let i=1;i<r.length;i++)best=Math.max(best,dd(r[i-1],r[i])-1);const e=elapsed();return Math.max(best,e===null?0:Math.floor(e/864e5))}
function clockTxt(){const e=elapsed();if(e===null)return 'No slip recorded yet';const h=Math.floor(e/36e5)%24,m=Math.floor(e/6e4)%60,s=Math.floor(e/1e3)%60;return `${h}h ${String(m).padStart(2,'0')}m ${String(s).padStart(2,'0')}s on top`}
function cheer(d){if(d===0)return 'Today is day one. One day at a time — just win today.';if(d<3)return 'Great start. The first days are the hardest; keep going.';if(d<7)return 'Your nafs is getting weaker every day you say no.';if(d<14)return 'Over a week! Your mind is starting to reset. Don’t trade this for a moment.';if(d<30)return 'Strong. Guard your eyes and your phone — that is where most slips start.';if(d<90)return 'MashaAllah, real discipline. Keep thanking Allah for this strength.';return 'MashaAllah! This is who you are now. Stay humble and keep making dua.'}
let urge=false,slipped=false;
function slipCard(){const c={};let n=0,last=null;Object.keys(S.why).sort().forEach(k=>{const v=(S.why[k]||{})[K().key];if(v){n++;last=k;v.split(',').forEach(r=>c[r]=(c[r]||0)+1)}});
  const rs=Object.entries(c).sort((a,b)=>b[1]-a[1]);if(!n)return '';const mx=rs[0][1];
  return `<div class="card"><h3>What leads to your slips</h3><p>${n} ${n===1?'slip':'slips'} with reasons. Biggest trigger: <b>${WHYL[rs[0][0]]}</b>.</p>
  ${rs.slice(0,6).map(([r,v])=>`<div class="wb"><span>${WHYL[r]}</span><div class="bar"><i style="width:${Math.round(v*100/mx)}%"></i></div><b>${v}</b></div>`).join('')}
  ${last?`<p style="margin:10px 0 0">Last slip: <b>${shortDay(last)}</b> — ${esc(whyLabel(S.why[last][K().key]))}${K().sn[last]?`<br><i>“${esc(K().sn[last])}”</i>`:''}</p>`:''}</div>`}
function vSinOne(){
  const{sd,sx,sn,key}=K(),info=sinInfo();
  const e=elapsed(),days=e===null?0:Math.floor(e/864e5),t=today(),s=sd[t];
  const next=GOALS.find(g=>g>days)||days+1,prev=[0,...GOALS].filter(g=>g<=days).pop()||0,pct=Math.round((days-prev)*100/Math.max(1,next-prev));
  const all=[info.q,...Q.filter((x,i)=>![5,9,10].includes(i))],q=all[(Math.floor(Date.now()/864e5)+days)%all.length];
  const month=t.slice(0,7),relM=rels().filter(k=>k.startsWith(month)).reduce((n,k)=>n+(sx[k]||1),0);
  let strip='';for(let i=13;i>=0;i--){const k=addDays(t,-i),v=sd[k]||'',dt=parse(k);strip+=`<button class="${v}" data-sd="${k}" aria-label="${fmtDay(k)}${v==='c'?', clean':v==='r'?', slipped':''}"><span>${['Su','Mo','Tu','We','Th','Fr','Sa'][dt.getDay()]}</span><b>${dt.getDate()}</b></button>`}
  return `<div class="streak"><div class="dn" id="sdays">${days}</div><div class="dl">${days===1?'day':'days'} clean</div><div class="clock" id="sclock">${clockTxt()}</div>
   <div class="bar"><i style="width:${pct}%"></i></div><div class="goal">Next goal: ${next} ${next===1?'day':'days'} · ${next-days} to go</div></div>
  ${slipped?`<div class="card"><h3>A slip is not the end</h3><p style="margin:0">Make sincere tawbah, pray, and start again right now.${trNow().t==='gheebah'?' If you hurt someone with your words, make du‘a for them and seek their forgiveness where you can.':''} Allah loves those who keep coming back to Him. Your best streak of ${longest()} days still counts — you can beat it.</p></div>`:`<div class="quote"><p>${cheer(days)}</p></div>`}
  <div class="ask"><h3>Did you stay clean today?</h3><div class="seg"><button class="p ${s==='c'?'on':''}" data-clean="c">✓ Yes, stayed clean</button><button class="m ${s==='r'?'on':''}" data-clean="r">✗ No, I slipped</button></div>${s==='r'?`<div class="cnt" style="margin-top:12px">Slips today <button class="ib" data-sx="-1" aria-label="One less slip">−</button><b>${sx[t]||1}</b><button class="ib" data-sx="1" aria-label="One more slip">+</button></div>`:''}</div>
  <button class="btn ${urge?'warn':''}" style="width:100%;margin-bottom:12px" data-urge>${urge?'Close':'I’m feeling an urge right now'}</button>
  ${urge?`<div class="card urge"><h3>Do this now — the urge passes in 10–15 minutes</h3><ol>${info.steps.map(x=>`<li>${x}</li>`).join('')}</ol><p class="qar" lang="ar" dir="rtl">${info.dua}</p></div>`:''}
  <div class="quote"><p>${q[0]}</p><small>${q[1]}</small></div>
  ${(()=>{const t=today(),k=sd[t]==='r'?t:Object.keys(sd).filter(x=>sd[x]==='r'&&x>=addDays(t,-6)&&!whyGet(x,key)).sort().pop();return k&&!whyGet(k,key)?`<button class="btn ghost" style="width:100%;margin-bottom:12px" data-slipwhy="${k}">Add what led to the slip${k===t?'':' on '+shortDay(k)}</button>`:''})()}
  ${slipCard()}
  <div class="card">${mcal(sY,sM,'smon','Tap a day to set or change it',(k,d,fut)=>`<button class="${sd[k]||''} ${k===t?'today':''}" data-sd="${k}" ${fut?'disabled':''} aria-label="${fmtDay(k)}${sd[k]==='c'?', clean':sd[k]==='r'?', slipped':''}${sx[k]?', '+sx[k]+' slips':''}"><span class="d">${d}</span>${sx[k]?`<small class="sxn">×${sx[k]}</small>`:''}</button>`)}
  ${(()=>{const pre=ymd(new Date(sY,sM,1)).slice(0,8),ks=Object.keys(sd).filter(k=>k.startsWith(pre));return `<p style="margin:10px 0 0">${MON[sM]}: <b class="okt">${ks.filter(k=>sd[k]==='c').length}</b> clean days marked · <b class="badt">${ks.filter(k=>sd[k]==='r').reduce((n,k)=>n+(sx[k]||1),0)}</b> slips</p>`})()}
  <div class="legend"><span><i style="background:var(--okbg);border:1px solid var(--ok)"></i>Clean</span><span><i style="background:var(--missbg);border:1px solid var(--miss)"></i>Slipped</span></div></div>
  <div class="stats"><div><b>${longest()}</b><small>Best streak</small></div><div><b>${Object.values(sd).filter(v=>v==='c').length}</b><small>Clean check-ins</small></div><div><b>${relM}</b><small>Slips this month</small></div></div>
  <p class="note">Only you can see this. It counts full days since your last slip.</p>`}
function sinDays(){const e=elapsed();return e===null?0:Math.floor(e/864e5)}
setInterval(()=>{if(view!=='sin')return;const c=$('sclock'),d=$('sdays');if(c)c.textContent=clockTxt();if(d&&+d.textContent!==sinDays())render()},1000);
const PQ=['Don’t wait to feel motivated. Start for just 2 minutes — motivation comes after you start.','You don’t have to do it perfectly. You just have to do it today.','Small steps every day beat big plans you never start.','The best deeds to Allah are those done consistently, even if small. (Hadith, Bukhari — meaning)','Future you is built by what you do today, not by what you plan for tomorrow.','Pick the hardest one and do it first. Everything after feels easy.','Missed yesterday? Never miss two days in a row.'];
let editH=false,TM=null;try{TM=JSON.parse(localStorage.getItem(LS+'-timer')||'null')}catch(e){}
const isDone=(k,id)=>(S.hd[k]||[]).includes(id);
function endTxt(h){if(!h.e)return '';const l=Math.round((parse(h.e)-parse(today()))/864e5);return `<small class="${l<0?'badt':l<=3?'warnt':''}">${l<0?'Time limit ended '+shortDay(h.e):l===0?'Last day today':(l+1)+' days left · until '+shortDay(h.e)}</small>`}
function setDone(k,id,on){let a=(S.hd[k]||[]).filter(x=>x!==id);if(on)a.push(id);if(a.length)S.hd[k]=a;else delete S.hd[k]}
/* v1.7.1: Career step counts as done only while something is logged for that day */
function caUnlog(k){if(!(S.cl[k]||[]).length&&!S.ja[k])setDone(k,'ca',false)}
function hStreak(id){const t=today();let k=isDone(t,id)?t:addDays(t,-1),n=0;while(isDone(k,id)){n++;k=addDays(k,-1)}return n}
function weekPct(){const t=today(),H=goalsL();if(!H.length)return 0;let d=0;for(let i=0;i<7;i++){const k=addDays(t,-i);H.forEach(h=>{if(isDone(k,h.id))d++})}return Math.round(d*100/(7*H.length))}
const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1e3));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function saveTM(){try{localStorage.setItem(LS+'-timer',JSON.stringify(TM))}catch(e){}}
/* v1.7: reusable month calendar */
let sY,sM,xY,xM;{const d=new Date();sY=xY=d.getFullYear();sM=xM=d.getMonth()}
function mcal(y,m,nav,sub,cell){const t=today(),first=new Date(y,m,1),nd=new Date(y,m+1,0).getDate(),off=(first.getDay()+6)%7,nowM=new Date(),atNow=y===nowM.getFullYear()&&m===nowM.getMonth();
  let c='';for(let i=0;i<off;i++)c+='<span></span>';for(let d=1;d<=nd;d++){const k=ymd(new Date(y,m,d));c+=cell(k,d,k>t)}
  return `<div class="dnav cmp"><button class="ib" data-${nav}="-1" aria-label="Previous month">‹</button><div class="lbl"><b>${MON[m]} ${y}</b><small>${sub}</small></div><button class="ib" data-${nav}="1" aria-label="Next month" ${atNow?'disabled':''}>›</button></div>
  <div class="cal mcal">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>`<span class="h">${x}</span>`).join('')}${c}</div>`}
const monStep=(y,m,by)=>{m+=by;if(m<0){m=11;y--}if(m>11){m=0;y++}return [y,m]};
let gsub='today',gY,gM,gSel=null;{const d=new Date();gY=d.getFullYear();gM=d.getMonth()}
const doneDates=id=>Object.keys(S.hd).filter(k=>S.hd[k].includes(id)).sort();
function hStats(h){const ds=doneDates(h.id),t=today(),last=ds.length?ds[ds.length-1]:null;
  const delay=last?dd(last,t):Math.max(0,dd(h.c,t));let best=0,run=0,gap=0,prev=null;
  for(const k of ds){run=prev&&dd(prev,k)===1?run+1:1;best=Math.max(best,run);if(prev)gap=Math.max(gap,dd(prev,k)-1);prev=k}
  gap=Math.max(gap,last?delay-1:delay);let d30=0;for(let i=0;i<30;i++)if(isDone(addDays(t,-i),h.id))d30++;
  return {last,delay,best,gap,d30,never:!last}}
function delayTxt(s,dn){if(dn)return 'Done today';if(s.never)return s.delay?`Not started for ${s.delay} ${s.delay===1?'day':'days'}`:'Not started yet';if(s.delay===1)return 'Last done yesterday';return `Delayed ${s.delay} days`}
const lvl=(s,dn)=>dn?'ok':s.delay<=1?'mid':s.delay<=3?'warn':'bad';
function vGoals(){
  return `<div class="segtab"><button class="${gsub==='today'?'on':''}" data-gsub="today">Today</button><button class="${gsub==='hist'?'on':''}" data-gsub="hist">History</button></div>${gsub==='today'?gToday():gHist()}`}
let gDay=null,xK=null;const gD=()=>gDay||today(),xD=()=>xK||today();
const shortDay=k=>{const d=parse(k);return ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()]+' '+d.getDate()+' '+MON[d.getMonth()].slice(0,3)};
function dayNav(k,attr){const T=today(),isT=k===T;return `<div class="dnav"><button class="ib" data-${attr}="-1" aria-label="Previous day">‹</button><div class="lbl"><b>${fmtDay(k)}</b><small>${isT?'Today':k===addDays(T,-1)?'Yesterday — you can still fill it in':'Past day — you can still fill it in'}</small></div><button class="ib" data-${attr}="1" aria-label="Next day" ${isT?'disabled':''}>›</button></div>`}
function gToday(){
  const T=today(),t=gD(),isT=t===T,H=goalsL(),L=H.map(h=>({h,s:hStats(h),dn:isDone(t,h.id)})),done=L.filter(x=>x.dn).length,wp=weekPct();
  const worst=!isT?null:L.filter(x=>!x.dn&&x.s.delay>=2).sort((a,b)=>b.s.delay-a.s.delay)[0];
  const q=PQ[Math.floor(Date.now()/864e5)%PQ.length];
  const alert=!isT?'':worst?`<div class="alert"><b>${esc(worst.h.n)} — ${worst.s.never?'not started for':'delayed for'} ${worst.s.delay} days</b><p>Don’t plan it. Don’t wait for the right mood. Start just 5 minutes right now.</p>${worst.h.m?`<button class="btn" data-tm="${worst.h.id}">▶ Start ${esc(worst.h.n)} now</button>`:`<button class="btn" data-hd="${worst.h.id}">Mark done</button>`}</div>`:`<div class="quote"><p>${q}</p></div>`;
  const cards=L.map(({h,s,dn})=>{const run=TM&&TM.id===h.id,st=hStreak(h.id);
    let w='';for(let i=6;i>=0;i--)w+=`<i class="${isDone(addDays(t,-i),h.id)?'p':''}"></i>`;
    let extra=h.id==='qr'?qGoalExtra(t):h.t>0?`<div class="acts"><button data-dks="${h.id}">📿 Dhikr counter ${Math.min(h.t,dcGet(t,h.id))}/${h.t}</button></div>`:'';
    return `<div class="hb ${dn?'done':''}"><div class="hrow">${isT?`<div class="badge ${lvl(s,dn)}">${dn?'✓':s.delay}<small>${dn?'today':s.delay===1?'day':'days'}</small></div>`:`<div class="badge ${dn?'ok':'bad'}">${dn?'✓':'✗'}<small>${dn?'done':'not done'}</small></div>`}
    <div class="hinfo"><b>${esc(h.n)}</b>${isT?`<small class="${lvl(s,dn)}t">${delayTxt(s,dn)}</small>`:`<small class="${dn?'okt':'badt'}">${dn?'Done that day':'Not done that day'}</small>`}<small>${st?st+'-day streak':'No streak'}${h.m?' · '+h.m+' min':''}</small>${endTxt(h)}</div><div class="w7" aria-label="Last 7 days">${w}</div></div>
    <div class="acts">${h.m&&isT?`<button class="tm ${run?'run':''}" data-tm="${h.id}" id="tm-${h.id}">${run?'Stop · '+mmss(TM.end-Date.now()):'▶ Start '+h.m+' min'}</button>`:''}<button class="${dn?'on':''}" data-hd="${h.id}">${dn?(isT?'✓ Done today':'✓ Done'):'Mark done'}</button>${dn?'':`<button class="skb ${whyGet(t,'g:'+h.id)?'skon':''}" data-hsk="${h.id}">${whyGet(t,'g:'+h.id)?'✗ Skipped':'Skip'}</button>`}</div>${!dn&&whyGet(t,'g:'+h.id)?`<p class="skr">Skipped — ${whyLabel(whyGet(t,'g:'+h.id),t,'g:'+h.id)}</p>`:''}${extra}</div>`}).join('');
  let wk='';H.forEach(h=>{let n=0,b='';for(let i=6;i>=0;i--){const k=addDays(T,-i),d=isDone(k,h.id);if(d)n++;b+=`<i class="${d?'p':k===T?'':'x'}" title="${k}"></i>`}wk+=`<div class="wr"><span>${esc(h.n)}</span><div class="w7 big">${b}</div><b class="${n>=5?'okt':n>=3?'warnt':'badt'}">${n}/7</b></div>`});
  const full=H.length>=40,edit=(editH||!H.length)?`<div class="card"><h3>Create a goal</h3><p>Your own goal: a name, minutes per day (0 = no timer), a time limit and a reminder.</p>
    <label class="f">Goal name<input id="gn-n" maxlength="40" placeholder="e.g. Read 10 pages"></label>
    <div class="grid2"><label class="f">Minutes per day<input id="gn-m" type="number" inputmode="numeric" min="0" max="600" value="0"></label><label class="f">Reminder<input id="gn-r" type="time"></label></div>
    <label class="f">Time limit<select id="gn-d"><option value="0">No end date</option><option value="7">7 days</option><option value="21">21 days</option><option value="30">30 days</option><option value="40">40 days</option><option value="90">90 days</option></select></label>
    <button class="btn" style="width:100%;margin-top:6px" data-gnadd ${full?'disabled':''}>+ Add goal</button>${full?'<p>Maximum 40 goals. Delete one to add another.</p>':''}</div>
    ${H.length?`<div class="card"><h3>Your goals</h3><p>Edit the name, minutes, end date or reminder. × deletes the goal and its history.</p>${H.map(h=>`<div class="ged"><div class="erow"><input data-hn="${h.id}" value="${esc(h.n)}" maxlength="40" aria-label="Goal name"><input type="number" inputmode="numeric" min="0" data-hm="${h.id}" value="${h.m}" aria-label="Minutes per day"><button class="ib" data-hdel="${h.id}" aria-label="Delete goal">×</button></div><div class="grid2"><label class="f">Ends on<input type="date" data-he="${h.id}" value="${h.e||''}" min="${h.c}"></label><label class="f">Reminder<input type="time" data-rt="${h.id}" value="${S.rem.t[h.id]||''}"></label></div>${h.t?`<label class="f">Dhikr count per day<input type="number" inputmode="numeric" min="1" max="1000" data-ht="${h.id}" value="${h.t}"></label>`:''}${endTxt(h)}</div>`).join('')}
    <div class="actions"><button class="btn" data-hedit>Done</button></div></div>`:''}`:'';
  return `${dayNav(t,'gday')}<h2>${H.length?(done===H.length?(isT?'All done today — MashaAllah!':'All done that day ✓'):`${done} of ${H.length} done ${isT?'today':'that day'}`):'Add your first habit'}</h2>
  <p class="sub" style="margin-bottom:8px">This week: ${wp}% of your habits completed · <button class="lnk" data-gsub="hist">📅 Month calendar</button></p><div class="bar" style="margin:0 0 14px"><i style="width:${wp}%"></i></div>
  ${H.some(x=>!isDone(t,x.id)&&!whyGet(t,'g:'+x.id))?`<button class="btn ghost skall" data-gall>✗ Skip all remaining goals${isT?' today':''}</button>`:''}
  ${focusNow()?`<div class="focus"><small>This week’s focus</small><b>${esc(focusNow())}</b></div>`:''}${isT&&parse(T).getDay()===0&&!(S.rev[wkStart(T)]||{}).at&&!revOpen?`<div class="alert sun"><b>It’s Sunday — weekly review time</b><p>2 minutes: what went well, what you delayed, and one focus for next week.</p><button class="btn" data-revopen>Start weekly review</button></div>`:''}${revOpen?vReview():''}${alert}${cards}
  <div class="card"><h3>Last 7 days</h3><p>Green = done · red = not done. Oldest on the left, today on the right.</p>${wk}</div>
  ${revOpen?'':`<button class="btn ghost" style="width:100%;margin-bottom:10px" data-revopen>Weekly review</button>`}${edit||`<button class="btn ghost" style="width:100%" data-hedit>+ Create / edit goals</button>`}
  <p class="note">The number on the left is how many days since you last did it. Keep it at 0.</p>`}
function gHist(){
  const t=today(),H=goalsL(),first=new Date(gY,gM,1),nd=new Date(gY,gM+1,0).getDate(),off=(first.getDay()+6)%7;
  let cells='';for(let i=0;i<off;i++)cells+='<span></span>';
  for(let d=1;d<=nd;d++){const k=ymd(new Date(gY,gM,d)),fut=k>t,n=H.filter(h=>isDone(k,h.id)).length,f=!H.length||!n?0:n===H.length?3:n/H.length>=.5?2:1;
    cells+=`<button data-gpick="${k}" class="f${f} ${k===t?'today':''} ${k===gSel?'sel':''}" ${fut?'disabled':''} aria-label="${d} ${MON[gM]}, ${n} of ${H.length} done"><span class="d">${d}</span></button>`}
  const nowM=new Date(),atNow=gY===nowM.getFullYear()&&gM===nowM.getMonth();
  const sel=gSel?`<div class="card"><h3>${fmtDay(gSel)}</h3><p>Tap to fix what you did that day.</p><div class="chips" style="margin-top:0">${H.map(h=>`<button class="${isDone(gSel,h.id)?'on':''}" data-ghd="${h.id}">${isDone(gSel,h.id)?'✓ ':''}${esc(h.n)}</button>`).join('')}</div></div>`:'';
  let mx='';for(const h of H){let r='';for(let i=27;i>=0;i--){const k=addDays(t,-i);r+=`<i class="${isDone(k,h.id)?'p':''}"></i>`}mx+=`<div class="mrow"><span>${esc(h.n)}</span><div class="mgrid">${r}</div></div>`}
  const stats=H.map(h=>{const s=hStats(h),dn=isDone(t,h.id);return `<div class="srow"><div><b>${esc(h.n)}</b><small class="${lvl(s,dn)}t">${delayTxt(s,dn)}</small></div>
    <div class="sn"><b>${s.d30}</b><small>of 30 days</small></div><div class="sn"><b>${s.best}</b><small>best streak</small></div><div class="sn"><b class="${s.gap>=4?'badt':''}">${s.gap}</b><small>longest delay</small></div></div>`}).join('');
  const lab=Object.fromEntries(CHIPS);const keys=[...new Set([...Object.keys(S.cl),...Object.keys(S.ja)])].sort().reverse().slice(0,10);
  const log=keys.length?keys.map(k=>`<div class="lrow"><b>${parse(k).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}</b><span>${[...(S.cl[k]||[]).map(c=>lab[c]),S.ja[k]?S.ja[k]+(S.ja[k]===1?' job application':' job applications'):''].filter(Boolean).join(' · ')}</span></div>`).join(''):'<p style="margin:0">Nothing logged yet. Tap what you did in the Career step card.</p>';
  return `<div class="dnav"><button class="ib" data-gmon="-1" aria-label="Previous month">‹</button><div class="lbl"><b>${MON[gM]} ${gY}</b><small>Darker = more habits done · tap a day to edit</small></div><button class="ib" data-gmon="1" aria-label="Next month" ${atNow?'disabled':''}>›</button></div>
  <div class="cal gcal">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>`<span class="h">${x}</span>`).join('')}${cells}</div>
  <div class="legend"><span><i style="background:var(--line)"></i>None</span><span><i class="f1"></i>Some</span><span><i class="f3"></i>All done</span></div>
  ${sel}
  <div class="card"><h3>Delay report</h3><p>Longest delay = the most days in a row you skipped it.</p>${stats||'<p>No habits yet.</p>'}</div>
  <div class="card"><h3>Last 4 weeks</h3><p>Each box is one day, today on the right. Gaps show where you procrastinated.</p>${mx}</div>`}
function tickTM(){if(!TM)return;const left=TM.end-Date.now();
  if(left<=0){const h=S.hab.find(x=>x.id===TM.id);setDone(/^\d{4}-\d{2}-\d{2}$/.test(TM.day||'')&&TM.day<=today()?TM.day:today(),TM.id,true);TM=null;saveTM();save();if(view==='goals')render();toast((h?h.n:'Habit')+' done — well done!');try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}return}
  const b=$('tm-'+TM.id);if(b)b.textContent='Stop · '+mmss(left)}
setInterval(tickTM,1000);
function setSd(k,v){const{sd,rt,sx}=K();if(v!=='r')delete sx[k];if(!v){delete sd[k];delete rt[k]}else{sd[k]=v;if(v==='r'){if(k===today())rt[k]=Date.now()}else delete rt[k]}}
/* a slip's count, reason and note are only erased after the user agrees */
function sdChange(k,v){const{sd,sx,sn,key}=K(),c=sd[k]||'';if(v===c)return true;
  if(c==='r'&&(sx[k]>1||sn[k]||whyGet(k,key))&&!confirm('Erase the slip count, reason and note for '+fmtDay(k)+'?'))return false;
  setSd(k,v);if(v!=='r'){whySet(k,key,null);delete sn[k]}slipped=v==='r';save();render();return true}
function sdSheet(k){const c=K().sd[k]||'',b=(v,t)=>`<button data-sdk="${k}" data-sdv="${v}">${t}${c===v?' ✓':''}</button>`;
  shOpen(`<h3>${fmtDay(k)}</h3><div class="shl">${b('c','Stayed clean')}${b('r','Slipped')}${c?b('','Clear this day'):''}<button data-shx>Cancel</button></div>`)}
let tkLast='';
function tickerItems(){const it=[];try{const n=nowLine();if(n.t)it.push(n.t)}catch(e){}
  const q=totalPending();it.push(q?`Qaza pending: ${q}`:'No qaza pending — Alhamdulillah');
  {const n=xDone(today());it.push(n>=NX?'Exercise done today ✓':`Exercise: ${n} of ${NX} done today`)}
  if(S.hab.length){const t=today(),dn=S.hab.filter(x=>isDone(t,x.id)).length;it.push(`Goals today: ${dn} of ${S.hab.length} done`);
    const w=S.hab.filter(x=>!isDone(t,x.id)).map(x=>({x,s:hStats(x)})).filter(o=>o.s.delay>=2).sort((a,b)=>b.s.delay-a.s.delay)[0];
    if(w)it.push(`${w.x.n}: ${w.s.never?'not started for':'delayed'} ${w.s.delay} days — start 5 minutes today`)}
  const d=Math.floor(Date.now()/864e5);it.push(PQ[d%PQ.length]);it.push(Q[d%Q.length][0]+' ('+Q[d%Q.length][1].replace(' (meaning)','')+')');
  return it}
function tkOn(){return localStorage.getItem('tk-on')==='1'}
function updTicker(){$('tkr').hidden=!tkOn();if(!tkOn())return;const its=tickerItems(),key=its.join('|');if(key===tkLast)return;tkLast=key;
  const run=its.map(t=>`<span>${esc(t)}</span><i>◆</i>`).join(''),e=$('tk');e.innerHTML=run+run;
  requestAnimationFrame(()=>{const w=e.scrollWidth/2;e.style.animationDuration=Math.max(20,w/55)+'s'})}
setInterval(updTicker,20000);
const EX=[
 {id:'wu',n:'Warm-up',t:'March in place, arm circles, 10 jumping jacks',m:'3 min'},
 {id:'pu',n:'Push-ups',t:'Too hard? Do them on your knees.',sets:3,reps:10,step:1,u:'reps'},
 {id:'sq',n:'Squats',t:'Back straight, knees behind toes.',sets:3,reps:10,step:1,u:'reps'},
 {id:'pl',n:'Plank',t:'Straight line from head to heels.',sets:3,reps:30,step:5,u:'sec'},
 {id:'mc',n:'Mountain climbers',t:'Knees to chest in plank position.',sets:3,reps:20,step:5,u:'reps'},
 {id:'st',n:'Stretching',t:'Legs, chest & shoulders, slow breathing.',m:'3 min'}];
const NEED=4,EXI=Object.fromEntries(EX.map(e=>[e.id,e])),EXB=EX.length;
let NX=EXB,xForm=null;
/* the user's own exercises follow the built-in ones; a removed one stays so that past days keep their count */
function exSync(){EX.length=EXB;for(const c of S.xc){const e=c.u==='min'?{id:c.id,n:c.n,t:'',m:c.q+' min'}:{id:c.id,n:c.n,t:'',sets:c.s,reps:c.q,step:1,u:'reps'};e.own=true;e.del=c.del;EX.push(e);EXI[c.id]=e}NX=EX.filter(e=>!e.del).length}
const xShown=k=>EX.filter(e=>!e.del||xget(k,e.id)!=null);
const xName=v=>String(v||'').replace(/[<>&"`]/g,'').trim().slice(0,40);
function xFormCard(){const c=S.xc.find(x=>x.id===xForm)||{n:'',u:'reps',q:10,s:3};
  return `<div class="card xform"><label>Exercise name<input id="xfn" maxlength="40" value="${c.n}" placeholder="e.g. Pull-ups"></label>
  <div class="xfr"><label>How many<input id="xfq" type="number" inputmode="numeric" min="1" max="600" value="${c.q}"></label><label>Count in<select id="xfu"><option value="reps"${c.u==='reps'?' selected':''}>Reps</option><option value="min"${c.u==='min'?' selected':''}>Minutes</option></select></label><label id="xfsl"${c.u==='min'?' hidden':''}>Sets<input id="xfs" type="number" inputmode="numeric" min="1" max="20" value="${c.s}"></label></div>
  <div class="actions"><button class="btn" data-xfsave>Save</button><button class="btn ghost" data-xfx>Cancel</button></div></div>`}
function xSave(){const n=xName($('xfn').value);if(!n){toast('Enter a name for the exercise');return}
  const u=$('xfu').value==='min'?'min':'reps',q=Math.min(600,Math.max(1,int($('xfq').value)||10)),s=Math.min(20,Math.max(1,int($('xfs').value)||3)),old=S.xc.find(x=>x.id===xForm);
  if(old)Object.assign(old,{n,u,q,s});else{if(S.xc.filter(x=>!x.del).length>=20){toast('You can add up to 20 exercises');return}S.xc.push({id:'u'+Date.now().toString(36),n,u,q,s,del:false})}
  xForm=null;save();render()}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.xfadd!==undefined){xForm='new';render();const i=$('xfn');i&&i.focus()}
  else if(d.xfedit){xForm=d.xfedit;render();const i=$('xfn');i&&i.scrollIntoView({block:'center'})}
  else if(d.xfx!==undefined){xForm=null;render()}
  else if(d.xfsave!==undefined)xSave();
  else if(d.xfdel){const c=S.xc.find(x=>x.id===d.xfdel);if(c&&confirm(T('Remove this exercise?'))){c.del=true;save();render()}}});
document.addEventListener('change',e=>{if(e.target.id==='xfu')$('xfsl').hidden=e.target.value==='min'});
const xget=(k,id)=>(S.xw[k]||{})[id];
function xset(k,id,v){const o={...(S.xw[k]||{})};if(v==null)delete o[id];else o[id]=v;if(Object.keys(o).length)S.xw[k]=o;else delete S.xw[k]}
const xIsDone=v=>v==='d'||(Array.isArray(v)&&v[0]>0);
const xDone=k=>EX.filter(e=>xIsDone(xget(k,e.id))).length;
const xDay=k=>xDone(k)>=NEED;
function xStreak(){const t=today();let k=xDay(t)?t:addDays(t,-1),n=0;while(xDay(k)){n++;k=addDays(k,-1)}return n}
function xSince(){const ks=Object.keys(S.xw).filter(xDay).sort();return ks.length?dd(ks[ks.length-1],today()):null}
function xWeek(id){let n=0;for(let i=0;i<7;i++){const v=xget(addDays(today(),-i),id);if(Array.isArray(v))n+=v[0]*v[1]}return n}
let WT=null;try{WT=JSON.parse(localStorage.getItem(LS+'-wt')||'null')}catch(e){}
const saveWT=()=>{try{localStorage.setItem(LS+'-wt',JSON.stringify(WT))}catch(e){}};
let xSel=null;
function vEx(){
  const T=today(),t=xD(),isT=t===T,dn=xDone(t),st=xStreak(),since=xSince();
  const rows=xShown(t).map(e=>{const v=xget(t,e.id),sk=v==='s',ok=xIsDone(v);
    let ctl;
    if(e.sets){const s=Array.isArray(v)?v[0]:0,r=Array.isArray(v)?v[1]:e.reps;
      ctl=`<div class="sr"><div class="stp"><span>Sets</span><button class="ib" data-xd="${e.id}" data-f="0" data-by="-1" aria-label="One set less" ${s?'':'disabled'}>−</button><b>${s}</b><button class="ib" data-xd="${e.id}" data-f="0" data-by="1" aria-label="One set more">+</button></div>
      <div class="stp"><span>${e.u==='sec'?'Sec':'Reps'}</span><button class="ib" data-xd="${e.id}" data-f="1" data-by="-${e.step}" aria-label="Fewer">−</button><b>${r}</b><button class="ib" data-xd="${e.id}" data-f="1" data-by="${e.step}" aria-label="More">+</button></div></div>
      <div class="ptm"><small>${s?`${isT?'Today':'Done'}: ${s} × ${r} = <b>${s*r} ${e.u}</b>`:`Target ${e.sets} × ${e.reps} ${e.u}`} ${e.t?' · '+e.t:''}</small><button class="sk ${sk?'on':''}" data-xsk="${e.id}">${sk?'✗ Skipped':'Skip'}</button></div>`}
    else ctl=`<div class="seg"><button class="p ${ok?'on':''}" data-xdn="${e.id}" aria-pressed="${ok}">✓ Done</button><button class="m ${sk?'on':''}" data-xsk="${e.id}" aria-pressed="${sk}">✗ Skip</button></div><div class="ptm"><small>${e.m}${e.t?' · '+e.t:''}</small></div>`;
    return `<div class="row xrow ${ok?'p':sk?'m':''}"><div class="nm"><b>${e.n}</b>${e.own&&!e.del?`<span class="xown"><button data-xfedit="${e.id}">Edit</button><button data-xfdel="${e.id}">Remove</button></span>`:''}</div>${ctl}</div>`}).join('');
  let strip='';for(let i=13;i>=0;i--){const k=addDays(T,-i),n=xDone(k),dt=parse(k),cl=xDay(k)?'c':n?'r':'';strip+=`<button class="${cl} ${k===t?'cur':''}" data-xpick="${k}" aria-label="${fmtDay(k)}: ${n} of ${NX}"><span>${['Su','Mo','Tu','We','Th','Fr','Sa'][dt.getDay()]}</span><b>${dt.getDate()}</b></button>`}
  let det='';if(xSel){const p=EX.map(e=>{const v=xget(xSel,e.id);return v==null?null:v==='s'?`${e.n}: skipped`:v==='d'?`${e.n} ✓`:`${e.n}: ${v[0]} × ${v[1]}`}).filter(Boolean);det=`<p style="margin:10px 0 0"><b>${fmtDay(xSel)}</b><br>${p.length?p.join(' · '):'Nothing logged'}</p>`}
  const run=WT&&WT.end>Date.now();
  let wd=0;for(let i=0;i<7;i++)if(xDay(addDays(T,-i)))wd++;
  return `${dayNav(t,'xday')}<h2>${dn>=NX?'Full workout done — MashaAllah!':xDay(t)?`${dn} of ${NX} done — workout counted ✓`:`${dn} of ${NX} done · ${NEED-dn} more to count ${isT?'today':'that day'}`}</h2>
  <p class="sub">${st?`${st}-day workout streak`:since===null?'No workout logged yet':since===1?'Last workout: yesterday':`Last workout: ${since} days ago`}</p>
  <div class="bar" style="margin:0 0 14px"><i style="width:${Math.min(100,Math.round(dn*100/NEED))}%"></i></div>
  ${xShown(t).some(e=>{const v=xget(t,e.id);return !xIsDone(v)&&v!=='s'})?`<button class="btn ghost skall" data-xall2>✗ Didn’t exercise${isT?' today':' that day'} — skip all</button>`:''}
  ${isT?`<button class="btn wtb ${run?'warn run':''}" data-wt id="wtb">${run?'Stop timer · '+mmss(WT.end-Date.now())+' left':'▶ Start 30 min timer'}</button>`:''}
  ${rows}
  ${xForm?xFormCard():'<button class="btn" style="width:100%;margin-bottom:14px" data-xfadd>+ Add my own exercise</button>'}
  <div class="card wsum"><b class="${wd>=4?'okt':wd>=2?'warnt':'badt'}">${wd} of 7</b><span>days with a workout in the last 7 days</span></div>
  <div class="stats"><div><b>${xWeek('pu')}</b><small>Push-ups (7 days)</small></div><div><b>${xWeek('sq')}</b><small>Squats (7 days)</small></div><div><b>${Math.round(xWeek('pl')/60*10)/10}</b><small>Plank min (7 days)</small></div></div>
  <div class="card">${mcal(xY,xM,'xmon',`Green = workout (${NEED}+ done) · red = less`,(k,d,fut)=>{const n=xDone(k),cl=xDay(k)?'c':n||EX.some(e=>xget(k,e.id)==='s')?'r':'';return `<button class="${cl} ${k===T?'today':''} ${k===t&&!isT?'cur':''}" data-xpick="${k}" ${fut?'disabled':''} aria-label="${fmtDay(k)}: ${n} of ${NX}"><span class="d">${d}</span>${n?`<small>${n}/${NX}</small>`:''}</button>`})}
  ${(()=>{const pre=ymd(new Date(xY,xM,1)).slice(0,8);let w=0;for(const k in S.xw)if(k.startsWith(pre)&&xDay(k))w++;return `<p style="margin:10px 0 0">${MON[xM]}: <b class="okt">${w}</b> workout ${w===1?'day':'days'}</p>`})()}${det}</div>
  <p class="note">Tap + on Sets after each set you finish. Stop if anything hurts (not just tired muscles).</p>`}
setInterval(()=>{if(!WT)return;const left=WT.end-Date.now();if(left<=0){WT=null;saveWT();toast('Time’s up — great work!');try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}if(view==='ex')render();return}const b=$('wtb');if(b)b.textContent='Stop timer · '+mmss(left)+' left'},1000);
