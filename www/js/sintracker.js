/* sintracker: see README, 'Project structure' */
/* ---------- Sin Tracker: intro page, one tracker per sin, help and reasons for each, PIN and hidden names ----------
   The first tracker keeps its old data in S.sd/rt/sx/sn (reason key 's:clean'); extra ones live in S.tr. */
const SIN_DUA_T='رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ',SIN_DUA_B='اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ شَرِّ سَمْعِي، وَمِنْ شَرِّ بَصَرِي، وَمِنْ شَرِّ لِسَانِي، وَمِنْ شَرِّ قَلْبِي، وَمِنْ شَرِّ مَنِيِّي',SIN_DUA_A='أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ';
const R_GEN=[['company','Bad company'],['alone','Alone'],['bored','Bored'],['stress','Stress / low mood'],['anger','Anger'],['phone','Phone / social media'],['habit','Habit, did it without thinking'],['tired','Tired'],['other','Other']];
const ST_LUST=['Get up and leave the place. Go where other people are.','Put your phone in another room.','Make wudu and pray 2 rak‘ah.','Keep the gaze lowered and fill the next 15 minutes with something that needs your hands.'];
const SINS={
  gaze:{n:'Unlawful looking or videos',dua:SIN_DUA_B,steps:ST_LUST,q:['Tell the believing men to lower their gaze and guard their chastity. That is purer for them.','An-Nur 24:30 (meaning)']},
  zina:{n:'Zina or unlawful relations',dua:SIN_DUA_B,steps:['Do not be alone with that person. End the call or chat now.','Delete or block the number if it keeps pulling you back.','Make wudu and pray 2 rak‘ah.','If marriage is not possible yet, keep fasts.'],q:['Do not go near zina. It is truly a shameful deed and an evil way.','Al-Isra 17:32 (meaning)']},
  solo:{n:'Private habit',dua:SIN_DUA_B,steps:ST_LUST,q:['Whoever cannot marry yet should fast, for fasting is a shield for him.','Hadith, Bukhari & Muslim (meaning)']},
  gheebah:{n:'Gheebah (backbiting)',dua:SIN_DUA_B,steps:['Stop mid-sentence, even if it feels awkward.','Change the subject, or leave the gathering.','Say something good about that person.','Ask Allah to forgive you and them.'],q:['Do not backbite one another. Would any of you like to eat the flesh of his dead brother? You would hate it.','Al-Hujurat 49:12 (meaning)']},
  lie:{n:'Lying',dua:SIN_DUA_B,steps:['Pause before answering.','Say the truth, or stay silent.','If you just lied, correct it now.'],q:['Truthfulness leads to righteousness and righteousness leads to Paradise. Lying leads to wickedness.','Hadith, Bukhari & Muslim (meaning)']},
  music:{n:'Music',dua:SIN_DUA_T,steps:['Turn it off and remove the saved playlist.','Play Quran recitation instead.','Say Astaghfirullah and SubhanAllah for a few minutes.'],q:['Among people are those who buy idle talk to lead others away from the path of Allah.','Luqman 31:6 (meaning)']},
  anger:{n:'Anger',dua:SIN_DUA_A,steps:['Say A‘udhu billahi minash-shaytanir-rajim.','Stay silent.','If standing, sit down. If sitting, lie back.','Make wudu.'],q:['Do not become angry.','Hadith, Bukhari (meaning)']},
  smoke:{n:'Smoking or drugs',dua:SIN_DUA_T,steps:['Wait 10 minutes. The craving passes.','Drink water and walk away from the people or place.','Throw away what you have with you.'],q:['Do not throw yourselves into destruction with your own hands.','Al-Baqarah 2:195 (meaning)']},
  other:{n:'Something else',dua:SIN_DUA_T,steps:['Leave the place or the screen.','Say A‘udhu billahi minash-shaytanir-rajim.','Make wudu and pray 2 rak‘ah.','Call or sit with someone good.'],q:['Those who strive hard for Our sake, We will surely guide them to Our paths.','Al-Ankabut 29:69 (meaning)']}};
let trId='clean',sinOpen=false,sinPage='';
const trList=()=>[{id:'clean',n:(S.trm&&S.trm.n)||'My first tracker',t:(S.trm&&S.trm.t)||'gaze'},...(S.tr||[])];
const trNow=()=>trList().find(x=>x.id===trId)||trList()[0];
/* where the open tracker keeps its days */
function K(){const x=(S.tr||[]).find(t=>t.id===trId);return x?{key:'s:'+x.id,sd:x.sd,rt:x.rt,sx:x.sx,sn:x.sn}:{key:'s:clean',sd:S.sd,rt:S.rt,sx:S.sx,sn:S.sn}}
const sinInfo=()=>SINS[trNow().t]||SINS.other;
const sinReasons=()=>['gaze','solo','zina'].includes(trNow().t)?WHY_SLIP:R_GEN;
const trName=(x,i)=>S.trHide?'Goal '+(i+1):x.n;
const sinPin=()=>localStorage.getItem('sinpin')||'';
async function pinHash(p){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('sin:'+p));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}
const sinLocked=()=>!!sinPin()&&!sinOpen;
const sinHidden=()=>sinLocked()||(!S.trIntro||sinPage==='intro');
const sinReset=()=>{urge=false;slipped=false};
function vIntro(){const first=!S.trIntro;
  return `<div class="card sintro"><h3>What is the Sin Tracker?</h3><p>It is for anyone who is trying to stay away from a sin, such as gheebah, lying, music, anger, unlawful looking or anything else.</p>
  <h4>What you can do here</h4><ul><li>Count how many days you have stayed away.</li><li>Record each time you slip, and how many times that day.</li><li>Note the reason, so you learn what leads you to it.</li><li>See your history on a calendar and your best streak.</li><li>Keep a separate count for each sin.</li><li>Get steps to follow and a dua when you feel the urge.</li></ul>
  <h4>It is private</h4><p>Hide sins from others and turn to Allah. You can lock this section with a PIN and hide the sin names.</p>
  <p class="note">A slip is not the end. Make tawbah and start again.</p></div><button class="btn" style="width:100%" data-sinstart>${first?'Start Sin Tracker':'Back to my tracker'}</button>`}
function vSin(){
  if(!S.trIntro||sinPage==='intro')return vIntro();
  if(sinLocked())return `<div class="card"><h3>Enter your PIN</h3><label class="f"><input id="sinpin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="PIN"></label><div class="actions" style="margin-top:12px"><button class="btn" data-sinunlock>Open</button></div><button class="lnk" data-sinforgot>Forgot PIN</button></div>`;
  const L=trList(),cur_=trNow();
  return `<div class="chips sintabs">${L.map((x,i)=>`<button class="${x.id===cur_.id?'on':''}" data-sintab="${x.id}" aria-pressed="${x.id===cur_.id}">${esc(trName(x,i))}</button>`).join('')}${L.length<7?'<button data-sinadd>+ Add</button>':''}</div>${vSinOne()}
  <div class="actions sinset"><button class="btn ghost" data-sinedit>✎ This tracker</button><button class="btn ghost" data-sinhide aria-pressed="${!!S.trHide}">${S.trHide?'Show names':'Hide names'}</button><button class="btn ghost" data-sinlock>${sinPin()?'Remove PIN':'Set PIN'}</button><button class="btn ghost" data-sinabout>ⓘ About</button></div>`}
function sinForm(edit){const x=edit?trNow():{n:'',t:'gheebah'};
  shOpen(`<h3>${edit?'This tracker':'New tracker'}</h3><label class="f">Which sin?<select id="sint">${Object.entries(SINS).map(([k,v])=>`<option value="${k}" ${x.t===k?'selected':''}>${v.n}</option>`).join('')}</select></label><label class="f">Your own name for it (optional)<input id="sinn" maxlength="30" value="${esc(edit&&x.n!==(SINS[x.t]||{}).n&&x.n!=='My first tracker'?x.n:'')}"></label><div class="actions" style="margin-top:12px"><button class="btn" data-sinsave="${edit?1:0}">Save</button><button class="btn ghost" data-shx>Cancel</button></div>${edit&&trId!=='clean'?'<button class="lnk" data-sindel>Delete this tracker and its history</button>':''}`)}
function sinWipe(){S.sd={};S.rt={};S.sx={};S.sn={};S.tr=[];S.trm=null;S.trx=[];for(const k in S.why){for(const key in S.why[k])if(key.startsWith('s:'))delete S.why[k][key];if(!Object.keys(S.why[k]).length)delete S.why[k]}for(const k in S.wo){for(const key in S.wo[k])if(key.startsWith('s:'))delete S.wo[k][key]}S.sinx=Date.now();trId='clean'}
function sinClick(d){
  if(d.sinstart!==undefined){const first=!S.trIntro,has=Object.keys(S.sd).length||(S.tr||[]).length;S.trIntro=true;sinPage='';if(first)save();render();window.scrollTo(0,0);if(first&&!has&&!S.trm){trId='clean';sinForm(true)}return true}
  if(d.sinabout!==undefined){sinPage='intro';render();window.scrollTo(0,0);return true}
  if(d.sintab){trId=d.sintab;sinReset();render();return true}
  if(d.sinadd!==undefined){sinForm(false);return true}
  if(d.sinedit!==undefined){sinForm(true);return true}
  if(d.sinsave!==undefined){const t=$('sint').value,n=$('sinn').value.trim().slice(0,30)||SINS[t].n;
    if(d.sinsave==='1'){if(trId==='clean')S.trm={n,t};else{const x=S.tr.find(y=>y.id===trId);x.n=n;x.t=t}}
    else{const id='t'+Date.now().toString(36).slice(-8);S.tr=[...(S.tr||[]),{id,n,t,sd:{},rt:{},sx:{},sn:{}}];trId=id;sinReset()}
    shClose();save();render();return true}
  if(d.sindel!==undefined){if(confirm('Delete this tracker and all its history?')){S.trx=[...(S.trx||[]),trId];const key='s:'+trId;for(const k in S.why){delete S.why[k][key];if(!Object.keys(S.why[k]).length)delete S.why[k]}S.tr=S.tr.filter(x=>x.id!==trId);trId='clean';shClose();save();render()}return true}
  if(d.sinhide!==undefined){S.trHide=!S.trHide;save();render();return true}
  if(d.sinlock!==undefined){if(sinPin()){if(confirm('Remove the PIN?')){localStorage.removeItem('sinpin');render();toast('PIN removed')}}else shOpen('<h3>Set a PIN</h3><p>4 to 6 numbers. It stays on this phone only. If you forget it, the Sin Tracker history is erased.</p><label class="f"><input id="sinnew" type="password" inputmode="numeric" maxlength="6" autocomplete="off" aria-label="New PIN"></label><div class="actions" style="margin-top:12px"><button class="btn" data-sinpinset>Set</button><button class="btn ghost" data-shx>Cancel</button></div>');return true}
  if(d.sinpinset!==undefined){const p=$('sinnew').value;if(!/^\d{4,6}$/.test(p)){toast('Enter 4 to 6 numbers');return true}pinHash(p).then(h=>{localStorage.setItem('sinpin',h);sinOpen=true;shClose();render();toast('PIN set')});return true}
  if(d.sinunlock!==undefined){pinHash($('sinpin').value).then(h=>{if(h===sinPin()){sinOpen=true;render()}else toast('Wrong PIN')});return true}
  if(d.sinforgot!==undefined){if(confirm('Without the PIN, the only way in is to erase all Sin Tracker history. Erase it?')){sinWipe();localStorage.removeItem('sinpin');save();render()}return true}
  return false}
/* leaving the app locks the section again */
document.addEventListener('visibilitychange',()=>{if(document.hidden&&sinOpen){sinOpen=false;if(view==='sin')render()}});
