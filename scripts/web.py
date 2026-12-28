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
page.write_bytes(html.encode('utf-8'))
print('web copy written,', n, 'files tagged')
