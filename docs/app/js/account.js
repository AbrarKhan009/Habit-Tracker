/* account: see README, 'Project structure' */
/* ---------- account: Firebase Auth + Firestore over REST (own data only) ---------- */
const FB={key:'AIzaSyAkYz_Lrp_MFpqBN7PZa5BMk0MxBKH_tBQ',project:'habit-tracker-77f78',webClient:'11792801632-skas67v0imes842amad7sru5eksail0r.apps.googleusercontent.com',redirect:'https://abrarkhan009.github.io/Habit-Tracker/auth/',userDomain:'users.habit-tracker-77f78.firebaseapp.com',oldDomain:'users.habittracker.app'};
const GL=CAP&&window.Capacitor&&Capacitor.isPluginAvailable&&Capacitor.isPluginAvailable('GoogleLogin')?capacitorExports.registerPlugin('GoogleLogin'):null;
let AU=null;try{AU=JSON.parse(localStorage.getItem(LS+'-auth')||'null')}catch(e){AU=null}
/* whose data is on this phone: a different account never gets it merged in silently */
const OWN=LS+'-owner';
const hasData=()=>Object.keys(S.days).length||S.hab.length||Object.keys(S.sd).length||(S.tr||[]).length||P.some(p=>S.made[p.k]);
try{if(AU&&!localStorage.getItem(OWN))localStorage.setItem(OWN,AU.uid)}catch(e){}
function acOwner(){let o='';try{o=localStorage.getItem(OWN)||''}catch(e){}
  if(o&&o!==AU.uid&&hasData()){
    if(!confirm('This phone still holds data from a different account.\n\nOK: replace it with this account\'s data. The other account keeps its data online.\nCancel: stay signed out.')){AU=null;saveAU();return false}
    S=blank();loadFailed=false;save()}
  try{localStorage.setItem(OWN,AU.uid)}catch(e){}return true}
let acV={ac_name:'',ac_user:'',ac_pw:''},acMode='in',acBusy=false,acMsg='',acErr='',cloudT=null,cloudBusy=false,cloudAgain=false;
const saveAU=()=>{try{AU?localStorage.setItem(LS+'-auth',JSON.stringify(AU)):localStorage.removeItem(LS+'-auth')}catch(e){}};
function fbErr(m){m=String(m||'');const map={EMAIL_EXISTS:'That email or username already has an account. Sign in instead.',INVALID_LOGIN_CREDENTIALS:'Wrong email/username or password.',INVALID_PASSWORD:'Wrong password.',EMAIL_NOT_FOUND:'No account with that email or username.',USER_DISABLED:'This account is disabled.',INVALID_EMAIL:'That email address is not valid.',MISSING_PASSWORD:'Please enter a password.',TOO_MANY_ATTEMPTS_TRY_LATER:'Too many tries. Wait a few minutes and try again.',CREDENTIAL_TOO_OLD_LOGIN_REQUIRED:'For safety, sign out, sign in again, then try once more.',cancelled:'Sign-in was cancelled.',bad_state:'Sign-in could not be verified. Please try again.',expired:'Sign-in took too long. Please try again.',access_denied:'Sign-in was cancelled.'};
  for(const k in map)if(m.includes(k))return map[k];if(m.includes('WEAK_PASSWORD'))return 'Password must be at least 8 characters.';if(/Failed to fetch|NetworkError/i.test(m))return 'No internet connection.';return 'Something went wrong: '+m.slice(0,100)}
async function fbPost(path,body,host){const r=await fetch(`https://${host||'identitytoolkit.googleapis.com/v1'}/${path}?key=${FB.key}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error((j.error&&j.error.message)||('HTTP '+r.status));return j}
function setSession(j,extra){AU={uid:j.localId||j.user_id,idToken:j.idToken||j.id_token,refresh:j.refreshToken||j.refresh_token,exp:Date.now()+((+(j.expiresIn||j.expires_in)||3600)-120)*1000,email:j.email||(AU&&AU.email)||'',name:j.displayName||(AU&&AU.name)||'',via:(extra&&extra.via)||(AU&&AU.via)||'email',lastSync:AU&&AU.lastSync||0};if(extra)Object.assign(AU,extra);saveAU();track('signed-in','Signed in')}
async function idTok(){if(!AU)throw new Error('signed_out');if(Date.now()<AU.exp)return AU.idToken;
  const r=await fetch(`https://securetoken.googleapis.com/v1/token?key=${FB.key}`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:'grant_type=refresh_token&refresh_token='+encodeURIComponent(AU.refresh)});
  const j=await r.json().catch(()=>({}));if(!r.ok){const m=(j.error&&j.error.message)||'';if(/TOKEN_EXPIRED|USER_NOT_FOUND|INVALID_REFRESH_TOKEN|USER_DISABLED/.test(m)){if(/USER_NOT_FOUND/.test(m)&&isOld(AU.email))try{localStorage.removeItem(OWN)}catch(e){}/* moved on another phone: keep and merge this phone's data */AU=null;saveAU();render()}throw new Error(m||'refresh_failed')}
  AU.idToken=j.id_token;AU.refresh=j.refresh_token;AU.exp=Date.now()+((+j.expires_in||3600)-120)*1000;saveAU();return AU.idToken}
const docURL=()=>`https://firestore.googleapis.com/v1/projects/${FB.project}/databases/(default)/documents/users/${encodeURIComponent(AU.uid)}`;
async function cloudGet(){const t=await idTok();const r=await fetch(docURL(),{headers:{Authorization:'Bearer '+t}});if(r.status===404)return null;const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error((j.error&&j.error.message)||('HTTP '+r.status));
  const f=j.fields||{};try{return f.data&&f.data.stringValue?JSON.parse(f.data.stringValue):null}catch(e){return null}}
async function cloudPut(){const t=await idTok();const fields={data:{stringValue:JSON.stringify(S)},savedAt:{integerValue:String(S.savedAt||Date.now())},name:{stringValue:AU.name||''},app:{stringValue:APPV},last:{timestampValue:new Date().toISOString()}};
  const r=await fetch(docURL(),{method:'PATCH',headers:{Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify({fields})});const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error((j.error&&j.error.message)||('HTTP '+r.status))}
/* merge two saved states: union of days; for a day in both, the newer save wins; settings from the newer save */
function mergeState(a,b){const A=clean(a),B=clean(b),fixed=A.noAuto||B.noAuto;
  {const rA=A.rst||0,rB=B.rst||0;if(rA!==rB){const R=rA>rB?A:B,O=R===A?B:A;if((O.savedAt||0)<=(R.rst||0))return clean(JSON.parse(JSON.stringify(R)))}}if(fixed){stripAuto(A);stripAuto(B)}const newer=(A.savedAt||0)>=(B.savedAt||0)?A:B,older=newer===A?B:A,m=clean(JSON.parse(JSON.stringify(newer)));m.noAuto=fixed;m.tbFrom=A.tbFrom<B.tbFrom?A.tbFrom:B.tbFrom;
  for(const k of ['days','sd','rt','hd','cl','ja','xw','why','rev','sn','qp','sx','tbd']){m[k]={...(older[k]||{}),...(newer[k]||{})}}
  {const trx=[...new Set([...(older.trx||[]),...(newer.trx||[])])],M=new Map();for(const x of [...(older.tr||[]),...(newer.tr||[])]){const p=M.get(x.id)||{};M.set(x.id,{...x,sd:{...p.sd,...x.sd},rt:{...p.rt,...x.rt},sx:{...p.sx,...x.sx},sn:{...p.sn,...x.sn}})}
    m.trx=trx;m.tr=[...M.values()].filter(x=>!trx.includes(x.id));m.trm=newer.trm||older.trm;m.trIntro=!!(A.trIntro||B.trIntro);
    /* history erased on purpose (forgotten PIN) must not come back from the other copy */
    const xa=A.sinx||0,xb=B.sinx||0;if(xa!==xb){const R=xa>xb?A:B,O=R===A?B:A;if((O.savedAt||0)<=R.sinx){for(const k of ['sd','rt','sx','sn','tr','trm','trx'])m[k]=JSON.parse(JSON.stringify(R[k]));for(const k in m.why){for(const key in m.why[k])if(key.startsWith('s:')&&!((R.why[k]||{})[key]))delete m.why[k][key]}}}m.sinx=Math.max(xa,xb)}
  m.xc=[...new Map([...(older.xc||[]),...(newer.xc||[])].map(x=>[x.id,x])).values()].slice(0,60);
  if(!m.city&&older.city){m.city=older.city;m.geo=older.geo}
  m.ord={tb:newer.ord.tb.length?newer.ord.tb:older.ord.tb,du:{...older.ord.du,...newer.ord.du},hid:newer.ord.hid||older.ord.hid};
  m.dsv=[...new Set([...(older.dsv||[]),...(newer.dsv||[])])].slice(0,300);m.rst=Math.max(A.rst||0,B.rst||0);
  m.tb.my=[...new Map([...(older.tb.my||[]),...(newer.tb.my||[])].map(x=>[x.id,x])).values()].slice(0,30);
  for(const p of P){m.made[p.k]=Math.max(A.made[p.k]||0,B.made[p.k]||0)}
  m.autoFrom=A.autoFrom<B.autoFrom?A.autoFrom:B.autoFrom;m.autoTo=A.autoTo>B.autoTo?A.autoTo:B.autoTo;
  m.savedAt=Math.max(A.savedAt||0,B.savedAt||0);return clean(m)}
async function cloudSync(mode){if(!AU||cloudBusy){if(cloudBusy)cloudAgain=true;return}cloudBusy=true;updAcc();
  try{if(mode==='pull'||mode==='merge'){const c=await cloudGet();if(c){const before=JSON.stringify(S);const m=mode==='merge'?mergeState(S,c):((+c.savedAt||0)>(S.savedAt||0)?mergeState(S,c):S);if(JSON.stringify(m)!==before){S=m;loadFailed=false;try{localStorage.setItem(LS,JSON.stringify(S));window.__pref&&window.__pref.set({key:LS,value:JSON.stringify(S)})}catch(e){}render()}}}
    await cloudPut();AU.lastSync=Date.now();AU.err='';saveAU()}
  catch(e){console.error('cloud',e);if(AU){AU.err=fbErr(e.message);saveAU()}}
  finally{cloudBusy=false;updAcc();if(cloudAgain){cloudAgain=false;cloudSync('push')}}}
function cloudSoon(){if(!AU)return;clearTimeout(cloudT);cloudT=setTimeout(()=>cloudSync('push'),4000)}
function ago(t){if(!t)return 'not yet';const s=Math.round((Date.now()-t)/1000);if(s<45)return 'just now';const m=Math.round(s/60);if(m<60)return m+' min ago';const h=Math.round(m/60);if(h<24)return h+' h ago';return Math.round(h/24)+' days ago'}
function accStatus(){if(!AU)return '';if(cloudBusy)return 'Saving online…';if(AU.err)return '⚠ '+AU.err;return 'Progress saved online · '+ago(AU.lastSync)}
function updAcc(){const e=$('acst');if(e)e.textContent=accStatus()}
setInterval(updAcc,30000);
/* username accounts used to live on a domain this project does not own, so whoever buys it could reset their passwords.
   At the next sign-in such an account is moved to an address only this Firebase project controls.
   The old account is removed only after its data is safely in the new one; on any failure the old one stays in use. */
const isOld=e=>String(e||'').toLowerCase().endsWith('@'+FB.oldDomain);
async function fbDoc(j,method,fields){const r=await fetch(`https://firestore.googleapis.com/v1/projects/${FB.project}/databases/(default)/documents/users/${encodeURIComponent(j.localId)}`,{method:method||'GET',headers:{Authorization:'Bearer '+j.idToken,'Content-Type':'application/json'},body:fields?JSON.stringify({fields}):undefined});
  if(r.status===404)return null;if(!r.ok)throw new Error('HTTP '+r.status);return r.json()}
async function moveAccount(old,email,pw){let n=null,made=false;
  try{try{n=await fbPost('accounts:signUp',{email,password:pw,returnSecureToken:true});made=true}
      catch(e){if(!/EMAIL_EXISTS/.test(e.message))throw e;n=await fbPost('accounts:signInWithPassword',{email,password:pw,returnSecureToken:true})}
    const a=await fbDoc(old),b=await fbDoc(n),at=d=>+(d&&d.fields&&d.fields.savedAt&&d.fields.savedAt.integerValue||0);
    if(a&&!b)await fbDoc(n,'PATCH',a.fields);else if(a&&at(b)<at(a))return null;
    if(old.displayName){const u=await fbPost('accounts:update',{idToken:n.idToken,displayName:old.displayName,returnSecureToken:true});n={...n,displayName:old.displayName,idToken:u.idToken||n.idToken,refreshToken:u.refreshToken||n.refreshToken}}
  }catch(e){console.error('move',e);if(made){try{await fbDoc(n,'DELETE');await fbPost('accounts:delete',{idToken:n.idToken})}catch(x){}}return null}
  try{await fbDoc(old,'DELETE');await fbPost('accounts:delete',{idToken:old.idToken})}catch(e){console.error('move: old account',e)}
  try{if(localStorage.getItem(OWN)===old.localId)localStorage.setItem(OWN,n.localId)}catch(e){}
  return n}
/* username sign-in: an account still on the old address is found first and moved */
async function userSignIn(email,pw){const oldEmail=email.split('@')[0]+'@'+FB.oldDomain,go=e=>fbPost('accounts:signInWithPassword',{email:e,password:pw,returnSecureToken:true});
  let old=null;try{old=await go(oldEmail)}catch(e){if(!/INVALID_LOGIN_CREDENTIALS|EMAIL_NOT_FOUND|INVALID_PASSWORD/.test(e.message))throw e}
  if(!old)return go(email);
  return await moveAccount(old,email,pw)||old}
async function acDo(kind){if(acBusy)return;acErr='';acMsg='';const v=id=>{const e=$(id);return e?e.value.trim():''};
  let who=v('ac_user'),pw=$('ac_pw')?$('ac_pw').value:'',nm=v('ac_name');
  const isEmail=who.includes('@'),email=isEmail?who.toLowerCase():(who?who.toLowerCase().replace(/[^a-z0-9._-]/g,'')+'@'+FB.userDomain:'');
  try{
    if(kind==='forgot'){if(!isEmail){acErr='Password reset works only for accounts with a real email.';render();return}acBusy=true;render();await fbPost('accounts:sendOobCode',{requestType:'PASSWORD_RESET',email});acMsg='Reset link sent to '+email+'. Check your inbox (and spam).';return}
    if(!who){acErr=isEmail||kind!=='up'?'Enter your email or username.':'Choose an email or username.';render();return}
    if(!isEmail&&!/^[a-z0-9._-]{3,30}$/.test(email.split('@')[0])){acErr='Username: 3–30 letters, numbers, dots, dashes or underscores.';render();return}
    if(kind==='up'?pw.length<8:!pw){acErr=kind==='up'?'Password must be at least 8 characters.':'Please enter your password.';render();return}
    acBusy=true;render();
    if(kind==='up'){if(!nm){acBusy=false;acErr='Please enter your name.';render();return}
      const j=await fbPost('accounts:signUp',{email,password:pw,returnSecureToken:true});
      const u=await fbPost('accounts:update',{idToken:j.idToken,displayName:nm,returnSecureToken:true});
      setSession({...j,displayName:nm,idToken:u.idToken||j.idToken,refreshToken:u.refreshToken||j.refreshToken},{via:isEmail?'email':'username'});
      if(isEmail)fbPost('accounts:sendOobCode',{requestType:'VERIFY_EMAIL',idToken:AU.idToken}).then(()=>toast('Check your inbox to verify your email')).catch(()=>{})}
    else{const j=isEmail?await fbPost('accounts:signInWithPassword',{email,password:pw,returnSecureToken:true}):await userSignIn(email,pw);setSession(j,{via:isEmail?'email':'username'})}
    if(!acOwner()){acErr='Signed out again, to protect the data on this phone.';return}acV={ac_name:'',ac_user:'',ac_pw:''};acBusy=false;render();toast('Signed in ✓');await cloudSync('merge')}
  catch(e){acErr=fbErr(e.message)}finally{acBusy=false;render()}}
async function acGoogle(){if(!GL||acBusy)return;acErr='';acBusy=true;acMsg='Waiting for Google…';render();
  try{const nonce=Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
    const r=await GL.signIn({clientId:FB.webClient,redirect:FB.redirect,nonce});
    try{const c=JSON.parse(atob(String(r.idToken).split('.')[1].replace(/-/g,'+').replace(/_/g,'/')));if(c.nonce&&c.nonce!==nonce)throw new Error('bad_state')}catch(e){if(e.message==='bad_state')throw e}
    const j=await fbPost('accounts:signInWithIdp',{postBody:'id_token='+encodeURIComponent(r.idToken)+'&providerId=google.com',requestUri:FB.redirect,returnSecureToken:true,returnIdpCredential:true});
    setSession(j,{via:'google'});if(!acOwner()){acErr='Signed out again, to protect the data on this phone.';acMsg='';return}acV={ac_name:'',ac_user:'',ac_pw:''};acMsg='';acBusy=false;render();toast('Signed in with Google ✓');await cloudSync('merge')}
  catch(e){acErr=fbErr(e.message||e);acMsg=''}finally{acBusy=false;render()}}
async function acCancelGoogle(){try{GL&&await GL.cancel()}catch(e){}acBusy=false;acMsg='';render()}
function acSignOut(){if(!AU)return;clearTimeout(cloudT);
  let wipe=confirm('Sign out.\n\nAlso remove your data from this phone? It stays saved online and comes back when you sign in.\n\nOK: remove it from this phone\nCancel: keep it on this phone');
  if(wipe&&(AU.err||!AU.lastSync)&&!confirm('Your last online save did not finish, so removing the data here could lose recent changes. Remove it anyway?'))wipe=false;
  AU=null;saveAU();if(wipe){S=blank();loadFailed=false;save();try{localStorage.removeItem(OWN)}catch(e){}}
  acMode='in';render();toast(wipe?'Signed out — data removed from this phone':'Signed out — your data stays on this phone')}
/* delete the online copy and the account itself; data on the phone is kept */
async function acDelete(){if(!AU||acBusy)return;
  if(!confirm('Delete your account and everything saved online?\n\nThis cannot be undone. The data on this phone is kept.'))return;
  acBusy=true;acErr='';render();
  try{const t=await idTok();const r=await fetch(docURL(),{method:'DELETE',headers:{Authorization:'Bearer '+t}});
    if(!r.ok&&r.status!==404){const j=await r.json().catch(()=>({}));throw new Error((j.error&&j.error.message)||('HTTP '+r.status))}
    await fbPost('accounts:delete',{idToken:t});clearTimeout(cloudT);AU=null;saveAU();try{localStorage.removeItem(OWN)}catch(e){}acMode='in';toast('Account and online data deleted')}
  catch(e){acErr=fbErr(e.message)}finally{acBusy=false;render()}}
function accCard(){const notice='<p class="acn">Saved online under your account so it comes back on a new phone. This includes anything private you record, such as period or streak entries. Other app users cannot see it; whoever runs the app\'s database technically could. You can delete it below.</p>';
  if(AU){const who=AU.via==='username'?AU.email.split('@')[0]+' (username)':AU.email;
    return `<div class="card acc"><h3>Account</h3><div class="acu"><div class="ava">${esc((AU.name||who||'?').trim().charAt(0).toUpperCase())}</div><div><b>${esc(AU.name||'Signed in')}</b><small>${esc(who)}${AU.via==='google'?' · Google':''}</small></div></div>
    <p class="acst" id="acst">${esc(accStatus())}</p>${isOld(AU.email)?'<p class="acerr">To secure this account, sign out (choose Cancel to keep your data on this phone), then sign in again with the same username and password.</p>':''}${notice}${acErr?`<p class="acerr" role="alert">${esc(acErr)}</p>`:''}<div class="actions"><button class="btn ghost" data-acout>Sign out</button><button class="btn ghost" data-acdel ${acBusy?'disabled':''}>Delete account &amp; online data</button></div></div>`}
  const up=acMode==='up';
  return `<div class="card acc"><h3>Account</h3><p>Sign in so your data is saved online automatically and comes back on a new phone.</p>
  ${GL?`<button class="btn gbtn" data-acg ${acBusy?'disabled':''}><svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.2-.1-2.3-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.3 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.2-.1-2.3-.4-3.5z"/></svg>Continue with Google</button>${acBusy&&acMsg==='Waiting for Google…'?'<button class="btn ghost" data-acgx style="width:100%;margin-top:8px">Cancel</button>':''}<div class="or"><span>or</span></div>`:''}
  <div class="segtab" style="margin-bottom:12px"><button class="${up?'':'on'}" data-acmode="in">Sign in</button><button class="${up?'on':''}" data-acmode="up">Create account</button></div>
  ${up?`<label class="f">Your name<input id="ac_name" autocomplete="name" maxlength="40" value="${esc(acV.ac_name)}"></label>`:''}
  <label class="f" style="margin-top:10px">Email or username<input id="ac_user" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="80" placeholder="you@gmail.com or a username" value="${esc(acV.ac_user)}"></label>
  <label class="f" style="margin-top:10px">Password${up?' (min. 8 characters)':''}<input id="ac_pw" type="password" autocomplete="${up?'new-password':'current-password'}" maxlength="100" value="${esc(acV.ac_pw)}"></label>
  ${acErr?`<p class="acerr" role="alert">${esc(acErr)}</p>`:''}${acMsg&&acMsg!=='Waiting for Google…'?`<p class="acok">${esc(acMsg)}</p>`:''}
  <div class="actions" style="margin-top:12px"><button class="btn" data-acgo="${up?'up':'in'}" ${acBusy?'disabled':''}>${acBusy?'Please wait…':up?'Create account':'Sign in'}</button>${up?'':'<button class="btn ghost" data-acgo="forgot">Forgot password</button>'}</div>
  <p class="acn" style="margin-top:12px">No email? Choose a username instead. Password reset only works with a real email.</p></div>`}
/* anonymous user count: each phone adds 1 to a counter once a day, once a month, once per version and once ever.
   Nothing that identifies the phone or the person is sent. The owner reads the numbers in the Firebase console (collection "stats"). */
const CNT='azan-count';
let cntBusy=false;
async function countMe(){if(!CAP||statsOff()||cntBusy||!navigator.onLine)return;cntBusy=true;
  try{let c={};try{c=JSON.parse(localStorage.getItem(CNT))||{}}catch(e){}
    const d=today(),m=d.slice(0,7),v=APPCODE+'-'+m,ids=[];
    if(!c.total)ids.push('total');if(c.d!==d)ids.push('d-'+d);if(c.m!==m)ids.push('m-'+m);if(c.v!==v)ids.push('v'+v);
    if(!ids.length)return;
    const base=`projects/${FB.project}/databases/(default)/documents`;
    const r=await fetch(`https://firestore.googleapis.com/v1/${base}:commit?key=${FB.key}`,{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({writes:ids.map(id=>({transform:{document:`${base}/stats/${id}`,fieldTransforms:[{fieldPath:'users',increment:{integerValue:'1'}}]}}))})});
    if(r.ok)localStorage.setItem(CNT,JSON.stringify({total:1,d,m,v}))}
  catch(e){}finally{cntBusy=false}}
setTimeout(countMe,6000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)countMe()});
