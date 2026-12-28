/* sheets-location-period: see README, 'Project structure' */
const SURN={fatiha:1,fatihah:1,baqarah:2,baqara:2,kahf:18,maryam:19,yasin:36,yaseen:36,sajdah:32,sajda:32,dukhan:44,rahman:55,waqiah:56,waqia:56,mulk:67,muzzammil:73,naba:78,ikhlas:112,falaq:113,nas:114};
function surahOf(n){const m=String(n).toLowerCase().match(/surah?\s+(?:a[lrsnd][- ])?([a-z]+)/);return m&&SURN[m[1]]||0}
function goalDel(id,q){const h=S.hab.find(x=>x.id===id);if(!h||!q&&!confirm('Delete the goal "'+h.n+'" and its history?'))return false;S.hab=S.hab.filter(x=>x.id!==h.id);for(const k in S.hd){S.hd[k]=S.hd[k].filter(x=>x!==h.id);if(!S.hd[k].length)delete S.hd[k]}for(const k in S.dc){delete S.dc[k][h.id];if(!Object.keys(S.dc[k]).length)delete S.dc[k]}delete S.rem.t[h.id];if(TM&&TM.id===h.id){TM=null;saveTM()}save();render();if(!q)toast('Goal deleted');return true}
let DA=null;function duStop(){if(DA){DA.pause();DA=null}}
function shClose(){const m=$('gsh');m&&m.remove();shRestore()}
function shOpen(html){shClose();const m=document.createElement('div');m.id='gsh';m.className='modal';m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true"><i class="shg"></i>${html}</div>`;m.addEventListener('click',e=>{if(e.target===m)shClose()});document.body.appendChild(m);shFocus(m)}
function dkSheet(id){const h=S.hab.find(x=>x.id===id);if(!h)return;const t=today(),c=Math.min(h.t,dcGet(t,id)),dn=isDone(t,id);
  shOpen(`<h3>${esc(h.n)}</h3>${h.a?`<p class="dua-ar" lang="ar" dir="rtl">${esc(h.a)}</p>`:''}${h.l?`<p class="dua-l">${esc(h.l)}</p>`:''}${h.tr?`<p>${esc(h.tr)}</p>`:''}<div class="tapr"><b>${c}/${h.t}</b><button class="tapb ${dn?'on':''}" ${dn?'data-shx aria-label="Completed — close"':`data-dkt="${id}"`}>${dn?'✓':'Tap'}</button></div>`)}
function dodSheet(){if(!DU)return;const t=today(),[ci,i,x]=duDay(t),dn=!!S.dod[t];duSel=[ci,i];
  shOpen(`<h3>${esc(x.t)}</h3><p class="dua-ar" lang="ar" dir="rtl">${esc(x.a)}</p>${x.l?`<h4>Transliteration</h4><p class="dua-l">${esc(x.l)}</p>`:''}<h4>Translation</h4><p>${esc(x.e)}</p><p class="note">${esc(x.s)}</p><div class="tapr"><span></span><button class="tapb ${dn?'on':''}" data-dodd>${dn?'✓':'Done'}</button></div>`)}
/* ---- location ---- */
function citySel(){return plHTML()}
function useGeo(done){if(!navigator.geolocation){toast('Location is not available on this device');done&&done(false);return}
  navigator.geolocation.getCurrentPosition(pos=>{const la=+pos.coords.latitude.toFixed(3),ln=+pos.coords.longitude.toFixed(3);
    plGeo(la,ln).then(()=>{done&&done(true)})},
    e=>{toast(e&&e.code===1?'Location permission denied — allow Location for this app in your phone settings':'Could not get your location — check that Location is on, then try again');done&&done(false)},{enableHighAccuracy:false,timeout:15000,maximumAge:6e5})}
/* ---- menstrual mode ---- */
const ddays=(a,b)=>Math.round((parse(b)-parse(a))/864e5);
const perOpen=()=>S.mn.p.find(x=>!x[1]);
function inPer(k){const M=S.mn;if(!M||!M.p.length)return false;return M.p.some(x=>{const e=x[1]||addDays(x[0],9);return k>=x[0]&&k<=e&&(!x[1]||ddays(x[0],x[1])>=2)})}
function mnTxt(){const x=perOpen();if(!x)return 'On';const n=ddays(x[0],today())+1;return n>10?`Day ${n} — more than 10 days, see the period calendar`:`Day ${n} · prayers excused · usually ends ${shortDay(addDays(x[0],S.mn.len-1))}`}
function mnCard(){return `<div class="card hg mnc ${S.mn.on?'on':''}"><button class="hgb" data-tab="period"><b>🌸 Menstrual Mode</b><small>${S.mn.on?mnTxt():'Turn on during your period · tap for the calendar'}</small></button><button class="sw pk ${S.mn.on?'on':''}" data-mnt role="switch" aria-checked="${S.mn.on}" aria-label="Menstrual Mode"></button></div>`}
function mnSheet(){shOpen(`<p class="mnk">For women only</p><h3 class="mnh">You are about to turn on Menstrual Mode</h3><p>Until you turn it off, the app changes to support you:</p>
  <div class="mni"><i>🤲</i><div><b>Prayers are marked as excused</b><small>They do not become qaza, and your goals and streaks stay safe.</small></div></div>
  <div class="mni"><i>🔕</i><div><b>Prayer alerts are paused</b><small>Prayer-time and qaza alerts stop until you turn this mode off.</small></div></div>
  <div class="mni"><i>📅</i><div><b>Period calendar</b><small>See when your period should end, the next period and an ovulation estimate.</small></div></div>
  <button class="btn mnyes" data-mnyes>Yes, turn on Menstrual Mode</button><button class="btn ghost" style="width:100%;margin-top:8px" data-shx>Cancel</button>`)}
function mnOn(start){const t=today();if(!perOpen())S.mn.p.push([start||t,'']);S.mn.p.sort((a,b)=>a[0]<b[0]?-1:1);S.mn.on=true;S.mn.show=true;save();render();try{scheduleAll()}catch(e){}}
function mnOff(){const x=perOpen(),t=today();if(x)x[1]=t>x[0]?addDays(t,-1):x[0];S.mn.on=false;save();render();try{scheduleAll()}catch(e){}if(x)toast('Menstrual Mode off — period ended '+shortDay(x[1])+'. You can change it in the period calendar.')}
function perPred(){const P=S.mn.p.filter(x=>!x[1]||ddays(x[0],x[1])>=2);if(!P.length)return null;const st=P.map(x=>x[0]);let c=S.mn.cyc;
  if(st.length>=2){const iv=[];for(let i=Math.max(1,st.length-3);i<st.length;i++)iv.push(ddays(st[i-1],st[i]));const av=Math.round(iv.reduce((a,b)=>a+b,0)/iv.length);if(av>=21&&av<=45)c=av}
  const last=st[st.length-1];return {c,last,nx:addDays(last,c),ov:addDays(last,c-14)}}
let pY=new Date().getFullYear(),pM=new Date().getMonth();
function vPeriod(){const M=S.mn,t=today(),x=perOpen(),pr=perPred();
  let top='';
  if(x){const n=ddays(x[0],t)+1,end=addDays(x[0],M.len-1);top=`<div class="card mnst on"><small>Menstrual Mode is on</small><b>Day ${n} of your period</b><p>Started ${fmtDay(x[0])}. With your usual ${M.len} days it should end <strong>${fmtDay(end)}</strong>.</p>${n>10?'<p class="badt"><b>More than 10 days:</b> by the Hanafi rule, bleeding after the 10th day is istihada — salah is required again (make wudu for each prayer time). Please confirm with a scholar.</p>':''}<button class="btn" style="width:100%" data-mnt>My period has ended</button></div>`}
  else if(pr){const late=ddays(pr.nx,t);top=`<div class="card mnst"><small>Next period (estimate)</small><b>${late>0?late+(late===1?' day late':' days late'):late===0?'Expected today':fmtDay(pr.nx)}</b><p>${late>0?'Expected on '+fmtDay(pr.nx)+'. ':late<0?'In '+(-late)+' days. ':''}Ovulation estimate: <strong>${shortDay(pr.ov)}</strong> · fertile window ${shortDay(addDays(pr.ov,-5))} – ${shortDay(addDays(pr.ov,1))}.</p><button class="btn" style="width:100%" data-mnt>My period started today</button></div>`}
  else top=`<div class="card mnst"><b>Mark your period</b><p>Turn on Menstrual Mode when your period starts, or tap the day it started in the calendar below.</p><button class="btn" style="width:100%" data-mnt>My period started today</button></div>`;
  const first=new Date(pY,pM,1),nd=new Date(pY,pM+1,0).getDate(),off=(first.getDay()+6)%7;let cells='';for(let i=0;i<off;i++)cells+='<span></span>';
  const predIn=k=>{if(!pr||x)return '';for(let m=0;m<3;m++){const s0=addDays(pr.nx,m*pr.c),ov=addDays(s0,-14);if(k>=s0&&k<=addDays(s0,M.len-1))return 'pp';if(k===ov)return 'ov';if(k>=addDays(ov,-5)&&k<=addDays(ov,1))return 'fw'}return ''};
  const endIn=k=>x&&k>t&&k<=addDays(x[0],M.len-1)?'pp':'';
  for(let d=1;d<=nd;d++){const k=ymd(new Date(pY,pM,d)),lg=M.p.some(y=>k>=y[0]&&k<=(y[1]||(k<=t?t:y[0])));cells+=`<button data-pday="${k}" class="${lg?'pd':endIn(k)||predIn(k)} ${k===t?'today':''}" aria-label="${d} ${MON[pM]}"><span class="d">${d}</span></button>`}
  const hist=M.p.slice().reverse().slice(0,6).map(y=>{const n=y[1]?ddays(y[0],y[1])+1:ddays(y[0],t)+1;return `<div class="lrow"><b>${shortDay(y[0])}</b><span>${y[1]?'to '+shortDay(y[1])+' · '+n+(n===1?' day':' days'):'ongoing · day '+n}${y[1]&&n<3?' · <span class="badt">under 3 days</span>':''}</span></div>`}).join('');
  return `${top}<div class="card"><h3>Your usual period length</h3><div class="chips" style="margin-top:0">${[3,4,5,6,7,8,9,10].map(n=>`<button class="${M.len===n?'on':''}" data-mnlen="${n}">${n} days</button>`).join('')}</div>
  <label class="f" style="margin-top:12px">Cycle length (start to next start)<select id="mncyc">${Array.from({length:25},(_,i)=>i+21).map(n=>`<option value="${n}" ${M.cyc===n?'selected':''}>${n} days${n===28?' (average)':''}</option>`).join('')}</select></label>
  <p class="note" style="margin:8px 0 0">After two periods the app uses your own average cycle.</p></div>
  <div class="dnav"><button class="ib" data-pmon="-1" aria-label="Previous month">‹</button><div class="lbl"><b>${MON[pM]} ${pY}</b><small>Tap a day to mark start or end</small></div><button class="ib" data-pmon="1" aria-label="Next month">›</button></div>
  <div class="cal pcal">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>`<span class="h">${x}</span>`).join('')}${cells}</div>
  <div class="legend"><span><i class="pd"></i>Period</span><span><i class="pp"></i>Expected</span><span><i class="ov"></i>Ovulation</span><span><i class="fw"></i>Fertile</span></div>
  ${hist?`<div class="card"><h3>Your periods</h3>${hist}</div>`:''}
  <div class="card"><h3>Hanafi rules in short</h3><p>• Haid lasts at least 3 days and at most 10 days. Bleeding for less than 3 days, or after the 10th day, is istihada — then salah is required (wudu for each prayer time).<br>• Salah during haid is excused and is <b>not</b> made up.<br>• Missed Ramadan fasts <b>are</b> made up later.<br>• When the bleeding stops, do ghusl and start praying again.</p></div>
  <div class="card"><h3>Ibadah you can do now</h3><p>Dhikr and tasbih, dua and istighfar, salawat on the Prophet ﷺ, listening to the Quran, learning Islamic knowledge and giving sadaqah.</p><p style="margin:6px 0 0">Avoid: salah, fasting, touching the printed Quran, reciting the Quran (Quranic duas are fine with the intention of dua), entering the masjid, tawaf.</p>
  <div class="actions"><button class="btn ghost" data-tab="tasbih">Tasbih</button><button class="btn ghost" data-tab="duas">Duas &amp; Dhikr</button></div></div>
  <p class="note">Dates are estimates, not medical advice. For fiqh questions, ask a trusted scholar.</p>`}
const PTILE=`<button class="ft" data-tab="period"><i style="background:linear-gradient(135deg,#f28ab5,#d4477f)"><svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M8 3v4M16 3v4M4 10h16"/><circle cx="12" cy="15" r="2"/></svg></i>Menstrual Mode</button>`;
/* ---- onboarding ---- */
