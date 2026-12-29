/* whatsnew: see README, 'Project structure' */
/* ---------- What's New (after an update) and the welcome guide (first install) ----------
   NEW features only. Bug fixes belong in the update notes (scripts/publish.py), never here.
   For a release with a new feature, add an entry with that release's APPCODE. */
const WN=[
  {v:34,i:'🕌',t:'How to Pray',d:'Step-by-step namaz for men and women, with drawings and what to recite.',go:'namaz'},
  {v:34,i:'📖',t:'Quran Tafsir',d:'Tap Tafsir on any verse to read its explanation in Urdu.',go:'tafsir'},
  {v:36,i:'📝',t:'Mufti Taqi Usmani',d:'His notes are now in the Tafsir window, and his Urdu translation can be chosen on the Quran screen.',go:'tafsir'},
  {v:36,i:'🗂',t:'Paras and Topics',d:'Jump to any of the 30 paras, or search the Quran by topic.',go:'quran'},
  {v:38,i:'🛡',t:'Sin Tracker',d:'Clean Streak is now Sin Tracker: a separate count for each sin, with tips, reasons and a PIN lock.',go:'sin'},
  {v:40,i:'🔖',t:'Continue reading',d:'Open the Quran again and the app asks if you want to continue from your last verse or Printed Quran page.',go:'quran'},
  {v:42,i:'⬇',t:'Offline recitation',d:'Open a surah and tap Offline to save its recitation and listen without internet.',go:'reciter'},
  {v:44,i:'🌐',t:'App language',d:'Now choose the app’s language in Settings: English, Urdu or Roman Urdu.',go:'settings'},
  {v:45,i:'🕌',t:'How to Pray in your language',d:'The men’s and women’s prayer guides are now in Urdu and Roman Urdu too.',go:'namaz'},
  {v:46,i:'🔇',t:'Stop the athan with a button',d:'While the athan is playing, press a volume button or the power button to stop it.',go:'settings'},
  {v:47,i:'⛶',t:'Full screen Quran',d:'Read the Printed Quran on the full screen. Swipe to turn the page.',go:'mushaf'},
  {v:47,i:'📑',t:'Surah page and ruku',d:'The Printed Quran now shows the surah’s own page number and the ruku you are on.',go:'mushaf'},
  {v:47,i:'↕',t:'Your own order',d:'Drag ≡ to arrange your tasbih and duas the way you like.',go:'tasbih'},
  {v:48,i:'➕',t:'Add duas to Tasbih',d:'Tap Add dua in Tasbih to pick any dua from the Duas section.',go:'tasbih'},
  {v:49,i:'🗑',t:'Remove from Tasbih',d:'Hold ≡ and drag a dhikr down to Remove.',go:'tasbih'},
  {v:51,i:'🕮',t:'Printed Quran with borders',d:'A decorated border, a line under every line, para name, manzil and ruku numbers in the margin.',go:'mushaf'},
  {v:54,i:'📖',t:'Choose your Printed Quran',d:'Read the Printed Quran with 13, 15 or 16 lines, whichever you are used to.',go:'quran'},
  {v:56,i:'✅',t:'Right and wrong in How to Pray',d:'Drawings now show the right and the wrong way for the main positions, for men and women.',go:'namaz'},
  {v:56,i:'📿',t:'Next and previous in Tasbih',d:'Move to the next dhikr from the counting screen, with its name and transliteration shown.',go:'tasbih'},
  {v:56,i:'🔔',t:'Choose your notifications',d:'Only prayer time and qaza warnings are on. Turn on any other reminder yourself in Settings.',go:'settings'},
  {v:57,i:'⏰',t:'Alarms',d:'Set alarms for Quran, Surah Al-Mulk, Surah Al-Kahf on Friday, zikr, qaza or anything you like.',go:'alarms'},
  {v:57,i:'🏋',t:'Your own exercises',d:'Add any exercise with its reps or minutes, and track it every day.',go:'ex'},
  {v:57,i:'📍',t:'Times that follow you',d:'The app updates your city when you travel, and you can match each prayer to your mosque.',go:'settings'},
  {v:57,i:'🕌',t:'Match my mosque timings',d:'Enter your mosque’s times, or set your own Fajr and Isha angles.',go:'settings'},
  {v:57,i:'🧭',t:'Compass and famous places',d:'A new qibla dial, a normal compass, and directions to famous places without internet.',go:'qibla'},
  {v:58,i:'🌍',t:'More cities in the compass',d:'Berlin, Tokyo, Sydney, Cape Town and more, in every direction.',go:'qibla'},
  {v:62,i:'📜',t:'Choose how to read',d:'Pick Translation & Tafsir or the Printed Quran, and switch between Arabic only and translation.',go:'quran'},
  {v:62,i:'⏯',t:'Easier listening',d:'The screen stays on while a surah plays, and a pause button stays at the top as you scroll.',go:'quran'},
  {v:62,i:'🔠',t:'Bigger translations',d:'A− and A+ now resize the Urdu and English translations too.',go:'quran'},
  {v:63,i:'🌙',t:'Islamic date and more times',d:'See the Islamic date, Sahri, Ishraq and Zawal on the Home screen, with all of today’s times in one table.',go:'today'},
  {v:64,i:'📍',t:'Location is now optional',d:'Tap “Skip for now” on the welcome screen to use Quran, Duas and Tasbih without sharing your location.',go:'today'},
  {v:64,i:'🕒',t:'Clock and date on top',d:'The top of the Home screen now shows the current time, day and date.',go:'today'},
  {v:64,i:'🔢',t:'Change dhikr count quickly',d:'Tap ⋮ on any dhikr to choose how many times a day, such as 7 or 11.',go:'today'}
];
const WG=[
  {i:'📖',t:'Read the Quran',d:'Read verse by verse with translation, or open the 13, 15 or 16 line Printed Quran.',go:'quran'},
  {i:'📚',t:'Understand with Tafsir',d:'In the verse-by-verse view, tap Tafsir on any verse.',go:'tafsir'},
  {i:'🎙',t:'Listen to recitation',d:'Open a surah, tap 🎙 to choose a reciter, then ▶ to listen.',go:'reciter'},
  {i:'📿',t:'Duas and Tasbih',d:'Open any dua and tap “Add to Tasbih”, then count it in Tasbih.',go:'duas'},
  {i:'🕌',t:'How to Pray',d:'Step-by-step namaz guides for men and for women.',go:'namaz'},
  {i:'🌸',t:'For sisters',d:'Turn on Menstrual Mode in Settings to get your period calendar.',go:'period'}
];
/* the last release that had no What's New screen: what an updating phone is assumed to have seen */
const WN_BASE=31;
let wgI=0,wnRet=null; /* what to reopen after “Show me” */
const wnSince=(last,now)=>WN.filter(x=>x.v>last&&x.v<=now);
function wnModal(html,label){let m=$('wnm');if(!m){m=document.createElement('div');m.id='wnm';m.className='modal';document.body.appendChild(m)}
  m.innerHTML=`<div class="sheet wns" role="dialog" aria-modal="true" aria-label="${label}">${html}</div>`;wnForget()}
const wnClose=()=>{const m=$('wnm');if(m)m.remove()};
let wnLast=null;
function wnShow(list,all){wnLast=[list,all];wnModal(`<h3>What’s New ✨</h3>${list.map(x=>`<div class="wnr"><i>${x.i}</i><div><b>${x.t}</b><p>${x.d}</p><button class="chip" data-wngo="${x.go}">Show me</button></div></div>`).join('')}<button class="btn wnb" data-wnx>${all?'Close':'Continue'}</button>`,'What is new')}
/* on start: only for someone who already used the app and has not seen this release */
function wnCheck(){if(!localStorage.getItem('onb2')||$('onb'))return;const last=+localStorage.getItem('wn')||WN_BASE;
  if(last>=APPCODE)return;const list=wnSince(last,APPCODE);localStorage.setItem('wn',String(APPCODE));if(list.length)wnShow(list)}
function wgDraw(){const x=WG[wgI],end=wgI===WG.length-1;
  wnModal(`<div class="obd">${WG.map((_,i)=>`<i class="${i===wgI?'on':''}"></i>`).join('')}</div><div class="wgp">${x.i}</div><h3>${x.t}</h3><p>${x.d}</p><button class="btn ghost wnb" data-wngo="${x.go}">Show me</button><div class="actions">${wgI?'<button class="btn ghost" data-wgb>Back</button>':'<button class="btn ghost" data-wnx>Skip</button>'}<button class="btn" data-wgn>${end?'Start using the app':'Next ›'}</button></div>`,'Welcome guide')}
function wgOpen(i){wgI=i||0;wgDraw()}
/* first install: nothing is "new" to them, so only the guide is shown */
function wnFirstRun(){localStorage.setItem('wn',String(APPCODE));wgOpen()}
function wnForget(){wnRet=null;const p=$('wnp');if(p)p.remove()}
function wnPill(guide){wnForget();wnRet=guide?'guide':'new';const p=document.createElement('button');p.id='wnp';p.className='wnp';p.setAttribute('data-wgr','');p.textContent=guide?'‹ Back to guide':'‹ Back to What’s New';document.body.appendChild(p)}
/* the phone's Back button and the pill both bring the list back; false when “Show me” was not used */
function wnBack(){if(!wnRet)return false;const g=wnRet==='guide';wnForget();if(g)wgDraw();else wnShow(...wnLast);return true}
/* choosing a tab at the bottom means the user has moved on */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('.tabs button'))wnForget()},true);
/* every “go” value used above needs its own line here; scripts/check.js fails otherwise */
function wnGo(k){
  if(k==='today'||k==='namaz'||k==='duas'||k==='sin'||k==='settings'||k==='alarms'||k==='ex'||k==='qibla')go(k);
  else if(k==='tasbih'){tbSub='dh';go(k);const e=document.querySelector('[data-sort="tb"]');e&&e.scrollIntoView({block:'start'})}
  else if(k==='period'){go('settings');const e=document.querySelector('[data-mnshow]');e&&e.scrollIntoView({block:'center'})}
  else if(k==='quran')go('quran');
  else if(k==='mushaf'){go('quran');S.qn.s.mv=true;qQuiet();qPage(S.qn.pg||1)}
  else if(k==='tafsir'||k==='reciter'){S.qn.s.mv=false;go('quran');qOpen('1:1');toast(k==='tafsir'?'Tap “Tafsir” on a verse':'Tap 🎙 to choose a reciter')}}
function wnClick(d){
  if(d.wngo){const guide=!!document.querySelector('#wnm .wgp');wnClose();wnGo(d.wngo);wnPill(guide);return true}
  if(d.wnx!==undefined){wnClose();return true}
  if(d.wgn!==undefined){if(wgI>=WG.length-1){wnClose();go('today')}else{wgI++;wgDraw()}return true}
  if(d.wgb!==undefined){wgI=Math.max(0,wgI-1);wgDraw();return true}
  if(d.wgr!==undefined){wnBack();return true}
  if(d.wnopen!==undefined){wnShow(WN.filter(x=>x.v<=APPCODE),true);return true}
  if(d.wgopen!==undefined){wgOpen();return true}
  return false}
setTimeout(wnCheck,900);
