#!/usr/bin/env python3
"""Publish a release to GitHub Pages: copy the APK into docs/ and write docs/version.json.
Usage: python3 scripts/publish.py "note one" "note two"   (run after ./gradlew assembleRelease)"""
import json, re, shutil, sys, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
g = (root / 'android/app/build.gradle').read_text()
code = int(re.search(r'versionCode (\d+)', g).group(1))
name = re.search(r'versionName "([^"]+)"', g).group(1)
shutil.copy(root / 'android/app/build/outputs/apk/release/app-release.apk', root / 'docs/HabitTracker.apk')
info = {"versionCode": code, "versionName": name,
        "apk": f"https://abrarkhan009.github.io/Habit-Tracker/HabitTracker.apk?v={code}",
        "notes": sys.argv[1:] or ["Bug fixes and improvements"]}
(root / 'docs/version.json').write_text(json.dumps(info, indent=2) + "\n")
print("published", name, code)
