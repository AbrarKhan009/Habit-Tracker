/* update: see README, 'Project structure' */
/* ---------- self-update from GitHub Pages ---------- */
let updInfo=null,updLast=0;
function vNotes(n){return Array.isArray(n)?n.map(x=>'• '+esc(x)).join('<br>'):esc(n||'')}
function showUpd(u){let m=$('updm');if(!m){m=document.createElement('div');m.id='updm';m.className='modal';document.body.appendChild(m)}
  m.innerHTML=`<div class="sheet" role="dialog" aria-modal="true" aria-label="Update available"><h3>Update available · v${esc(u.versionName)}</h3><p style="margin-bottom:10px">You have v${APPV}. Your data stays when you install the update.</p>${u.notes?`<p style="color:var(--ink);margin-bottom:12px">${vNotes(u.notes)}</p>`:''}<div class="actions"><a class="btn" style="flex:1;display:flex;align-items:center;justify-content:center;text-decoration:none" href="${esc(u.apk)}" rel="noopener" data-upddl>Download update</a><button class="btn ghost" data-updlater>Later</button></div></div>`}
async function checkUpd(manual){if(!manual&&Date.now()-updLast<6*36e5)return;updLast=Date.now();const st=$('updst');if(manual&&st)st.textContent='Checking…';
  try{const r=await fetch(UPD_URL+'?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error(r.status);const u=await r.json();
    if(+u.versionCode>APPCODE&&String(u.apk||'').startsWith(UPD_BASE)){updInfo=u;showUpd(u);if(st)st.textContent='Update v'+u.versionName+' available'}else if(st)st.textContent=manual?'You have the latest version ✓':''}
  catch(e){if(st&&manual)st.textContent='Could not check — no internet?'}}
