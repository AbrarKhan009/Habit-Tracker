#!/usr/bin/env python3
"""Copy the app into docs/app/ so it runs in a web browser (GitHub Pages /Habit-Tracker/app/).
Each script and stylesheet address gets a tag made from its contents, so a browser never mixes
an old saved file with new ones. Usage: python3 scripts/web.py (publish.py runs it too)."""
import hashlib, re, shutil, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
src, out = root / 'www', root / 'docs' / 'app'
if out.exists():
    shutil.rmtree(out)
shutil.copytree(src, out)
def tag(m):
    f = out / m.group(2)
    if not f.is_file():
        return m.group(0)
    return f'{m.group(1)}="{m.group(2)}?v={hashlib.sha256(f.read_bytes()).hexdigest()[:10]}"'
page = out / 'index.html'
html, n = re.subn(r'\b(src|href)="([^":?#]+\.(?:js|css))"', tag, page.read_bytes().decode('utf-8'))
# install details and offline use: only the web copy gets these, not the Android app
import json
for name in ('manifest.webmanifest', 'icon-192.png', 'icon-512.png'):
    shutil.copy(root / 'web' / name, out / name)
head = '<link rel="manifest" href="manifest.webmanifest"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">'
reg = "<script>if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js'))</script>"
assert '</head>' in html and '</body>' in html
html = html.replace('</head>', head + '</head>', 1).replace('</body>', reg + '</body>', 1)
page.write_bytes(html.encode('utf-8'))
# saved for offline use: everything except the scanned Tafsir pages, which are saved when first opened
tagged = dict((u.split('?')[0], u) for u in re.findall(r'(?:src|href)="([^":#]+\?v=[0-9a-f]+)"', html))
files, digest = ['./'], hashlib.sha256(html.encode('utf-8'))
for f in sorted(out.rglob('*')):
    rel = f.relative_to(out).as_posix()
    if f.is_file() and not rel.startswith('tafsir/pages/') and rel != 'index.html':
        files.append(tagged.get(rel, rel))
        digest.update(rel.encode() + f.read_bytes())
sw = (root / 'web' / 'sw.js').read_text(encoding='utf-8')
sw = sw.replace('__TAG__', digest.hexdigest()[:10]).replace('__FILES__', json.dumps(files))
(out / 'sw.js').write_text(sw, encoding='utf-8')
print('offline list:', len(files), 'files')
print('web copy written,', n, 'files tagged')
