// Browser test for the anonymous statistics, on the built page (run `npx cap sync android` first), with a fake GoatCounter.
// Needs Node 22+ and Microsoft Edge (set EDGE to another Chromium). Nothing reaches the real GoatCounter or Firebase:
// their requests are intercepted and answered here. Usage: node scripts/stats-test.js
const http = require('http'), fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..', 'android/app/src/main/assets/public');
const EDGE = process.env.EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const PORT = 8793, DBG = 9355, SITE = `http://azan.test:${PORT}`, sleep = ms => new Promise(r => setTimeout(r, ms));
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };
const GIF = 'R0lGODlhAQABAIAAAP///wAAACH5BAEAAAAALAAAAAABAAEAAAICRAEAOw==';
// Just enough of Capacitor for the page to believe it is the Android app (served in place of capacitor-core.js).
const ANDROID = `var capacitorExports=(()=>{const p=new Proxy({},{get:(t,k)=>k==='then'?undefined:async()=>({})});
  window.Capacitor={isNativePlatform:()=>true,isPluginAvailable:()=>false,getPlatform:()=>'android',convertFileSrc:x=>x};return {registerPlugin:()=>p}})();`;

async function run(platform) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'azan-stats-'));
  const edge = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${DBG}`, `--user-data-dir=${dir}`, '--no-first-run', '--disable-gpu',
    // second safety net: even an unintercepted request to these hosts could not leave the machine
    '--host-resolver-rules=MAP azan.test 127.0.0.1, MAP *.goatcounter.com 0.0.0.0, MAP *.googleapis.com 0.0.0.0',
    `--unsafely-treat-insecure-origin-as-secure=${SITE}`, 'about:blank'], { stdio: 'ignore' });
  let page;
  for (let i = 0; i < 60 && !page; i++) { try { page = (await (await fetch(`http://127.0.0.1:${DBG}/json`)).json()).find(x => x.type === 'page'); } catch {} await sleep(250); }
  const ws = new WebSocket(page.webSocketDebuggerUrl); await new Promise(r => ws.onopen = r);
  let id = 0; const wait = new Map(), counts = [], firebase = [], errors = [];
  const send = (method, params = {}) => new Promise(res => { const i = ++id; wait.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
  ws.onmessage = e => {
    const m = JSON.parse(e.data);
    if (m.id) { wait.get(m.id)?.(m.result); wait.delete(m.id); return; }
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method !== 'Fetch.requestPaused') return;
    const { requestId, request: q } = m.params, u = new URL(q.url);
    if (u.host === `azan.test:${PORT}` && !(platform === 'android' && u.pathname === '/capacitor-core.js')) return send('Fetch.continueRequest', { requestId });
    if (u.host === `azan.test:${PORT}`) return send('Fetch.fulfillRequest', { requestId, responseCode: 200, body: Buffer.from(ANDROID).toString('base64'), responseHeaders: [{ name: 'Content-Type', value: 'text/javascript' }] });
    if (u.host === 'habittracker.goatcounter.com') counts.push({ p: u.searchParams.get('p'), e: u.searchParams.get('e'), referrer: q.headers.Referer });
    if (u.host === 'firestore.googleapis.com') firebase.push(q.method);
    send('Fetch.fulfillRequest', { requestId, responseCode: 200, body: GIF,
      responseHeaders: [{ name: 'Content-Type', value: 'image/gif' }, { name: 'Access-Control-Allow-Origin', value: '*' }, { name: 'Access-Control-Allow-Headers', value: '*' }] });
  };
  await send('Page.enable'); await send('Runtime.enable'); await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] });
  await send('Page.addScriptToEvaluateOnNewDocument', { source: `window.__csp=[];document.addEventListener('securitypolicyviolation',e=>__csp.push(e.blockedURI));` });
  const js = async expression => (await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })).result.value;
  const csp = [];
  const load = async () => { csp.push(...(await js('window.__csp||[]') || [])); await send('Page.navigate', { url: `${SITE}/index.html` }); await sleep(8500); };
  const taken = () => counts.splice(0).map(c => c.p).sort().join(' ');
  const results = [], check = (name, ok, got) => results.push({ name, ok, got });
  const v = () => js('APPCODE');

  await load(); const code = await v(), P = `/${platform}/`;
  const first = [...counts]; let got = taken();
  check('first open sends install, daily-open and the version once', got === [`${P}content-v${code}`, `${P}daily-open`, `${P}install`].join(' '), got);
  check('counts are events, with no referrer', first.every(c => c.e === 'true' && !c.referrer), JSON.stringify(first));
  await load(); got = taken(); check('same day again sends nothing', got === '', got);
  await js(`(()=>{const c=JSON.parse(localStorage.getItem('azan-gc'));c.d='2000-01-01';c.c='2000-01-01-${code}';localStorage.setItem('azan-gc',JSON.stringify(c))})()`);
  await load(); got = taken(); check('next day sends daily-open and version, not install', got === `${P}content-v${code} ${P}daily-open`, got);
  await js(`setSession({localId:'u1',idToken:'t',refreshToken:'r',expiresIn:3600,email:'a@b.c'})`); await sleep(800);
  got = counts.map(c => c.p).join(' '); check('sign-in is counted, without any account detail', got === `${P}signed-in`, got); counts.length = 0;
  await js(`localStorage.removeItem('azan-test-db-auth');localStorage.removeItem('qaza-tracker-v1-auth')`);
  await load(); counts.length = 0;
  await js(`go('settings')`); await sleep(500);
  const sw = await js(`(()=>{const b=document.querySelector('[data-stats]');if(!b)return 'missing';const was=b.getAttribute('aria-checked');b.click();return was+'>'+document.querySelector('[data-stats]').getAttribute('aria-checked')})()`);
  check('Settings switch is on by default and turns off', sw === 'true>false', sw);
  await js(`localStorage.removeItem('azan-gc');localStorage.removeItem('azan-count')`); firebase.length = 0;
  await load(); await js(`setSession({localId:'u1',idToken:'t',refreshToken:'r',expiresIn:3600})`); await sleep(800);
  got = taken(); check('switched off: nothing is sent to GoatCounter', got === '', got);
  if (platform === 'android') {
    check('switched off: no user count goes to Firebase', !(await js(`localStorage.getItem('azan-count')`)), '');
    await js(`setStats(true)`); await sleep(2000);
    check('switched back on: both counts resume', taken().includes(`${P}install`) && !!(await js(`localStorage.getItem('azan-count')`)), '');
  }
  csp.push(...(await js('window.__csp||[]') || []));
  check('security policy blocked nothing', csp.length === 0, csp.join(' '));
  await js(`(new Image()).src='https://example.com/x.gif'`); await sleep(500);
  check('security policy does block other image hosts', (await js('window.__csp.length')) > 0, '');
  check('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));
  await send('Browser.close'); edge.kill();
  try { fs.rmSync(dir, { recursive: true, force: true }); } catch {}
  return results;
}

(async () => {
  const server = http.createServer((q, r) => {
    const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
  }).listen(PORT, '127.0.0.1');
  let fail = 0;
  for (const platform of ['web', 'android']) {
    console.log(`-- ${platform}`);
    for (const t of await run(platform)) { console.log(`${t.ok ? 'PASS' : 'FAIL'} ${t.name}${t.ok ? '' : '  got: ' + t.got}`); if (!t.ok) fail++; }
    await sleep(1000);
  }
  server.close(); console.log(`${fail} failed`); process.exit(fail ? 1 : 0);
})();
