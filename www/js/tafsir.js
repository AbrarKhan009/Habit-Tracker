/* tafsir: see README, 'Project structure' */
/* ---------- Tafsir-e-Usmani inside the app, plus scanned Ma'ariful Quran pages for the verses it has no text for ---------- */
const TF={};let TFM=null;
const tfGet=f=>TF[f]||(TF[f]=fetch('tafsir/'+f+'.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).catch(e=>{delete TF[f];throw e}));
function tfOpen(k){let[s,a]=String(k).split(':').map(Number);if(!a)a=qTopA()||1;tfClose();
  const m=document.createElement('div');m.id='tfm';m.className='modal';
  m.innerHTML='<div class="sheet tfs" role="dialog" aria-modal="true" aria-label="Tafsir"><div id="tfb"><p class="sub">Loading…</p></div></div>';
  document.body.appendChild(m);tfDraw(s,a)}
function tfClose(){const m=$('tfm');if(m)m.remove()}
function tfDraw(s,a){TFM={s,a};
  Promise.all([tfGet(s),tfGet('pages'),tfGet('tq'+s)]).then(([v,pages,tq])=>{const b=$('tfb');if(!b||TFM.s!==s||TFM.a!==a)return;
    const x=v[a-1]||['',[]],m=QD.m[s-1],n=m[4];
    /* scanned pages kept in the app for a few verses, [surah, from, to, volume, first, last, offset] */
    const r=TFM.r=pages.find(x=>x[0]===s&&a>=x[1]&&a<=x[2]);
    const notes=x[1].map(([h,t])=>`${h?`<h4 dir="rtl">${esc(h)}</h4>`:''}<p class="tft" lang="ur" dir="rtl">${esc(t)}</p>`).join('');
    const book=r?`<h3>Detailed tafsir</h3><button class="btn tfdl" data-tfpg>📖 Read Ma’ariful Quran · ${r[5]-r[4]+1} pages</button><div id="tfpg"></div><p class="note">This part is from Mufti Muhammad Shafi’s Ma’ariful Quran, volume ${r[3]}, pages ${r[4]-r[6]}–${r[5]-r[6]} (complete eight-volume scan). It is not Tafsir-e-Usmani.</p>`:'';
    b.innerHTML=`<div class="tfh"><b>${esc(m[1])} ${s}:${a}</b><button class="ib" data-tfx aria-label="Close tafsir">✕</button></div>
      <p class="qar" lang="ar" dir="rtl">${qAn(QD.ar[s-1][a-1].join(' '),a)}</p><small class="trby">Urdu translation: Shaykh al-Hind Mahmud al-Hasan</small><p class="tft tftr" lang="ur" dir="rtl">${esc(x[0])}</p>
      ${a===1&&tq.intro?`<details class="tfin"><summary>About this surah (Mufti Taqi Usmani)</summary><p class="tft" lang="ur" dir="rtl">${esc(tq.intro)}</p></details>`:''}<h3>Tawzih al-Quran (Aasan Tarjuma)</h3><small class="trby">by Mufti Taqi Usmani</small><p class="tft tftr" lang="ur" dir="rtl">${esc(QD.urtq[s-1][a-1])}</p>${tq.notes[a-1]?`<p class="tft" lang="ur" dir="rtl">${esc(tq.notes[a-1])}</p>`:'<p class="note">No separate note for this verse.</p>'}<h3>Tafsir-e-Usmani</h3><small class="trby">by Allama Shabbir Ahmad Usmani</small>${notes||'<p class="note">This verse has no separate note. Check the verses just before it.</p>'}
      <div class="actions">${a>1?`<button class="btn ghost" data-tfgo="${a-1}">‹ Previous verse</button>`:''}${a<n?`<button class="btn" data-tfgo="${a+1}">Next verse ›</button>`:''}</div>
      ${book}`;
    b.parentNode.scrollTop=0},()=>{const b=$('tfb');if(b)b.innerHTML='<p>Could not load the tafsir.</p><button class="btn ghost" data-tfx>Close</button>'})}
function tfPages(r){const e=$('tfpg');if(!e)return;if(e.innerHTML){e.innerHTML='';return}
  let h='<button class="chip" data-tfzoom>Zoom</button><div class="tfpv">';for(let n=r[4];n<=r[5];n++)h+=`<img src="tafsir/pages/${n}.webp" alt="Ma’ariful Quran, volume ${r[3]}, page ${n-r[6]}" loading="lazy" width="800" height="1240">`;e.innerHTML=h+'</div>'}
function tfClick(d,b){if(d.qtf){qLoad().then(()=>tfOpen(d.qtf));return true}
  if(d.tfx!==undefined){tfClose();return true}
  if(d.tfgo){tfDraw(TFM.s,+d.tfgo);return true}
  if(d.tfpg!==undefined){tfPages(TFM.r);return true}
  if(d.tfzoom!==undefined){document.querySelector('.tfpv').classList.toggle('z');return true}
  return false}
