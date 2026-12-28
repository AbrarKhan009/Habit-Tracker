#!/usr/bin/env python3
"""Publish a release to GitHub Pages: copy the APK into docs/ and write docs/version.json.
Usage: python3 scripts/publish.py "note one" "note two"   (run after ./gradlew assembleRelease)"""
import json, re, shutil, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
g = (root / 'android/app/build.gradle').read_text()
code = int(re.search(r'versionCode (\d+)', g).group(1))
name = re.search(r'versionName "([^"]+)"', g).group(1)
# Azan.apk is the name people get; HabitTracker.apk stays for old links. Same bytes, so git stores it once.
for apk in ('Azan.apk', 'HabitTracker.apk'):
    shutil.copy(root / 'android/app/build/outputs/apk/release/app-release.apk', root / 'docs' / apk)
info = {"versionCode": code, "versionName": name,
        "apk": f"https://abrarkhan009.github.io/Habit-Tracker/Azan.apk?v={code}",
        "notes": sys.argv[1:] or ["Bug fixes and improvements"]}
(root / 'docs/version.json').write_text(json.dumps(info, indent=2) + "\n")
print("published", name, code)
# keep the browser version the same as the app
import runpy
runpy.run_path(str(root / 'scripts/web.py'))
