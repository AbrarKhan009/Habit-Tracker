#!/usr/bin/env python3
"""GitHub release for the published version, and the download count. Needs the `gh` tool, signed in.
Usage: python3 scripts/release.py          (after publish.py, commit and push)
       python3 scripts/release.py --count  (downloads of the APK across all releases)
The download page and README link to releases/latest/download/Azan.apk, so every publish needs a release.
In-app updates keep using the GitHub Pages APK (www/js/update.js accepts only that)."""
import json, pathlib, subprocess, sys
root = pathlib.Path(__file__).resolve().parent.parent
REPO = 'AbrarKhan009/Habit-Tracker'

def run(*a):
    return subprocess.run(a, cwd=root, check=True, capture_output=True, text=True, encoding='utf-8').stdout.strip()

if '--count' in sys.argv:
    total = 0
    for line in run('gh', 'api', f'repos/{REPO}/releases', '--paginate', '--jq',
                    '.[] | [.tag_name, ([.assets[].download_count] | add // 0)] | @tsv').splitlines():
        tag, n = line.split('\t')
        total += int(n)
        print(f'{tag}: {n}')
    print(f'total: {total}')
else:
    info = json.loads((root / 'docs/version.json').read_text(encoding='utf-8'))
    head = run('git', 'rev-parse', 'HEAD')
    if head != run('git', 'ls-remote', 'origin', 'refs/heads/main').split()[0]:
        sys.exit('Push first: main on GitHub is not at this commit.')
    tag = 'v' + info['versionName']
    print(run('gh', 'release', 'create', tag, 'docs/Azan.apk', 'docs/HabitTracker.apk', '-R', REPO, '--target', head, '--latest',
              '--title', f"Azan {info['versionName']}", '--notes', '\n'.join('- ' + n for n in info['notes'])))
