# Habit Tracker

A personal Android app for **namaz, qaza and daily habits**, built to make procrastination visible and help you stay consistent, one day at a time.

**Developer:** Muhammad Abrar Khan · [LinkedIn](https://www.linkedin.com/in/abrar-khan-35b456b0)

**Download:** https://abrarkhan009.github.io/Habit-Tracker/

## Features
- **Namaz:** prayer times calculated on the phone (works offline) — Hanafi/Karachi method or standard, safety margins, "safe Dhuhr" time, live countdown to qaza.
- **Qaza:** count of prayers to make up, older missed prayers, "+1 prayed".
- **History:** calendar of every day, day reports, last-7-days table.
- **Streak:** private clean-streak counter with motivation and an urge plan.
- **Goals:** daily habits (e.g. German, career step) with timers, delay tracking, career log and job-application counter.
- **Exercise:** short no-equipment workout with sets/reps tracking.
- **"Why did I skip?":** pick one or more reasons; History shows your top triggers. Fajr has its own reasons.
- **Weekly review** every Sunday with one focus for next week.
- **Reminders:** prayer start, qaza warning (only for unprayed prayers), tasks, evening check-in.
- **Home-screen widget**, **qibla compass**, **Google Drive backup**.

## Privacy
All data stays on the phone. It is only uploaded to the user's own Google Drive if they connect it.

## Tech
- Web app in `www/index.html` (HTML/CSS/JS, no framework), wrapped with [Capacitor 8](https://capacitorjs.com/) for Android.
- Native parts in `android/app/src/main/java/...`: home-screen widget, widget bridge, Google Drive sign-in (Google Authorization API, `drive.file` scope).

## Release
1. Bump `APPV`/`APPCODE` in `www/index.html` and `versionCode`/`versionName` in `android/app/build.gradle`.
2. Build (below), then `python3 scripts/publish.py "what changed"` — copies the APK to `docs/` and writes `docs/version.json`.
3. Commit and push. Installed apps see the update within a few hours (or via Settings → Check for updates).

## Build
```bash
npm install
npx cap sync android
cd android && ./gradlew assembleRelease
```
Release signing reads `keystore.properties` in the project root (not in git):
```
storeFile=../keystore/habit-tracker.jks
storePassword=...
keyAlias=habittracker
keyPassword=...
```
Keep the keystore safe: updates only install over the app when signed with the same key.
