/* tasbih: see README, 'Project structure' */
const DH=[['sb','سُبْحَانَ ٱللَّٰهِ','Subhan Allah','Glory be to Allah'],['hd','ٱلْحَمْدُ لِلَّٰهِ','Alhamdulillah','All praise is due to Allah'],['ak','ٱللَّٰهُ أَكْبَرُ','Allahu Akbar','Allah is the Greatest'],['lh','لَا إِلَٰهَ إِلَّا ٱللَّٰهُ','La ilaha illallah','There is no god but Allah'],['as','أَسْتَغْفِرُ ٱللَّٰهَ','Astaghfirullah','I seek Allah’s forgiveness'],['ih','أَسْتَغْفِرُ اللَّهَ الَّذِي لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ','Astaghfirullahal-ladhi la ilaha illa huwa…','I seek forgiveness from Allah, the Ever-Living, the Sustainer, and turn to Him'],['sw','سُبْحَانَ ٱللَّٰهِ وَبِحَمْدِهِ، سُبْحَانَ ٱللَّٰهِ ٱلْعَظِيمِ','SubhanAllahi wa bihamdihi, SubhanAllahil Azeem','Glory and praise be to Allah; glory be to Allah, the Magnificent'],['lq','لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِٱللَّٰهِ','La hawla wa la quwwata illa billah','There is no power and no strength except with Allah'],['sl','ٱللَّٰهُمَّ صَلِّ عَلَىٰ مُحَمَّدٍ','Allahumma salli ala Muhammad','O Allah, send blessings upon Muhammad ﷺ'],['hs','حَسْبُنَا ٱللَّٰهُ وَنِعْمَ ٱلْوَكِيلُ','Hasbunallahu wa ni‘mal wakeel','Allah is enough for us, and the best to rely on'],['yn','لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ ٱلظَّٰلِمِينَ','La ilaha illa anta subhanaka inni kuntu minaz-zalimin','There is no god but You, glory be to You; I was among the wrongdoers (dua of Yunus)'],['kr','ٱللَّهُ لَآ إِلَٰهَ إِلَّا هُوَ ٱلْحَىُّ ٱلْقَيُّومُ ۚ لَا تَأْخُذُهُۥ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُۥ مَا فِى ٱلسَّمَٰوَٰتِ وَمَا فِى ٱلْأَرْضِ ۗ مَن ذَا ٱلَّذِى يَشْفَعُ عِندَهُۥٓ إِلَّا بِإِذْنِهِۦ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَىْءٍ مِّنْ عِلْمِهِۦٓ إِلَّا بِمَا شَآءَ ۚ وَسِعَ كُرْسِيُّهُ ٱلسَّمَٰوَٰتِ وَٱلْأَرْضَ ۖ وَلَا يَـُٔودُهُۥ حِفْظُهُمَا ۚ وَهُوَ ٱلْعَلِىُّ ٱلْعَظِيمُ','Ayatul Kursi','Al-Baqarah 2:255']];
const NM='الرحمن|Ar-Rahman|The Most Merciful;الرحيم|Ar-Raheem|The Most Compassionate;الملك|Al-Malik|The King;القدوس|Al-Quddus|The Most Holy;السلام|As-Salam|The Source of Peace;المؤمن|Al-Mu’min|The Giver of Security;المهيمن|Al-Muhaymin|The Guardian;العزيز|Al-Aziz|The Almighty;الجبار|Al-Jabbar|The Compeller;المتكبر|Al-Mutakabbir|The Supreme;الخالق|Al-Khaliq|The Creator;البارئ|Al-Bari|The Maker;المصور|Al-Musawwir|The Fashioner;الغفار|Al-Ghaffar|The Ever-Forgiving;القهار|Al-Qahhar|The Subduer;الوهاب|Al-Wahhab|The Bestower;الرزاق|Ar-Razzaq|The Provider;الفتاح|Al-Fattah|The Opener;العليم|Al-Alim|The All-Knowing;القابض|Al-Qabid|The Withholder;الباسط|Al-Basit|The Extender;الخافض|Al-Khafid|The Abaser;الرافع|Ar-Rafi|The Exalter;المعز|Al-Mu’izz|The Giver of Honour;المذل|Al-Mudhill|The Giver of Dishonour;السميع|As-Sami|The All-Hearing;البصير|Al-Basir|The All-Seeing;الحكم|Al-Hakam|The Judge;العدل|Al-Adl|The Just;اللطيف|Al-Latif|The Subtle One;الخبير|Al-Khabir|The All-Aware;الحليم|Al-Halim|The Forbearing;العظيم|Al-Azim|The Magnificent;الغفور|Al-Ghafur|The All-Forgiving;الشكور|Ash-Shakur|The Appreciative;العلي|Al-Ali|The Most High;الكبير|Al-Kabir|The Most Great;الحفيظ|Al-Hafiz|The Preserver;المقيت|Al-Muqit|The Sustainer;الحسيب|Al-Hasib|The Reckoner;الجليل|Al-Jalil|The Majestic;الكريم|Al-Karim|The Most Generous;الرقيب|Ar-Raqib|The Watchful;المجيب|Al-Mujib|The Responsive;الواسع|Al-Wasi|The All-Encompassing;الحكيم|Al-Hakim|The All-Wise;الودود|Al-Wadud|The Loving;المجيد|Al-Majid|The Most Glorious;الباعث|Al-Ba’ith|The Resurrector;الشهيد|Ash-Shahid|The Witness;الحق|Al-Haqq|The Truth;الوكيل|Al-Wakil|The Trustee;القوي|Al-Qawiyy|The All-Strong;المتين|Al-Matin|The Firm;الولي|Al-Waliyy|The Protecting Friend;الحميد|Al-Hamid|The Praiseworthy;المحصي|Al-Muhsi|The Accounter;المبدئ|Al-Mubdi|The Originator;المعيد|Al-Mu’id|The Restorer;المحيي|Al-Muhyi|The Giver of Life;المميت|Al-Mumit|The Bringer of Death;الحي|Al-Hayy|The Ever-Living;القيوم|Al-Qayyum|The Self-Sustaining;الواجد|Al-Wajid|The Finder;الماجد|Al-Majid|The Noble;الواحد|Al-Wahid|The One;الأحد|Al-Ahad|The Unique;الصمد|As-Samad|The Eternal Refuge;القادر|Al-Qadir|The All-Capable;المقتدر|Al-Muqtadir|The All-Powerful;المقدم|Al-Muqaddim|The Expediter;المؤخر|Al-Mu’akhkhir|The Delayer;الأول|Al-Awwal|The First;الآخر|Al-Akhir|The Last;الظاهر|Az-Zahir|The Manifest;الباطن|Al-Batin|The Hidden;الوالي|Al-Wali|The Governor;المتعالي|Al-Muta’ali|The Most Exalted;البر|Al-Barr|The Source of Goodness;التواب|At-Tawwab|The Accepter of Repentance;المنتقم|Al-Muntaqim|The Avenger;العفو|Al-Afuww|The Pardoner;الرؤوف|Ar-Ra’uf|The Most Kind;مالك الملك|Malik-ul-Mulk|Owner of All Sovereignty;ذو الجلال والإكرام|Dhul-Jalali wal-Ikram|Lord of Majesty and Generosity;المقسط|Al-Muqsit|The Equitable;الجامع|Al-Jami|The Gatherer;الغني|Al-Ghaniyy|The Self-Sufficient;المغني|Al-Mughni|The Enricher;المانع|Al-Mani|The Preventer;الضار|Ad-Darr|The Distresser;النافع|An-Nafi|The Benefactor;النور|An-Nur|The Light;الهادي|Al-Hadi|The Guide;البديع|Al-Badi|The Incomparable Originator;الباقي|Al-Baqi|The Everlasting;الوارث|Al-Warith|The Inheritor;الرشيد|Ar-Rashid|The Guide to the Right Path;الصبور|As-Sabur|The Most Patient'.split(';').map(x=>x.split('|'));
/* 'sa' was joined into 'sw' */
const dhk=id=>{if(id==='sa')id='sw';if(/^n\d{1,2}$/.test(id)){const x=NM[+id.slice(1)-1];if(x)return[id,x[0],x[1],x[2]]}const m=tbMine().find(x=>x.id===id);return m?tbRow(m):DH.find(x=>x[0]===id)||DH[0]};
/* duas the user added from the Duas section; kept in S.tb.my so they sync */
const tbMine=()=>S.tb.my||[];
const tbRow=m=>[m.id,m.a,m.n,m.e];
const tbAll=()=>[...DH,...tbMine().map(tbRow)];
const tbList=()=>ordBy(tbAll().filter(x=>!tbHid(x[0])),x=>x[0],S.ord.tb);
const tbHid=id=>(S.ord.hid||[]).includes(id);
/* after a removal the counter must not stay on the dhikr that has gone */
function tbAfterRemove(id){if(S.tb.i===id){S.tb.i=tbList()[0][0];S.tb.c=0;S.tb.r=0}}
/* built-in dhikr are only hidden (Add dua brings them back); added duas are taken off the list */
function tbRemove(id){if(tbList().length<2){toast('Keep at least one dhikr');return}
  if(id[0]==='u')tbDrop(id);else S.ord.hid=[...(S.ord.hid||[]),id];tbAfterRemove(id);toast('Removed from Tasbih')}
const tbKey=a=>{let h=5381;for(const c of a)h=((h*33)^c.codePointAt(0))>>>0;return 'u'+h.toString(36)};
const tbHas=x=>tbMine().some(m=>m.id===tbKey(x.a));
function tbToggle(x){const id=tbKey(x.a),L=tbMine();
  if(L.some(m=>m.id===id)){tbDrop(id);toast('Removed from Tasbih');return}
  if(L.length>=30){toast('Maximum 30 duas in Tasbih, remove one first');return}
  S.tb.my=[...L,{id,n:x.t.slice(0,80),a:x.a.slice(0,1500),e:(x.e||'').slice(0,800)}];save();toast('Added to Tasbih')}
function tbDrop(id){S.tb.my=tbMine().filter(m=>m.id!==id);delete S.tb.tg[id];tbAfterRemove(id);save()}
let tbSub='dh';
/* every dhikr has its own target: SubhanAllah and Alhamdulillah 33, Allahu Akbar 34, all others 3, unless the user chose a number */
const defT=id=>id==='sb'||id==='hd'?33:id==='ak'?34:3;
const tgOf=id=>{const o=(S.tb.tg||{})[id];return o>0?o:defT(id)};
const tbStat=()=>{const T=S.tb;return `Rounds: ${T.r} · Today: ${T.td[T.i]||0} · All time: ${T.tot[T.i]||0}`};
function tbDay(){const t=today();if(S.tb.dd!==t){S.tb.dd=t;S.tb.dn=0;S.tb.td={}}}
const TBC=2*Math.PI*54;
/* Ayatul Kursi is long: the small cards show how it starts, the whole verse is in full screen */
const tbLong=x=>x[1].length>100;
const tbShort=x=>tbLong(x)?x[1].split(' ').slice(0,6).join(' ')+' …':x[1];
const tbMy=x=>x[0][0]==='u';
/* heading (name and why) for the built-in dhikr; the transliteration goes under the Arabic */
const TBI={sb:['Glorifying Allah','Said 33 times after each obligatory prayer, with Alhamdulillah and Allahu Akbar (Sahih Muslim 597).'],
 hd:['Praising Allah','Said 33 times after each obligatory prayer, with SubhanAllah and Allahu Akbar (Sahih Muslim 597).'],
 ak:['Declaring Allah’s greatness','Said 34 times before sleeping, with SubhanAllah and Alhamdulillah 33 times each (Sahih al-Bukhari 3705).'],
 lh:['The best remembrance','The Prophet (peace be upon him) said the best remembrance of Allah is La ilaha illallah (at-Tirmidhi 3383).'],
 as:['Seeking forgiveness','The Prophet (peace be upon him) sought forgiveness more than seventy times a day (Sahih al-Bukhari 6307).'],
 ih:['Repentance','Whoever says it is forgiven, even if they had fled from the battlefield (Abu Dawud 1517, at-Tirmidhi 3577).'],
 sw:['Two phrases Allah loves','Light on the tongue, heavy on the scale and beloved to the Most Merciful (Sahih al-Bukhari 6406).'],
 lq:['Relying on Allah’s strength','A treasure from the treasures of Paradise (Sahih al-Bukhari 6384).'],
 sl:['Blessings on the Prophet ﷺ','Whoever sends one blessing on him, Allah sends ten blessings on them (Sahih Muslim 408).'],
 hs:['Trusting Allah in fear','Said by Prophet Ibrahim in the fire and by Prophet Muhammad when warned of an army (Sahih al-Bukhari 4563).'],
 yn:['Dua of Yunus in distress','No Muslim asks Allah for anything with these words without being answered (at-Tirmidhi 3505).'],
 kr:['Ayatul Kursi','Recited before sleeping, a guard from Allah stays with you and Shaytan does not come near until morning (Sahih al-Bukhari 2311).']};
const TBL={ih:'Astaghfirullahal-ladhi la ilaha illa huwal-Hayyul-Qayyumu wa atubu ilayh',kr:''};
/* [name, transliteration, why] for the counting screens */
function tbInfo(x){const i=TBI[x[0]];if(i)return[i[0],x[0] in TBL?TBL[x[0]]:x[2],i[1]];
  if(!tbMy(x))return[x[3],x[2],''];
  if(!DU&&!duErr)duLoad().then(()=>{if(!DU)return;if(view==='tasbih')render();if($('tbfs'))tbFullShow(true)});
  const d=DU&&DU.flatMap(c=>c.a).find(y=>tbKey(y.a)===x[0]);return[x[2],d&&d.l||'',d&&d.b||'']}
function vTasbih(){tbDay();const T=S.tb,x=dhk(T.i),tg=tgOf(T.i),[nm,tl,why]=tbInfo(x);
  const L=tbSub==='dh'?tbList():NM.map((n,i)=>['n'+(i+1),n[0],n[1],n[2]]);
  return `<button class="card tbtap" data-tbc aria-label="Count one"><b class="tbt">${esc(nm)}</b>${why?`<span class="tbwhy">${esc(why)}</span>`:''}<span class="tba${tbMy(x)?' my':''}" lang="ar" dir="rtl">${tbShort(x)}</span>${tl&&!tbLong(x)?`<span class="tbtl">${esc(tl)}</span>`:''}<small>${tbMy(x)?'':esc(x[3]===nm?'':x[3])}</small>${tbLong(x)?'<span class="tbfull-hint">Open full screen ⛶ to read all of it</span>':''}
   <span class="tbring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle class="bg" cx="60" cy="60" r="54"/><circle class="fg" id="tbfg" cx="60" cy="60" r="54" stroke-dasharray="${TBC}" stroke-dashoffset="${TBC*(1-Math.min(1,T.c/tg))}"/></svg><span><b class="tbn">${T.c}</b><small>of ${tg}</small></span></span>
   <span class="tbr" id="tbr">${tbStat()}</span><span class="tbh">Tap anywhere on this card to count</span></button>
  ${tbNav()}
  <div class="tbts">${[33,34,3,100].map(n=>`<button class="${tg===n?'on':''}" data-tbt="${n}" aria-label="Target ${n}">${n}</button>`).join('')}<button class="${[33,34,3,100].includes(tg)?'':'on'}" data-tbcu aria-label="Your own number">✎ ${[33,34,3,100].includes(tg)?'Own':tg}</button><button data-tbreset aria-label="Reset count">↺</button><button data-tbfull aria-label="Full screen">⛶</button></div>
  <div class="tbop"><button class="${T.v?'on':''}" data-tbv aria-pressed="${T.v}">📳 Vibration ${T.v?'on':'off'}</button><button class="${T.an?'on':''}" data-tban aria-pressed="${T.an}">⏭ Auto next ${T.an?'on':'off'}</button></div>
  <div class="segtab"><button class="${tbSub==='dh'?'on':''}" data-tbsub="dh">Adhkar</button><button class="${tbSub==='nm'?'on':''}" data-tbsub="nm">99 Names</button></div>
  <div${tbSub==='dh'?' data-sort="tb"':''}>${L.map(y=>`<button class="tbi ${T.i===y[0]?'on':''}" data-tbi="${y[0]}" data-k="${y[0]}">${tbSub==='nm'?`<span class="qn">${y[0].slice(1)}</span>`:''}<span class="tbm"><span class="tba2${tbMy(y)?' my':''}" lang="ar" dir="rtl">${tbShort(y)}</span><b>${esc(y[2])}</b><small>${tbLong(y)?'Full text in full screen ⛶':esc(y[3])}</small></span><span class="ck">${T.i===y[0]?'✓':''}</span>${tbSub==='dh'?DRG:''}</button>`).join('')}</div>
  ${tbSub==='dh'?'<button class="btn tbaddbtn" data-tbadd>＋ Add dua</button>':''}
  ${tbSub==='dh'&&ordChanged(tbAll().map(x=>x[0]),S.ord.tb)?'<button class="btn ghost" data-ordx="tb">Reset order</button>':''}
  ${tbSub==='dh'&&tbMy(x)?'<button class="btn ghost" data-tbrm>Remove this dua from Tasbih</button>':''}
  <p class="note">Tap a dhikr or a Name to count it. Targets: SubhanAllah 33, Alhamdulillah 33, Allahu Akbar 34, the rest 3 — or tap ✎ to type your own number for the dhikr you are on. With Auto next on, finishing a round moves to the next dhikr. ↺ resets the current count and rounds; totals stay.</p>`}
function tbUpd(){const T=S.tb;document.querySelectorAll('.tbn').forEach(e=>e.textContent=T.c);const fg=$('tbfg');if(fg)fg.style.strokeDashoffset=TBC*(1-Math.min(1,T.c/tgOf(T.i)));const r=$('tbr');if(r)r.textContent=`${tbStat()}`;if(view==='tasbih')$('tot').textContent=T.dn}
function tbCount(){tbDay();const T=S.tb;T.c++;T.dn++;S.tbd[today()]=(S.tbd[today()]||0)+1;T.tot[T.i]=(T.tot[T.i]||0)+1;T.td[T.i]=(T.td[T.i]||0)+1;let done=false;if(T.c>=tgOf(T.i)){T.c=0;T.r++;done=true}
  if(T.v)try{navigator.vibrate&&navigator.vibrate(done?[120,60,120]:12)}catch(e){}
  if(done&&T.an){const nx=tbNext(T.i);if(nx){T.i=nx;T.c=0;T.r=0;qQuiet();if($('tbfs'))tbFullShow(true);if(view==='tasbih'){render();if(!$('tbfs'))window.scrollTo({top:0})}toast('Next: '+dhk(nx)[2]);return}}
  tbUpd();qQuiet();if(done)toast('Round complete ✓')}
function tbNext(id){if(/^n\d+$/.test(id)){const n=+id.slice(1);return n<99?'n'+(n+1):null}const L=tbList(),i=L.findIndex(x=>x[0]===id);return i>=0&&i<L.length-1?L[i+1][0]:null}
/* previous / next dhikr, going round at the ends */
const tbNav=()=>`<div class="tbnav"><button data-tbmv="-1">‹ Previous</button><button data-tbmv="1">Next ›</button></div>`;
function tbMove(step){const T=S.tb,ids=/^n\d+$/.test(T.i)?NM.map((n,i)=>'n'+(i+1)):tbList().map(x=>x[0]);
  T.i=ids[(ids.indexOf(T.i)+step+ids.length)%ids.length];T.c=0;T.r=0;qQuiet();render();if($('tbfs'))tbFullShow(true)}
function tbFullShow(on){let m=$('tbfs');if(!on){if(m)m.remove();return}const T=S.tb,x=dhk(T.i),[nm,tl,why]=tbInfo(x);
  if(!m){m=document.createElement('div');m.id='tbfs';m.className='tbfs';m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-label','Tasbih full screen');document.body.appendChild(m)}
  m.innerHTML=`<div class="tbtopbar"><button class="tbx top" data-tbfx aria-label="Close full screen">✕ Close</button><button class="tbx thb" data-thb aria-label="${isDark()?'Switch to light theme':'Switch to dark theme'}">${isDark()?'☀':'☾'}</button></div><button class="tbfc${x[1].length>120?' long':''}" data-tbc aria-label="Count one"><span class="tbnm">${esc(nm)}</span>${why?`<span class="tbwhy">${esc(why)}</span>`:''}<span class="tbscroll"><span class="tba${tbMy(x)?' my':''}" lang="ar" dir="rtl">${x[1]}</span>${tl?`<span class="tbtl">${esc(tl)}</span>`:''}</span><b class="tbn">${T.c}</b><small>of ${tgOf(T.i)}</small></button>${tbNav()}<button class="tbx bottom" data-tbfx aria-label="Back to tasbih">‹ Back</button>`}
function tbClick(d){
  if(d.tbmv){tbMove(+d.tbmv);return true}
  if(d.tbc!==undefined){tbCount();return true}
  if(d.tbt!==undefined){S.tb.tg[S.tb.i]=+d.tbt;S.tb.c=0;qQuiet();render();return true}
  if(d.tbcu!==undefined){const T=S.tb;shOpen(`<h3>Your own number</h3><p>How many times for ${esc(dhk(T.i)[2])}?</p><label class="f"><input id="tbcn" type="number" inputmode="numeric" min="1" max="9999" value="${tgOf(T.i)}" aria-label="Number of times"></label><div class="actions" style="margin-top:12px"><button class="btn" data-tbcs>Set</button><button class="btn ghost" data-shx>Cancel</button></div>`);const e=$('tbcn');if(e){e.focus();e.select()}return true}
  if(d.tbcs!==undefined){const n=Math.floor(+($('tbcn')||{}).value);if(!(n>=1&&n<=9999)){toast('Enter a number from 1 to 9999');return true}S.tb.tg[S.tb.i]=n;S.tb.c=0;qQuiet();shClose();render();toast(dhk(S.tb.i)[2]+': '+n+' times');return true}
  if(d.tbreset!==undefined){if((S.tb.c||S.tb.r)&&!confirm('Reset the count and rounds to zero?'))return true;S.tb.c=0;S.tb.r=0;qQuiet();render();toast('Count reset');return true}
  if(d.tbrm!==undefined){if(confirm('Remove this dua from Tasbih?')){tbDrop(S.tb.i);qQuiet();render();toast('Removed from Tasbih')}return true}
  if(d.tbfull!==undefined){tbFullShow(true);return true}
  if(d.tbsub){tbSub=d.tbsub;render();return true}
  if(d.tbv!==undefined){S.tb.v=!S.tb.v;qQuiet();render();return true}
  if(d.tban!==undefined){S.tb.an=!S.tb.an;qQuiet();render();return true}
  if(d.tbi){if(S.tb.i!==d.tbi){S.tb.i=d.tbi;S.tb.c=0;S.tb.r=0;qQuiet()}render();window.scrollTo({top:0,behavior:'smooth'});return true}
  return false}
/* ---------- drag to reorder (Tasbih and Duas) ---------- */
const DRG='<span class="drg" data-drag aria-label="Drag to reorder">≡</span>';
/* the user's order first; anything not in it keeps its own place at the end */
function ordBy(list,key,order){if(!order||!order.length)return list;const at=x=>{const i=order.indexOf(key(x));return i<0?order.length:i};return list.map((x,i)=>[x,i]).sort((a,b)=>at(a[0])-at(b[0])||a[1]-b[1]).map(p=>p[0])}
const ordChanged=(keys,order)=>ordBy(keys,k=>k,order).join()!==keys.join();
(function(){let D=null;
  /* the held card follows the finger; the others slide out of its way; the list itself changes only on release */
  const zone=()=>$('dzone');
  const frame=()=>{if(!D||D.done)return;const z=zone(),zt=z?z.getBoundingClientRect().top:innerHeight-60;D.out=!!z&&D.y>zt;if(z)z.classList.toggle('on',D.out);
    const d=D.y<110?-10:!D.out&&D.y>zt-70?10:0;if(d)window.scrollBy(0,d);
    const dy=D.y+window.scrollY-D.start,me=D.it[D.from],top=me.top+dy,bot=top+me.h;
    /* a card gives way as soon as the held card covers half of it */
    D.to=D.from+D.it.filter((x,i)=>i>D.from&&bot>x.top+x.h/2).length-D.it.filter((x,i)=>i<D.from&&top<x.top+x.h/2).length;
    if(D.out)D.to=D.from;me.el.style.transform=`translate3d(0,${dy}px,0) scale(${D.out?.8:1.03})`;me.el.style.opacity=D.out?.6:'';
    D.it.forEach((x,i)=>{if(i===D.from)return;const m=i>D.from&&i<=D.to?-D.step:i<D.from&&i>=D.to?D.step:0;x.el.style.transform=m?`translate3d(0,${m}px,0)`:''});
    D.raf=requestAnimationFrame(frame)};
  const end=e=>{if(!D||D.done)return;D.done=true;cancelAnimationFrame(D.raf);const z=zone();z&&z.remove();
    if(D.out&&e.type==='pointerup'){const id=D.it[D.from].el.dataset.k;D=null;tbRemove(id);save();render();return}
    D.it[D.from].el.style.opacity='';const{it,from,to,box}=D,me=it[from],t=it[to],final=to>from?t.top+t.h-me.h-me.top:t.top-me.top;
    me.el.classList.add('settle');me.el.style.transform=`translate3d(0,${final}px,0)`;
    setTimeout(()=>{const els=it.map(x=>x.el);els.splice(to,0,els.splice(from,1)[0]);it.forEach(x=>{x.el.style.transform='';x.el.classList.remove('dragging','settle','sliding')});
      els.forEach(e=>box.appendChild(e));const keys=els.map(e=>e.dataset.k);if(box.dataset.sort==='tb')S.ord.tb=keys;else S.ord.du[box.dataset.cat]=keys;D=null;save();render()},180)};
  document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('[data-drag]');if(!h||D)return;const r=h.closest('[data-k]'),box=r&&r.closest('[data-sort]');if(!box)return;e.preventDefault();
    const it=[...box.children].filter(x=>x.dataset.k!==undefined).map(el=>{const b=el.getBoundingClientRect();return{el,top:b.top+window.scrollY,h:b.height}}),from=it.findIndex(x=>x.el===r);
    const gap=it.length>1?it[1].top-it[0].top-it[0].h:0;D={box,it,from,to:from,step:it[from].h+gap,y:e.clientY,start:e.clientY+window.scrollY};
    it.forEach((x,i)=>x.el.classList.add(i===from?'dragging':'sliding'));
    if(box.dataset.sort==='tb'){const z=document.createElement('div');z.id='dzone';z.textContent='🗑 Drop here to remove';document.body.appendChild(z)}try{navigator.vibrate&&navigator.vibrate(15)}catch(err){}frame()});
  document.addEventListener('pointermove',e=>{if(D)D.y=e.clientY});
  document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end);
  document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('[data-drag]'))e.preventDefault()});
  /* a tap on the handle must not open or count the row */
  document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-drag]')){e.stopPropagation();e.preventDefault()}},true);
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ordx]');if(!b)return;const id=b.dataset.ordx;
    /* the original order is saved, not an empty one, so another phone's older order cannot bring the change back */
    if(id==='tb')S.ord.tb=tbAll().map(x=>x[0]);else{const c=DU[+id];S.ord.du[duCat(c)]=c.a.map(duKey)}save();render();toast('Order reset')})})();
/* ---------- add duas from the Duas section ---------- */
let tbq='';
function tbAddRows(){const q=tbq.trim().toLowerCase();let h='',g=-1;duOnce().forEach(([ci,i,x])=>{const c=DU[ci];if(q&&!(x.t+' '+x.e+' '+x.l+' '+c.n).toLowerCase().includes(q))return;if(ci!==g){g=ci;if(!c.flat)h+=`<h4>${c.i} ${esc(c.n)}</h4>`}
  const on=tbHas(x);h+=`<button class="${on?'on':''}" data-tbpick="${ci}.${i}" aria-pressed="${on}"><span>${esc(x.t)}</span><b>${on?'✓':'＋'}</b></button>`});const back=DH.filter(x=>tbHid(x[0])&&(!q||(x[2]+' '+x[3]).toLowerCase().includes(q)));
  if(back.length)h='<h4>Removed dhikr</h4>'+back.map(x=>`<button data-tbpick="b.${x[0]}"><span>${esc(x[2])}</span><b>＋</b></button>`).join('')+'<h4>Duas</h4>'+h;
  return h||'<p class="note">Nothing found.</p>'}
function tbAddOpen(){duLoad().then(()=>{let m=$('tbam');if(m)m.remove();tbq='';m=document.createElement('div');m.id='tbam';m.className='modal';
  m.innerHTML=`<div class="sheet tbadd" role="dialog" aria-modal="true" aria-label="Add dua"><h3>Add dua</h3><div class="qsrch"><input id="tbaq" type="search" placeholder="Search duas, e.g. travel" autocomplete="off" aria-label="Search duas"></div><div id="tbal">${tbAddRows()}</div><div class="actions" style="margin-top:12px"><button class="btn" data-tbaddx>Done</button></div></div>`;document.body.appendChild(m)},()=>toast('Could not load the duas. Check your internet, then try again.'))}
document.addEventListener('input',e=>{if(e.target.id==='tbaq'){tbq=e.target.value;$('tbal').innerHTML=tbAddRows()}});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tbadd],[data-tbaddx],[data-tbpick]');if(!b)return;const d=b.dataset;
  if(d.tbadd!==undefined)tbAddOpen();else if(d.tbaddx!==undefined){const m=$('tbam');m&&m.remove()}
  else{const[ci,i]=d.tbpick.split('.');if(ci==='b'){S.ord.hid=(S.ord.hid||[]).filter(x=>x!==i);save();toast('Added to Tasbih')}else tbToggle(DU[+ci].a[+i]);const l=$('tbal'),y=l.scrollTop;l.innerHTML=tbAddRows();l.scrollTop=y;if(view==='tasbih')render()}});
