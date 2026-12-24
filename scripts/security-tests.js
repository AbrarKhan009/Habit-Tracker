#!/usr/bin/env node
/* Security tests, no packages needed:  node scripts/security-tests.js
   Every test below fails if the matching fix is removed. Part of `npm test`. */
const fs = require('fs'), path = require('path'), vm = require('vm'), cp = require('child_process');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
let failed = 0, passed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log('PASS ' + name); }
  catch (e) { failed++; console.error('FAIL ' + name + ': ' + e.message); }
}
const ok = (c, m) => { if (!c) throw new Error(m || 'condition is false'); };

/* ---- the app's own logic, loaded without a browser ---- */
const stub = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => '' : stub, apply: () => stub, construct: () => stub, set: () => true });
const store = {};
const ctx = { console, CAP: false, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  document: stub, navigator: stub, location: { search: '', hash: '' }, setTimeout: () => 0, setInterval: () => 0, clearTimeout() {}, addEventListener() {},
  fetch: () => Promise.reject(new Error('no network in tests')) };
ctx.window = ctx; vm.createContext(ctx);
const run = code => vm.runInContext(code, ctx);
for (const f of ['places.js', 'athan.js', 'track.js', 'state.js', 'prayer-times.js', 'reasons-review.js', 'account.js'])
  vm.runInContext(read('www/js/' + f), ctx, { filename: f });

test('esc() neutralises every HTML and quote character', () => {
  const o = run(`esc(\`<img src=x onerror=a('b') "c"> & x\`)`);
  ok(!/[<>"']/.test(o) && !o.includes('undefined') && o.includes('&#39;') && o.includes('&quot;') && o.includes('&lt;'), o);
});
test('a typed "Other" reason cannot inject markup (whyLabel)', () => {
  run(`S.wo={'2026-01-01':{'p:fajr':'<img src=x onerror=alert(1)>'}}`);
  const o = run(`whyLabel('other','2026-01-01','p:fajr')`);
  ok(o.includes('Other:') && !o.includes('<'), o);
});
test('clean() limits lengths and types of saved text', () => {
  const s = run(`clean({geo:{lat:1,lng:2,n:'x'.repeat(500)},wo:{'2026-01-01':{'p:fajr':'y'.repeat(900)}},tb:{tg:{hd:-4,sb:'x',ak:20000,lh:15}},dsv:['ok','z'.repeat(999),5]})`);
  ok(s.geo.n.length <= 60, 'city name length');
  ok(s.wo['2026-01-01']['p:fajr'].length <= 200, 'reason length');
  ok(!s.tb.tg.hd && !s.tb.tg.sb && !s.tb.tg.ak && s.tb.tg.lh === 15, 'tasbih targets');
  ok(s.dsv.length === 1 && s.dsv[0] === 'ok', 'saved duas');
});
test('merging: a reset on one phone is not undone by an idle phone', () => {
  const geo = `city:'gps',geo:{lat:24.8,lng:67,n:'K',cc:'PK'}`;
  const d = run(`(()=>{const idle=clean({days:{'2026-01-03':'pppppp'},savedAt:100,${geo}}),reset=clean({savedAt:500,rst:400,${geo}});return mergeState(idle,reset).days['2026-01-03']||''})()`);
  ok(d === '', 'an idle phone brought the old day back');
  const k = run(`(()=>{const busy=clean({days:{'2026-01-03':'pppppp'},savedAt:900,${geo}}),reset=clean({savedAt:500,rst:400,${geo}});const m=mergeState(busy,reset);return (m.days['2026-01-03']||'')+'|'+m.rst})()`);
  ok(k === 'pppppp|400', 'a phone used after the reset lost its day or the reset marker: ' + k);
});
test('merging: saved duas from two phones are joined', () => {
  const o = run(`mergeState(clean({dsv:['A'],savedAt:1}),clean({dsv:['B'],savedAt:2})).dsv.sort().join()`);
  ok(o === 'A,B', o);
});
test('password rules: 8+ for new accounts, old short passwords can still sign in', () => {
  const a = read('www/js/account.js');
  ok(/kind==='up'\?pw\.length<8:!pw/.test(a));
});

/* ---- code and page ---- */
const html = read('www/index.html');
const csp = (html.match(/Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
test('CSP: no eval, no plugins, outgoing connections allow-listed', () => {
  ok(csp, 'no CSP meta tag');
  ok(!/unsafe-eval/.test(csp) && /object-src 'none'/.test(csp) && /base-uri 'self'/.test(csp));
  const conn = (csp.match(/connect-src ([^;]+)/) || [])[1] || '';
  ok(conn && !/\*/.test(conn) && !/ https:( |$)/.test(conn), 'connect-src too open: ' + conn);
});
test('page has no inline script or inline event handlers', () => {
  ok(!/<script>/.test(html) && !/\son[a-z]+\s*=\s*["']/.test(html.replace(/<svg[\s\S]*?<\/svg>/g, '')));
});
test('no eval, new Function, document.write or file:// in the app code', () => {
  for (const f of fs.readdirSync(path.join(root, 'www/js'))) {
    const c = read('www/js/' + f).replace(/\/\*[\s\S]*?\*\//g, '');
    ok(!/\beval\s*\(|new Function\s*\(|document\.write\s*\(|file:\/\//.test(c), f);
  }
});
test('app updates are accepted only from the GitHub Pages site', () => {
  ok(/UPD_BASE='https:\/\/abrarkhan009\.github\.io\/Habit-Tracker\/'/.test(read('www/js/state.js')));
  ok(/startsWith\(UPD_BASE\)/.test(read('www/js/update.js')));
});
test('sign-out and account switching protect data; account deletion exists', () => {
  const a = read('www/js/account.js');
  ok(/function acOwner\(/.test(a) && /acOwner\(\)/.test(a) && /accounts:delete/.test(a) && /method:'DELETE'/.test(a));
});
test('username accounts use an address only this Firebase project controls, and old ones are moved safely', () => {
  const a = read('www/js/account.js');
  ok(/userDomain:'users\.habit-tracker-77f78\.firebaseapp\.com'/.test(a));
  ok(a.indexOf("fbDoc(n,'PATCH',a.fields)") > 0 && a.indexOf("fbDoc(n,'PATCH',a.fields)") < a.indexOf("fbDoc(old,'DELETE')"), 'copy before delete');
});
test('Google sign-in nonce is checked when Google returns one', () => {
  ok(/c\.nonce&&c\.nonce!==nonce/.test(read('www/js/account.js')));
});

/* ---- Android ---- */
const manifest = read('android/app/src/main/AndroidManifest.xml');
test('manifest: backups off, no plain http, network config present', () => {
  ok(/allowBackup="false"/.test(manifest) && /usesCleartextTraffic="false"/.test(manifest) && /networkSecurityConfig="@xml\/network_security_config"/.test(manifest));
  ok(/cleartextTrafficPermitted="false"/.test(read('android/app/src/main/res/xml/network_security_config.xml')));
});
test('manifest: only the main screen and the widget are exported', () => {
  const ex = [...manifest.matchAll(/<(activity|receiver|service|provider)\b[^>]*?android:name="([^"]+)"[^>]*?android:exported="true"/g)].map(m => m[2]).sort();
  ok(ex.join() === '.PrayerWidget' || ex.join() === '.PrayerWidget,.MainActivity' || ex.join() === '.MainActivity,.PrayerWidget', 'exported: ' + ex.join());
});
test('tafsir pages: every listed page is in the app', () => {
  for (const r of JSON.parse(read('www/tafsir/pages.json'))) for (let n = r[4]; n <= r[5]; n++) ok(fs.existsSync(path.join(root, 'www/tafsir/pages/' + n + '.webp')), 'page ' + n);
});
test('Quran text from outside: plain text only, one entry per verse, topics in range', () => {
  const M = JSON.parse(read('www/quran/meta.json')), T = JSON.parse(read('www/quran/urtq.json'));
  ok(T.length === 114 && T.every((s, i) => s.length === M[i][4] && s.every(x => x && !x.includes('<'))), 'translation');
  M.forEach((m, i) => { const n = JSON.parse(read('www/tafsir/tq' + (i + 1) + '.json')); ok(n.notes.length === m[4] && !JSON.stringify(n).includes('<'), 'notes ' + (i + 1)); });
  for (const [s, f, t] of JSON.parse(read('www/quran/topics.json'))) ok(f >= 1 && f <= t && t <= M[s - 1][4], 'topic ' + s + ':' + f);
});
test('Sin Tracker: trackers are cleaned and merged, erased history stays erased', () => {
  ok(/sinWipe\(\)/.test(read('www/js/sintracker.js')) && /sinx/.test(read('www/js/account.js')) && /ID\.test\(x\.id\)/.test(read('www/js/state.js')));
  ok(!/Clean streak:/.test(read('www/js/habits.js')), 'streak must not show outside its own section');
});
test('offline recitation: one fixed https source, checked names, private storage', () => {
  const j = read('android/app/src/main/java/com/abrarkhan/habittracker/Recitations.java');
  ok(/BASE = "https:\/\/everyayah\.com\/data\/"/.test(j) && /getFilesDir\(\)/.test(j));
  ok(j.includes('matches("[A-Za-z0-9_-]{1,60}")') && j.includes('matches("[0-9]{6}")'));
  ok(!/getString\("url"\)/.test(read('android/app/src/main/java/com/abrarkhan/habittracker/QuranPlugin.java')));
});
test("What's New: lists only releases the phone has not seen, never in the future", () => {
  const w = {}; vm.createContext(w);
  vm.runInContext(read('www/js/whatsnew.js').split('function wnModal')[0], w);
  const n = c => vm.runInContext(c, w);
  ok(n('wnSince(31,34).length') === 2 && n('wnSince(34,34).length') === 0 && n('wnSince(31,33).length') === 0);
  ok(n('WN.every(x => x.v <= ' + read('www/js/state.js').match(/APPCODE=(\d+)/)[1] + ')'), 'entry newer than this build');
});
test('file sharing covers only the cache folder', () => {
  ok(!/external-path|files-path|root-path/.test(read('android/app/src/main/res/xml/file_paths.xml')));
});
test('Google sign-in: state is checked first and a pending sign-in expires', () => {
  const j = read('android/app/src/main/java/com/abrarkhan/habittracker/GoogleLoginPlugin.java');
  const h = j.slice(j.indexOf('handleOnNewIntent'));
  ok(/LIFETIME_MS/.test(j) && /\"expired\"/.test(j));
  ok(h.indexOf('state.equals') > 0 && h.indexOf('state.equals') < h.indexOf('getQueryParameter("error")'));
});
test('WebView settings are explicit', () => {
  const c = JSON.parse(read('capacitor.config.json'));
  ok(c.android.allowMixedContent === false && c.android.webContentsDebuggingEnabled === false && !c.server);
});

/* ---- repository ---- */
test('.gitignore covers keys and settings files', () => {
  const g = read('.gitignore');
  for (const p of ['keystore.properties', '*.jks', '.env', '*.p12', '*.pem', '*.key', 'google-services.json', '*service-account*.json'])
    ok(g.split(/\r?\n/).includes(p), 'missing ' + p);
});
test('no key file or secret is committed', () => {
  let files = [];
  try { files = cp.execSync('git ls-files', { cwd: root }).toString().split('\n').filter(Boolean); } catch (e) { return; }
  ok(!files.some(f => /(^|\/)(keystore\.properties|.*\.(jks|p12|pem|key)|google-services\.json|.*service-account.*\.json|\.env.*)$/.test(f)), 'a secret file is tracked');
  for (const f of files) {
    if (!/\.(js|html|md|gradle|json|xml|java|yml|properties|txt)$/.test(f) || /package-lock\.json$/.test(f) || /docs\/.*\.apk/.test(f)) continue;
    let c; try { c = fs.readFileSync(path.join(root, f), 'utf8'); } catch (e) { continue; }
    ok(!/-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(c), 'private key in ' + f);
    ok(!/(storePassword|keyPassword)\s*=\s*[^\s.<{$]/.test(c.replace(/`[^`]*`/g, '')), 'password in ' + f);
  }
});
test('Firestore rules: own document only, same fields the app writes, size limit', () => {
  const r = read('firebase/firestore.rules');
  ok(/request\.auth\.uid == uid/.test(r) && /match \/users\/\{uid\}/.test(r));
  ok(!/allow [a-z, ]+: if true/.test(r), 'open rule');
  const rules = (r.match(/hasOnly\(\[([^\]]+)\]/) || [])[1].match(/'(\w+)'/g).map(s => s.replace(/'/g, '')).sort();
  const put = read('www/js/account.js').match(/const fields=\{([^;]+)\};/)[1];
  const written = [...put.matchAll(/(?:^|,)(\w+):\{(?:string|integer|timestamp)Value/g)].map(m => m[1]).sort();
  ok(rules.join() === written.join(), 'rules ' + rules + ' vs app ' + written);
  ok(/size\(\) < 1000000/.test(r));
});
test('privacy page names every service, and the app links to it', () => {
  const p = read('docs/privacy.html');
  ok(/Firebase/.test(p) && /GitHub Pages/.test(p) && /everyayah\.com/.test(p) && /Delete account/.test(p));
  ok(/privacy\.html/.test(read('www/js/history-settings.js')) && /privacy\.html/.test(read('docs/index.html')));
});
test('every font has a licence line', () => {
  const l = read('www/fonts/LICENSES.txt');
  for (const f of fs.readdirSync(path.join(root, 'www/fonts')).filter(f => f.endsWith('.woff2')))
    ok(l.includes(f.replace(/(-latin)?-(400|600|800|700)?-?normal\.woff2|\.woff2/, '')) || l.includes(f.slice(0, 12)), f);
});
test('GitHub Actions: minimal rights and actions pinned to commits', () => {
  const w = read('.github/workflows/test.yml');
  ok(/permissions:\s*\n\s*contents: read/.test(w));
  for (const m of w.matchAll(/uses:\s*(\S+)/g)) ok(/@[0-9a-f]{40}$/.test(m[1]), m[1] + ' is not pinned');
});

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
