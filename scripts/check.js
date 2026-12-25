#!/usr/bin/env node
/* Error check for the web app, no packages needed:  node scripts/check.js
   The scripts are classic <script> files sharing one global scope, so they are
   also parsed together, in page order, to catch a name declared twice. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const www = path.join(__dirname, '..', 'www');
const html = fs.readFileSync(path.join(www, 'index.html'), 'utf8');
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
const styles = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m => m[1]);
let bad = 0;
const fail = msg => { console.error('ERROR', msg); bad++; };
for (const f of [...scripts, ...styles]) if (!fs.existsSync(path.join(www, f))) fail('missing file ' + f);
let all = '';
for (const f of scripts) {
  if (f === 'capacitor-core.js' || !fs.existsSync(path.join(www, f))) continue;
  const code = fs.readFileSync(path.join(www, f), 'utf8');
  try { new vm.Script(code, { filename: f }); } catch (e) { fail(f + ': ' + e.message); }
  all += code + '\n';
}
try { new vm.Script(all, { filename: 'all scripts together' }); } catch (e) { fail('together: ' + e.message); }
for (const f of styles) {
  const css = fs.readFileSync(path.join(www, f), 'utf8');
  for (const m of css.matchAll(/url\((?!['"]?data)['"]?([^'")]+)/g))
    if (!fs.existsSync(path.join(www, path.dirname(f), m[1]))) fail(f + ': missing ' + m[1]);
}
/* every "Show me" button in What's New and the welcome guide must have a screen of its own */
{
  const wn = fs.readFileSync(path.join(www, 'js/whatsnew.js'), 'utf8');
  const handler = wn.slice(wn.indexOf('function wnGo'), wn.indexOf('function wnClick'));
  for (const m of wn.slice(0, wn.indexOf('const WN_BASE')).matchAll(/go:'(\w+)'/g))
    if (!handler.includes("'" + m[1] + "'")) fail('whatsnew.js: "Show me" has no screen for ' + m[1]);
}
console.log(bad ? bad + ' problem(s)' : 'OK: ' + scripts.length + ' scripts, ' + styles.length + ' stylesheets');
process.exit(bad ? 1 : 0);
