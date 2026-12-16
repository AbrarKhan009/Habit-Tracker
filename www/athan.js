/* v1.10: athan sounds, previews, alert modes. Sources and licences: CREDITS.md */
/* one athan, supplied by the owner (audio_adhan.m4a) */
const ATH=[{id:'athan',n:'Athan',len:'2:53'}];
const ATHID=ATH.map(a=>a.id);
const PMI={s:'🔔',b:'📢',q:'📳',m:'🔕'},PML={s:'Athan',b:'Beep',q:'Silent',m:'Off'},PMNEXT={s:'b',b:'q',q:'m',m:'s'};
const athFor=k=>k==='fajr'&&S.rem.adf||S.rem.ad;
let pvA=null,pvT=0,pvKey='';
function pvMark(){document.querySelectorAll('[data-pv]').forEach(b=>{const on=b.dataset.pv===pvKey;b.classList.toggle('playing',on);const i=b.querySelector('i');if(i)i.textContent=on?'■':'▶'})}
function pvStop(){clearTimeout(pvT);if(pvA){pvA.pause();pvA=null}pvKey='';pvMark()}
/* a short preview on the media volume; tapping the same one again stops it */
function pvPlay(key){const same=pvKey===key;pvStop();if(same)return;
  if(key==='silent'){if(navigator.vibrate)navigator.vibrate(400);return}
  pvA=new Audio('audio/'+(key==='beep'?'beep.wav':key+'.mp3'));pvKey=key;pvA.onended=pvStop;
  pvA.play().catch(e=>{if(e&&e.name==='AbortError')return;pvStop();toast('Could not play the sound')});pvT=setTimeout(pvStop,8000);pvMark()}
const pvMode=(m,prayer)=>{if(m==='s')pvPlay(athFor(prayer));else if(m==='b')pvPlay('beep');else if(m==='q'){pvStop();pvPlay('silent')}else pvStop()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)pvStop()});
/* one row per prayer plus the tappable legend */
function pmRows(){const W=hasLoc()?windows(today()):null;return P.filter(p=>p.k!=='witr').map(p=>{const v=S.rem.pm[p.k]||'s';return `<button class="obp" data-pm="${p.k}" aria-label="${p.n}: ${PML[v]}"><span>${p.n}</span><span>${W?fmtH(W[p.k][2]):''}</span><b>${PMI[v]} <small>${PML[v]}</small></b></button>`}).join('')+
  `<div class="obg"><button data-pv="${S.rem.ad}">🔔 Athan</button><button data-pv="beep">📢 Beep</button><button data-pv="silent">📳 Silent</button><button data-pvx>🔕 Off</button></div>`}
function athPick(){const a=ATH[0];return `<div class="athp"><div class="athr on"><button class="athv" data-pv="${a.id}" aria-label="Preview ${a.n}"><i>▶</i></button><div class="athc"><b>${a.n}</b><small>${a.len}</small></div></div></div>`}
function athCredits(){return `<p class="note">City list: <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a>, CC BY 4.0.</p>`}
/* click handling; returns true when it took the click */
function athClick(d){
  const redraw=()=>{render();if($('onb'))onbDraw();setTimeout(pvMark,30)};
  if(d.plp){const[cc,i]=d.plp.split(':');plPick(cc,+i);return true}
  if(d.pv){pvPlay(d.pv);return true}
  if(d.pvx!==undefined){pvStop();return true}
  if(d.pm){const v=PMNEXT[S.rem.pm[d.pm]||'s'];S.rem.pm[d.pm]=v;save();redraw();pvMode(v,d.pm);return true}
  return false}
