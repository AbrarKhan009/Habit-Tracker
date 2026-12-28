/* v1.10: nothing is ever marked by the app. Unmarked days, repair of old auto marks, 7-day table, zikr and goals */
const isZikr=h=>h.t>0;
const goalsL=()=>S.hab.filter(h=>!isZikr(h)),zikrL=()=>S.hab.filter(isZikr);
/* ---- days that still have prayers without an answer (last 30 days, oldest first) ---- */
function unmarkedOn(k){return !inPer(k)&&act().some(p=>st(k,p.i)==='-')}
function trackStart(){const d=Object.keys(S.days).sort()[0];return d&&d<S.autoFrom?d:S.autoFrom}
function unmarkedDays(before){const t=before||today(),out=[];let k=addDays(t,-30);const s=trackStart();if(s>k)k=s;
  for(;k<t;k=addDays(k,1)){/* last night's Isha is still open until Fajr */
    if(k===addDays(today(),-1)&&hasLoc()&&Date.now()<windows(today()).fajr[0])continue;
    if(unmarkedOn(k))out.push(k)}
  return out}
const shortNum=k=>{const d=parse(k);return d.getDate()+' '+MON[d.getMonth()].slice(0,3)};
function unmarkedBanner(){const u=unmarkedDays();if(!u.length)return '';
  return `<button class="card umk" data-editday="${u[0]}"><b>${u.length} ${u.length===1?'day':'days'} not marked</b><small>${u.slice(0,4).map(shortNum).join(', ')}${u.length>4?'…':''} · Tap to review</small></button>`}
/* one reminder, the morning after a day that was left unmarked */
function unmarkedNotes(add,t0){for(let d=0;d<14;d++){const day=addDays(t0,d),y=addDays(day,-1);if(!unmarkedOn(y)||y<trackStart())continue;
  const older=unmarkedDays(y).length;
  add(nslot(day)+85,atTime(day,'10:00'),'Mark your namaz',`You haven’t marked your namaz for ${fmtDay(y)}${older?` (and ${older} earlier ${older===1?'day':'days'})`:''}. Please mark which prayers you prayed and which were missed.`,'mark','',y)}}
/* ---- repair: undo what older versions marked automatically (reason "unmk") ---- */
function autoFound(s){const out={p:{},np:0,g:0,x:0};
  for(const k in s.why)for(const key in s.why[k]){if(s.why[k][key]!=='unmk')continue;const id=key.slice(2);
    if(key[0]==='p'){const i=P.findIndex(p=>p.k===id);if(i>=0&&(s.days[k]||'------')[i]==='m'){(out.p[k]=out.p[k]||[]).push(P[i].n);out.np++}}
    else if(key[0]==='g')out.g++;else if(key[0]==='x')out.x++}
  return out}
function stripAuto(s){for(const k in s.why){const o=s.why[k];for(const key in o){if(o[key]!=='unmk')continue;const id=key.slice(2);
    if(key[0]==='p'){const i=P.findIndex(p=>p.k===id),a=(s.days[k]||'------').split('');if(i>=0&&a[i]==='m'){a[i]='-';const v=a.join('');if(v==='------')delete s.days[k];else s.days[k]=v}}
    else if(key[0]==='x'&&s.xw[k]&&s.xw[k][id]==='s'){delete s.xw[k][id];if(!Object.keys(s.xw[k]).length)delete s.xw[k]}
    delete o[key]}
  if(!Object.keys(o).length)delete s.why[k]}
  return s}
const needFix=()=>{if(S.noAuto)return false;const f=autoFound(S);return f.np+f.g+f.x>0};
function fixCard(){if(!needFix())return '';const f=autoFound(S);
  return `<button class="card umk" data-fix><b>${f.np} ${f.np===1?'prayer was':'prayers were'} marked missed by the app, not by you</b><small>Tap to see the dates and put them back to “Not marked”.</small></button>`}
function fixSheet(){const f=autoFound(S),ds=Object.keys(f.p).sort();
  shOpen(`<h3>Undo automatic marks</h3><p><b>${f.np} prayers on ${ds.length} ${ds.length===1?'day':'days'}</b> will change from Missed to Not marked. Also ${f.g} goal and ${f.x} exercise “skipped” marks the app added will be removed. Marks you made yourself stay. A backup is saved on this phone first.</p><div class="fixl">${ds.map(k=>`<div><b>${shortNum(k)}</b><span>${f.p[k].join(', ')}</span></div>`).join('')}</div><button class="btn" style="width:100%" data-fixgo>Back up and change them</button><button class="btn ghost" style="width:100%;margin-top:8px" data-shx>Not now</button>`)}
function fixRun(){try{localStorage.setItem(LS+'-backup-unmk',JSON.stringify(S))}catch(e){toast('Could not save the backup — nothing was changed');return}
  stripAuto(S);S.noAuto=true;shClose();save();render();toast('Done — your own marks are unchanged')}
function fixUndoCard(){return localStorage.getItem(LS+'-backup-unmk')?`<div class="card"><h3>Backup before the repair</h3><p>Your data as it was before the automatic marks were removed.</p><button class="btn ghost" data-fixcopy>Copy that backup</button></div>`:''}
/* ---- last 7 days ---- */
function tbDayCount(k){return Math.max((S.tbd||{})[k]||0,k===S.tb.dd?S.tb.dn:0)}
const tasbihOk=k=>tbDayCount(k)>0||Object.keys(S.dc[k]||{}).length>0||zikrL().some(h=>isDone(k,h.id));
const tasbihKnown=k=>k===today()||tasbihOk(k)||S.tbFrom&&k>=S.tbFrom;
const quranOk=k=>isDone(k,'qr')||(S.qp[k]||[]).length>=S.qn.g;
function colList(){return [{id:'clean',n:'Private'},{id:'ex',n:'Exercise'},...S.hab.filter(h=>h.id!=='qr').map(h=>({id:h.id,n:h.n,z:isZikr(h)}))]}
const colMax=()=>innerWidth<360?1:innerWidth<400?2:3;
const colsOn=()=>{const L=colList();return S.cols.map(id=>L.find(c=>c.id===id)).filter(Boolean)};
const yn=(ok,open)=>ok?'<td class="ok">✓</td>':open?'<td>…</td>':'<td class="no">✗</td>';
function extraCell(c,k,open){if(c.id==='clean')return !sinPin()&&S.sd[k]==='c'?yn(true):!sinPin()&&S.sd[k]==='r'?yn(false):'<td class="na">–</td>';if(c.id==='ex')return yn(xDay(k),open);return yn(isDone(k,c.id),open)}
function namazCell(k){const ps=act(),n=ps.filter(p=>st(k,p.i)==='p').length,m=ps.filter(p=>st(k,p.i)==='m').length,u=ps.length-n-m,past=k<today();
  if(inPer(k))return '<td class="na">excused</td>';
  if(past&&u===ps.length)return `<td class="na">${u} unmarked</td>`;
  return `<td class="${n===ps.length?'ok':m?'no':''}">${n}/${ps.length}${past&&u?`<small>${u} unmarked</small>`:''}</td>`}
function weekTable(sel){const t=today(),cols=colsOn().slice(0,colMax());let rows='';
  for(let i=0;i<7;i++){const k=addDays(t,-i),dt=parse(k),open=i===0;
    rows+=`<tr data-pick="${k}" class="${k===sel?'sel':''}"><th>${i===0?'Today':i===1?'Yest.':['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][dt.getDay()]+' '+dt.getDate()}</th>${namazCell(k)}${yn(quranOk(k),open)}${tasbihKnown(k)?yn(tasbihOk(k),open):'<td class="na">–</td>'}${cols.map(c=>extraCell(c,k,open)).join('')}</tr>`}
  const hidden=colsOn().length-cols.length;
  return `<div class="card"><h3>Last 7 days</h3><table class="wk wk7"><thead><tr><th></th><th>Namaz</th><th>Quran</th><th>Tasbih</th>${cols.map(c=>`<th>${esc(c.n.length>6?c.n.slice(0,5)+'…':c.n)}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table>
  ${hidden>0?`<p class="note">${hidden} chosen ${hidden===1?'column does':'columns do'} not fit on this screen.</p>`:''}<button class="btn ghost" style="width:100%;margin-top:10px" data-cols>Add other things</button></div>`}
function colSheet(){const on=colsOn().map(c=>c.id),full=on.length>=colMax();
  shOpen(`<h3>Add other things</h3><p>Namaz, Quran and Tasbih are always shown. ${full?`<b>This screen fits ${colMax()} more ${colMax()===1?'column':'columns'} — untick one to add another.</b>`:`You can add up to ${colMax()} more on this screen.`}</p><div class="shl">${colList().map(c=>{const is=on.includes(c.id);return `<button data-col="${c.id}" aria-pressed="${is}" ${!is&&full?'class="dim"':''}>${is?'☑':'☐'} ${esc(c.n)}${c.z?' (zikr)':''}</button>`}).join('')}</div><button class="btn" style="width:100%" data-shx>Done</button>`)}
function trackClick(d){
  if(d.fix!==undefined){fixSheet();return true}
  if(d.fixgo!==undefined){fixRun();return true}
  if(d.fixcopy!==undefined){navigator.clipboard.writeText(localStorage.getItem(LS+'-backup-unmk')).then(()=>toast('Backup copied'),()=>toast('Could not copy'));return true}
  if(d.cols!==undefined){colSheet();return true}
  if(d.col){const on=colsOn().map(c=>c.id);if(on.includes(d.col))S.cols=S.cols.filter(x=>x!==d.col);else if(on.length<colMax())S.cols=on.concat(d.col);else{toast('No room — untick one first');return true}save();render();colSheet();return true}
  return false}
