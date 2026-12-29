# Habit Tracker — Project Handoff

Written 16 Dec 2026 at the end of a long Claude Code session (12–16 Dec 2026), so that a new session can continue without the owner explaining anything again. **Read all of it before starting work.**

Items marked **(needs confirmation)** were not verified, or may have changed. Check them before relying on them.

> ⚠️ **This repo is public.** This file is committed, so it becomes public on the next push. Don't add secrets, passwords or personal contact details here.

---

## Start here (current state, 24 Dec 2026)

**This section is the truth. Everything below it is older history and may be out of date.**

### Where things stand
- Published: **1.26.0 (versionCode 64)**. The live `version.json` is in `docs/`. The next release needs code 65 or higher.
- 29 Dec: 1.26.0 (64): location is optional (`S.noloc`, "Skip for now"); clock and date in the top bar replace the version/sync text; count per day in the ⋮ menu and on every dhikr in the list. Not built yet: Google sign-in for the web version (needs a redirect address added in Google Cloud).
- 29 Dec: 1.25.0 (63): Islamic date (civil calendar, -2..+2 adjust in Settings), today's timings table plus Sahri/Ishraq/Zawal rows, Maghrib now starts at sunset. Web version is installable and works offline (files in `web/`, added by `scripts/web.py`).
- Web version: https://abrarkhan009.github.io/Habit-Tracker/app/ (copy of `www/` in `docs/app/`, made by `scripts/web.py`, which `publish.py` runs). Run web.py and push after any web-only change. No Google sign-in there.
- 28 Dec: 1.24.0 (62): Quran screen has two cards (Translation & Tafsir / Printed Quran), Arabic only | With translation switch, centred ayah numbers, A−/A+ resize translations, screen stays on during recitation, pause button in the surah bar. Mosque match is Settings only (mosque boards show jamaat times; do not put it on the welcome screen).
- 28 Dec: anonymous user count (`countMe()` in account.js; totals in Firestore `stats`, readable only in the Firebase console). `firebase/firestore.rules` is published in the console.
- 28 Dec: 1.23.0 (61): GoatCounter counts (www/js/stats.js, habittracker.goatcounter.com), Settings switch (on by default). Test: node scripts/stats-test.js (after cap sync).
- New share link: https://abrarkhan009.github.io/azan/ (repo AbrarKhan009/azan, folder ..\azan-page). Old link stays; NEVER rename the Habit-Tracker repo (installed apps update from it). The APK is served as Azan.apk and HabitTracker.apk. Next app release: point APPURL (adhkar-badges-more.js) to the new link.
- Publish steps now end with: push, then `python scripts/release.py` (the download button uses the latest GitHub release; `--count` shows downloads).
- 1.21.2: bottom menu fix (rotating compass widened the page, now clipped by .dclip; MainActivity also re-measures the navigation bar overlap).
- 1.21.1: 11 more places in the Compass tab (QPL in android.js).
- 1.21.0: user alarms (alarms.js, RingService.java), own exercises, auto location update, automatic method and minute adjustment, Match my mosque timings, custom angles, new qibla dial and Compass tab. Alarm ringing and compass turning were not tested on a phone before release.
- 1.20.0: right/wrong prayer drawings (NZ_RW in namaz.js), dua references and new duas, tasbih names and next/previous, only prayer-time and qaza-warning notifications on by default.
- 1.17.3 (50), published in 1.19.1: fixes What's New "Show me" for Tasbih and mushaf items.
1.18.0 (51) test APK: framed mushaf page (border, line separators, para header, manzil, ruku margin numbers). All Quran numbers in English digits (qAn in quran.js), test APK 1.18.1 (52). 1.18.2 (53): bigger ayah circles so three digits fit. Next: 13 and 16 line Taj Company mushafs (files received). 1.19.0 (54): 13/15/16 line mushaf choice (www/quran/mp13.json, mp16.json). 1.19.1 (55): "mushaf" is now called "Printed Quran" in the app. Published as part of 1.19.1. Published as part of 1.19.1.
- **25 Dec 2026, 1.17.2 (49) published:** drag a Tasbih card to the Remove bar (`S.ord.hid`); also Add dua in Tasbih, smoother drag, full screen bar no longer covers lines, surah page under the page number. mushaf named buttons, full screen, surah page and ruku (`www/quran/ruku.json` from Tanzil.net, CC BY 3.0), drag to reorder Tasbih Adhkar and Duas (`S.ord`). Ruku numbers not yet checked here against a printed Quran.
- 1.16.1: volume and power buttons stop the athan (`AthanService.watchButtons`). Button behaviour on a phone has not been confirmed here.
- Branch `main`; work is committed there and GitHub Pages serves `docs/`.
- App name "Azan: Prayer Times & Dua" (icon label "Azan"). Package id, repo name and APK file name are still the old ones on purpose, so updates keep working.

### Code map
| Path | What |
|---|---|
| `www/index.html` | Shell: header, tabs, scripts in load order |
| `www/js/*.js` | Classic scripts sharing **one global scope**; order matters |
| `www/js/state.js` | `APPV` / `APPCODE` (line 2) and saved data |
| `www/js/app.js` | `render()`, `go(view)` |
| `www/js/i18n.js` + `www/lang/strings.js` | English, Urdu (right to left), Roman Urdu. One `English\|Urdu\|Roman` line per screen text; `{}` stands for a number or name. **Add a line for every new text** |
| `www/js/namaz.js` | How to Pray (men and women, Hanafi) |
| `www/js/quran.js`, `quranbg.js`, `tafsir.js` | Reader, recitation, tafsir |
| `www/js/sintracker.js` | Private streak screen |
| `www/js/whatsnew.js` | What's New and welcome guide: NEW features only, never bug fixes |
| `www/css/app.css`, `fit.css` | Styles; small screens and large fonts |
| `android/app/src/main/java/...` | Widget, athan, recitation service, Google sign-in |

### Commands
```bash
node scripts/check.js                       # must say OK
npm test                                    # 29 security checks must pass
python -m http.server 8790 -d www           # preview at http://localhost:8790/
# build a signed APK
npx cap sync android
cd android && JAVA_HOME="/c/Program Files/Microsoft/jdk-21.0.13.103-hotspot" ./gradlew assembleRelease --no-daemon -q
```
Publish, only when the owner says "publish": bump the version in `www/js/state.js` and `android/app/build.gradle`, add a What's New entry if there is a new feature, build, check the signature (SHA-1 `edb4b154dce1a6517b9d1ee46ecfbf4a2c60f3c9`), run `python scripts/publish.py "note"`, check the staged files hold no secret, commit, `git push origin main`, then confirm the live `version.json`.

The signing key and `keystore.properties` exist only on the owner's PC and are git-ignored. Never read them out, print them or commit them.

### Still open
- A scholar (alim) should check the religious text: namaz guides and their Urdu / Roman Urdu translation, tafsir, verse translations, topics, private-streak tips, typed duas.
- Still in English inside the app: dua meanings, parts of the private streak screen, city, reciter and method names.
- Check athan audio rights and the font licences before any Google Play release.
- Owner's own tasks: rename the Google sign-in consent screen, turn on 2-step verification, back up the keystore off this PC.
- Later idea: a walkthrough video (no music; only a vocals-only nasheed the owner has permission to use).
- Deferred audit and cleanup work: see section 5 below.

---

## -00000. Latest, 17 Dec 2026: restructure (overrides older sections about file layout)

- On branch `restructure`, **not committed, not published**. `www/index.html` is now a shell; code is in `www/js/*.js`, styles in `www/css/`. `APPV`/`APPCODE` are in `www/js/state.js`.
- Run `node scripts/check.js` before every build. ESLint and `tsc` are not installed yet (needs the owner's OK to download).
- Checked in the browser only; no APK built since the split.
- 21 Dec: the city and country list was removed on the owner's request. Location is set only with "Use my location" (GPS); `www/geo/cities.json` is still used to name the GPS point.
- 21 Dec: second fix batch done and browser-tested, no APK, not committed: accounts (other-account data asks first, delete account and online data, 8-character passwords, verification mail, update links pinned to the GitHub Pages address, Google nonce check), Android (backup off, narrower file sharing, state checked first on sign-in links, Gradle checksum, content security policy, backup copy warning), screens (messages above pop-ups, Back closes every pop-up, readable colours, 44px touch targets, duas retry, confirmations, spoken labels, Escape closes sheets), bugs (reminders 14 days ahead, goal timer credits the start day, saved duas sync, an idle phone no longer undoes a reset). Java changes only compile-checked (`gradlew compileReleaseJavaWithJavac`).
- 21 Dec: tasbih: each dhikr has its own target (`S.tb.tg`; defaults in `defT`), a ✎ own-number button, and full screen with Close at the top and Back at the bottom. Browser-tested only.
- 21 Dec: security prompt file applied: `npm test` (23 checks), `firebase/firestore.rules` (to be published by the owner), `docs/privacy.html`, font licences, GitHub Actions test workflow, cleartext off, sign-in expiry. Report: `..\Security-Audit-Report.md` (kept out of the repo).
- 23 Dec (published as 1.12.1 / 25): tasbih has one combined SubhanAllahi dua plus the long Istighfar and Ayatul Kursi (whole verse only in full screen); light/dark button in the header; fixed broken switches, grey Arabic, pop-ups under the phone buttons, cut Sets/Reps labels. The next version must be 1.12.2 / 26 or higher. GitHub: Dependabot updates on, `main` protected from force push and deletion.
- Next release must be 1.12.0 / 24 or higher. Run `node scripts/check.js` first.
- Audit done; report is outside the repo (`..\AUDIT_REPORT.md`). First fix batch done and browser-tested, no APK. No cheating checks (no leaderboard in this app).

---

## -0000. Published: v1.11.0 (versionCode 23), 17 Dec 2026 (overrides older sections)

- The owner tested on a phone ("everything is working") and said "publish". Includes all 1.10.0 and 1.11.0 work, merged into `main` and pushed.
- Still pending: check athan audio rights before publishing to Google Play.

---

## -000. Latest, 17 Dec 2026 (overrides older sections)

- **Background recitation added.** Test APK `..\HabitTracker-v1.11.0-TEST.apk` (1.11.0 / 23, release key verified). Android: `QuranService.java`, `QuranPlugin.java`; app side: `www/quranbg.js`. Browsers keep the old in-page player.
- App-side glue checked with a stub plugin; the native player is **not yet tried on a phone**.
- **Not committed.** Branch `v1.10.0` holds only the 1.10.0 commit; nothing pushed.

---

## -00. Latest, 16 Dec 2026 (overrides older sections)

- **Test APK built:** `..\HabitTracker-v1.10.0-TEST.apk` (1.10.0 / 22, 7.47 MB, release key verified). Native athan code compiles; **not yet tried on a phone**.
- Menstrual Mode tile is always in More. Layout fits 320 px width and 130% font (`www/v110.css`); `MainActivity` caps WebView text zoom at 130%.
- README updated. Work is committed **locally on branch `v1.10.0`**, not pushed. On "publish": merge into `main`, run `scripts/publish.py`, push.
- Waiting for the owner's phone test.

---

## -0. Second round, 16 Dec 2026 (newer than the section below)

Uncommitted, tested in the browser only, **no APK built**, version still 1.9.0/21 (bump to 1.10.0/22 at build time).

- **Nothing is auto-marked any more** (`autoMark` removed). `www/track.js`: unmarked-days banner, one 10:00 reminder the next day, repair of old `unmk` marks (card on Home, backup in localStorage `qaza-tracker-v1-backup-unmk`, user confirms; `S.noAuto` stops sync restoring them).
- Calendar and day report show namaz only. "Why you skip" ignores auto marks.
- Last 7 days: Namaz, Quran, Tasbih, plus chosen columns (`S.cols`, max depends on width). Tasbih per day is now stored in `S.tbd`.
- Home: "Zikr & duas" (items with a counter `t>0`) separate from "Today's goals".
- City picker: one search field with country filter, biggest first, region names, duplicates removed (`cities.json` has `r` region list). Cause of the "Kabal" pick: typing in the old native dropdown.
- Athan: only the owner's `audio_adhan.m4a` -> `www/audio/athan.mp3` (the 4 earlier ones are deleted).

**Pending:** **Check athan audio rights before publishing to Google Play** (the file is the same size as the one in facemosque-pi-enduser, which has no licence). Build APK only when asked; native athan code is still uncompiled. `../athans/` (about 550 MB) is not used.

---

## -1. First round, 16 Dec 2026

v1.9.0 **is published** (commit `2aeb2f1`). Sections below that call it uncommitted or unpublished are out of date.

**Uncommitted work after v1.9.0** (tested in the browser only; no APK built, version still 1.9.0/21, next release must be 22 or higher):
- Prayers can't be marked before their time starts; Witr unlocks with Isha; "Mark all prayed" only after Isha. After midnight a "Last night's Isha & Witr" card opens yesterday. Today's early marks are cleared once on upgrade (`fx-early`).
- No default city. New installs must choose one; without a location a picker covers the app.
- Worldwide picker (`www/places.js`, `www/geo/cities.json`, GeoNames CC BY 4.0, about 1 MB, ~0.4 MB compressed), city time zones, latitude clamped to 65 degrees, compass declination from Android.
- Alerts per prayer: Athan / Beep / Silent / Off, with previews (`www/athan.js`, `www/audio/`, 3.6 MB). 4 athans, licences in `CREDITS.md` and Settings > About.
- Native full athan: `AthanPlugin`, `AthanAlarms`, `AthanService` + manifest permissions. **Never compiled or run yet.**
- The main script in `index.html` is no longer wrapped in `{ }`, so the new files can see its names. New styles are in `www/v110.css`.

**Still pending:** build a test APK only when the owner asks (check the Java compiles), phone tests (athan when the app is closed, after reboot, on silent; beep and vibrate channels; GPS; compass), listening to the 4 athans (not heard by Claude), a Fajr athan with the extra line (none found), README update. The facemosque-pi-enduser athan was **not** copied: that repo has no licence.

**Owner's new rule:** never build first; show changes on localhost in the preview pane (config `www-preview`, port 8790).

---

## 0. Current state at a glance

| Item | State |
|---|---|
| Last **published** release | **v1.9.0** (versionCode 21), published 16 Dec 2026 (GitHub Pages `docs/`, `docs/version.json`). Before that: v1.7.0 (18) |
| Last **committed** code | `2ac1ed5` "v1.7.0: next-prayer ring, compact Day tab, notification fix, month calendars, auto-mark after 24h" |
| Working tree | All work up to v1.9.0 was committed and pushed with the v1.9.0 release on 16 Dec. The list below is historical |
| Version in code now | `APPV='1.9.0'`, `APPCODE=21` in `www/index.html`. `versionCode 21` / `versionName "1.9.0"` in `android/app/build.gradle` |
| Latest test APK | `..\HabitTracker-v1.9.0-TEST.apk`, 4,860,211 bytes, built 16 Dec 2026 03:06. It is one folder above the repo, in `C:\Users\abrar\Desktop\claude work\Quran Arabic APP\`. Signature verified |
| Waiting for | The owner's phone test of that APK, then the word **"publish"** |

**Uncommitted changes at handoff (`git status`):**
- **Modified:**
  - `www/index.html`: all v1.7.1 → v1.9.0 features
  - `package.json` and `package-lock.json`: added `@capacitor/share` and `@capacitor/filesystem`
  - `android/app/build.gradle`: version 1.9.0 / 21
  - `android/app/capacitor.build.gradle` and `android/capacitor.settings.gradle`: written by `cap sync` for the new plugins
  - `android/app/src/main/AndroidManifest.xml`: location permissions added
- **Untracked (new):**
  - `www/quran/`
  - `www/duas/`
  - `www/fonts/amiri-quran-arabic-400-normal.woff2`
  - `www/fonts/indopak-nastaleeq.woff2`
  - `www/fonts/noto-nastaliq-urdu-arabic-400-normal.woff2`

All of these belong in the next release commit, which happens on "publish". Some gradle files also show line-ending-only noise (LF→CRLF). Don't commit a file whose only change is line endings. `capacitor.build.gradle` and `capacitor.settings.gradle` have real plugin changes, so they do get committed.

---

## 1. Project overview

### What the app is
- **"Habit Tracker"** is a personal Android app by Muhammad Abrar Khan (GitHub `AbrarKhan009`, based in Chemnitz, Germany, Hanafi).
- It started as his own tool for tracking namaz and qaza and for building habits. It is growing into a general Muslim daily-practice app: prayers, qaza, Quran, duas and dhikr, tasbih, goals, a private clean streak for quitting a habit, exercise, and a period calendar for sisters.
- **Who it's for:** right now only the owner tests it ("nobody is using it, only I am testing"). The plan is to share it with others through a download link, with no Play Store. So design for strangers anywhere in the world, not only for Chemnitz.
- **Why it exists (from the README):** most habit apps only count streaks. This one shows *why* a day went wrong, how long a task has been delayed, and until when a prayer can still be prayed before it becomes qaza.

### Tech stack
| Layer | Technology |
|---|---|
| App | One-page app in plain HTML, CSS and JS, no framework. **Almost everything is in `www/index.html`** (~234 KB, ~1,490 very long lines) |
| Shell | **Capacitor 8** (`@capacitor/android` ^8.6.3, `core`, `cli`) |
| Capacitor plugins | `app`, `local-notifications`, `preferences`, `share` (new), `filesystem` (new) |
| Native Java | In `android/app/src/main/java/com/abrarkhan/habittracker/`: `MainActivity.java`, `PrayerWidget.java` (home-screen widget), `WidgetBridgePlugin.java` (app → widget data), `GoogleLoginPlugin.java` (Google sign-in through a Custom Tab and deep link) |
| Fonts | Figtree (UI), Amiri and Amiri Quran, IndoPak Nastaleeq (Quran, duas), Noto Nastaliq Urdu (Urdu translation). All in `www/fonts/` |
| Accounts / sync | Firebase Auth and Firestore **over REST** (no SDK). Endpoints: `identitytoolkit.googleapis.com`, `securetoken.googleapis.com`, `firestore.googleapis.com`. Project `habit-tracker-77f78` |
| Hosting | **GitHub Pages** from `docs/`: download page, `HabitTracker.apk`, `version.json`, and the Google sign-in relay page `docs/auth/index.html` |
| Android | appId `com.abrarkhan.habittracker`, minSdk 24, targetSdk 36 |
| Build machine | Windows 11. JDK 21 at `C:\Program Files\Microsoft\jdk-21.0.13.103-hotspot` (the default `java` is 17, which is too old). Android SDK 36 and build-tools 36 are in `%LOCALAPPDATA%\Android\Sdk`. Node and npm are installed. There is no `gh` CLI |

### Folder layout
```
Habit-Tracker/                      ← git repo root (this file lives here)
├── www/
│   ├── index.html                  ← the whole app (UI, logic, CSS)
│   ├── capacitor-core.js
│   ├── fonts/                      ← woff2 fonts (see above)
│   ├── quran/                      ← NEW (uncommitted): ar.json (IndoPak word-by-word text), ur.json (Jalandhari Urdu),
│   │                                  en.json (Saheeh International), meta.json (surah names, ayah counts…), mp.json (15-line mushaf page layout)
│   └── duas/                       ← NEW (uncommitted): duas.json (97 duas), LICENSE-dua-dhikr.txt (MIT, fitrahive/dua-dhikr)
├── android/                        ← Capacitor Android project
│   ├── app/build.gradle            ← versionCode / versionName, release signing from keystore.properties
│   ├── variables.gradle            ← minSdk 24, targetSdk 36
│   ├── local.properties            ← SDK path (git-ignored, created on this PC)
│   └── app/src/main/AndroidManifest.xml
├── docs/                           ← GitHub Pages: index.html, HabitTracker.apk, version.json, auth/index.html, img/
├── scripts/publish.py              ← copies the release APK into docs/ and writes docs/version.json
├── keystore/habit-tracker.jks      ← SIGNING KEY, git-ignored, NEVER commit
├── keystore.properties             ← key passwords, git-ignored, NEVER commit
├── capacitor.config.json
├── package.json
├── README.md                       ← public description (owner's style; see §7 for wording rules)
├── CLAUDE.md                       ← rules for every Claude session
└── PROJECT_HANDOFF.md              ← this file
```

Outside the repo, in `C:\Users\abrar\Desktop\claude work\Quran Arabic APP\`:
- `HabitTracker-v1.9.0-TEST.apk`: the latest test build
- `HabitTracker-v1.8.0-TEST.apk`: older
- `HabitTracker-handoff.md`: the older handoff from 12 Dec
- `design-ideas-from-screenshots.md`: notes from the owner's reference screenshots of another Islamic app. Take ideas only, never its name or art
- the QUL downloads (`font.woff2`, `indopak-nastaleeq.json`, `qudratullah-indopak-15-lines.db`) the owner fetched. They are already converted into `www/quran/` and `www/fonts/`

### How the app connects to GitHub and gets data from it
1. **Self-update:**
   - On start (at most every 6 h) and from Settings → "Check for updates", `checkUpd()` fetches `UPD_URL = https://abrarkhan009.github.io/Habit-Tracker/version.json`.
   - If `versionCode > APPCODE` and the `apk` URL is https, it shows the "Update available" sheet (`showUpd`) with release notes. The sheet links to `https://abrarkhan009.github.io/Habit-Tracker/HabitTracker.apk?v=<code>`.
   - Android installs the APK over the old one **only if it is signed with the same key**, so data is kept.
2. **Google sign-in relay:**
   - `GoogleLoginPlugin` opens a Chrome Custom Tab to Google.
   - Google redirects to the GitHub Pages page `docs/auth/index.html`.
   - That page hands the token back to the app through the deep link `habittracker://auth`.
   - The app then exchanges it with Firebase Auth (`acGoogle`).
3. **Dua-share link:**
   - `APPURL = 'https://abrarkhan009.github.io/Habit-Tracker/'` (the Pages download page) is printed on shared dua and badge images and in the share text. Changed on 16 Dec from the GitHub Releases link, because the repo has no Releases.
   - ⚠️ No GitHub Release exists yet. The link currently lands on an empty Releases page. See §6.
4. Nothing else is pulled from GitHub. Quran text, translations, duas and fonts are **bundled offline** in `www/`.
5. **Other internet services:**
   - Firebase (account and sync)
   - `everyayah.com` (Quran recitation audio, streamed verse by verse)
   - GPS (on the device only)

### Data model (key facts for editing code)
- **State object `S`:**
  - Saved in localStorage key **`qaza-tracker-v1`** (constant `LS`) and mirrored to Capacitor Preferences.
  - `blank()` builds the defaults, `clean(o)` validates and migrates any loaded or synced object, `mergeState(a,b)` merges local with cloud data day by day.
  - **Every new field must be added to all three.**
- **Other localStorage keys:**
  - `qaza-tracker-v1-auth`: the session `AU` = uid, idToken, refresh token, expiry, email, name
  - `onb2`: onboarding done
  - `tk-on`: ticker on/off
  - `dua-bm`: saved duas (device only, not synced)
- **`S.days[k]`** (k = `YYYY-MM-DD`) is a 6-char string. Chars 0–4 are the fard prayers Fajr…Isha and char 5 is Witr. Values: `p` prayed, `m` missed, `-` unmarked.
- **Rendering:**
  - `render()` dispatches on the global `view`. `go(v)` switches view.
  - Views: `today` (Home), `qaza`, `history` (Profile + Rewards), `more`, `settings`, `quran`, `duas`, `dotd`, `tasbih`, `adhkar`, `period`, `qibla`, `goals`, `ex`, `sin` (the private streak screen; internal name only).
- **Clicks:**
  - One delegated document click handler. `qClick || tbClick || duClick` run first.
  - Add new click handlers inside `duClick(d)` (`d` = `dataset`).
- **Load-order trap:** `const CAP`, `LN` and others are defined at about line 1028. Code that runs earlier at load (for example inside `clean()`) must not reference later `const`s, or you get a TDZ error and `S` ends up undefined. This bit us once with `CM`.
- **Prayer times:**
  - `ptimes(k)` is cached in `const ptCache`. To reset it, delete its keys; don't reassign it.
  - `MQ()` = Chemnitz mosque mode (silently on when the city is Chemnitz).
  - `FA()`/`IA()` = Fajr/Isha angles from `CM[S.cm]`. A negative Isha value means minutes after sunset (Umm al-Qura = −90).
  - `S.asrH` = Hanafi Asr.
- **Testing:** `S` is not reachable from the browser tool's `eval` scope. Test through the DOM and `localStorage`.

---

## 2. Features completed so far

### 2a. Before this session (v1.4.7 → v1.7.0, from git log and README)
| Version | Commit | What |
|---|---|---|
| v1.4.7 | `6c6e5a4` | First public version: namaz, qaza, habits and procrastination tracker |
| v1.5.0 | `6ecee58` | Self-update from GitHub Pages (`version.json`) |
| v1.6.0 (test) | `da6459a` | Sign in with Google, email or username; data saved online (Firebase REST) |
| v1.6.0 (test) | `7bd4f4d` | About section (version, prayer times, contact, LinkedIn, GitHub) |
| v1.6.1 (test) | `698b627` | Google Drive backup removed (replaced by online saving); APK 4.1 → 3.5 MB |
| v1.6.2 | `16427e0` | Release: accounts, prayer times matching the Takaful mosque in Chemnitz |
| v1.6.3 | `4ec824f` | Slip reasons (multi-select and a private note); triggers card on the streak screen |
| — | `7b6e879`, `f0a4427` | README with screenshots, features and a "Why" section |
| **v1.7.0** | `2ac1ed5` | Next-prayer countdown ring; compact Day tab; notification fix (date-stable IDs `nslot(k)`, `notifDone` cancels reminders for prayed prayers); month calendars (`mcal`); auto-mark after 24 h (`autoMark`: unmarked days ≤ today−2 become missed/skipped with reason `unmk`) |

**Core features from that period, all still in the app:**
- offline prayer-time calculation (`ptimes`, `sunPos`)
- "becomes qaza in …" windows (`windows`)
- qaza tracker (`vQaza`)
- full history calendar and day reports (`dayReport`)
- the **private clean streak for quitting a habit** (`vSin`, `slipCard`)
- "Why did I skip?" reasons (`WHY`, `whyAsk`, `renderWhy`)
- weekly review (`vReview`)
- reminders (`scheduleAll`, `schedOnce`)
- the home-screen prayer widget
- the qibla compass (`vQibla`)
- the account card (`accCard`)
- the ticker (`updTicker`)
- exercise (`vEx`)

### 2b. This session (all uncommitted, all inside the v1.9.0 test APK)

**v1.7.1 (versionCode 19, test only; folded into later builds)**
- Slip notes (`sn`) are no longer lost in `mergeState`.
- The Career goal un-marks when its chips or job count go back to 0. Career was later removed entirely.
- **Fajr/Isha summer fix for Chemnitz:** a high-latitude backup rule. Fajr = sunrise − 22% of the night, Isha = sunset + 20% of the night. Checked against the mosque's full 2026 timetable (`data/mosque-4.json` from the facemosque-pi-enduser repo): the largest gap dropped from 45 min to about 6 min. Only applies in mosque mode.

**v1.8.0 (versionCode 20, test)**
- **Quran reader:** `vQuran`, `qIndex`, `qReader`, `qOpen`, `qClick` and the `/* v1.8: Quran reader */` block around line 1233.
  - 114-surah list with search (by name, number, or `2:255`), Continue reading, Bookmarks.
  - Urdu (Fateh Muhammad Jalandhari) and English (Saheeh International) translations, each can be hidden. A−/A+ text size.
  - Recitation streamed from everyayah.com (`qUrl`), 8 reciters (default Mishary Alafasy). Per-verse ▶ or Play surah with highlighting.
  - **Quran goal:** N pages a day. A page counts after ~6 s on screen (`qObserve`, `qAddPages`) and auto-marks the goal done.
- **Tasbih:** `vTasbih`, `tbClick` and `DH` (adhkar list). Count, rounds, totals, adhkar list, 99 Names (`NM`), full-screen mode.

**v1.9.0 (versionCode 21, test; rebuilt several times, latest on 16 Dec 03:06)**

*Quran*
- IndoPak script everywhere, using the QUL IndoPak Nastaleeq word-by-word text and font.
- **15-line IndoPak mushaf (Qudratullah layout, 610 pages):** `qMushaf`, `qPage`, `qFit`, `qWords`. Swipe to turn pages, a page-number box, ☰ back to verse view. Page numbers follow this 610-page mushaf, and mushaf pages count toward the page goal.
- Mushaf page is cream paper with black text by default; a ☾/☀ button switches to a dark page (choice remembered).
- "Arabic only" mode. Audio speed ⏩ 0.75/1/1.25/1.5/2×.
- ☷ full surah picker (`qSurPick`, `qPickRows`) in the reader and the mushaf. Forgiving name search: "yasin", "rehman", "kahaf", "fateha".

*Tasbih*
- The card no longer changes colour on tap.
- 📳 vibration switch.
- ⏭ Auto-next (33 SubhanAllah → 33 Alhamdulillah → 34 Allahu Akbar → …).
- Targets are **33 / 34 / 3 / 100** plus ↺ and ⛶ (99 and ∞ were removed; old values fall back to 33).

*Private streak*
- Several slips can be logged on today: a "Slips today − 1 +" counter up to 20.
- The calendar shows ×2/×3, and monthly counts include every slip.

*Navigation*
- Bottom bar: **Home · Quran · Duas · Tasbih · More**.
- **More = Features grid** (`vMore`, `FTILES`/`PTILE`): Clean Streak, Daily Goals, Exercise, Qibla, Tasbih, Quran, Profile, Settings, Dua of the Day, Period Calendar (when enabled), plus the ticker switch.
- Feature screens keep the More tab highlighted (the `MG` list).

*Ticker*
- Off by default. "Scrolling info bar" switch in More (localStorage `tk-on`).

*Qaza*
- Qaza leaves the bottom bar. A "Qaza Namaz" card under "Mark all prayed" on Home opens it.
- The section is named **"Qaza Namaz History"** (owner's choice) and has ‹ Back. It holds the qaza list plus the Namaz history calendar, which moved there from Profile.

*Duas tab* (`vDuas`, `duList`, `duDetail`, `duLoad`)
- 97 duas from **fitrahive/dua-dhikr (MIT)**: Arabic, transliteration, English, notes, benefit, reference.
- Daily categories (Sleeping, Toilet, Food, Mosque, Ablution, Home, Travel, Garment, Weather, Hardship, Sneezing) and Azkar (Morning, Evening, After salah, Selected).
- Search, ☆ Save (device only), Copy, Next →.
- "Supplication" renamed to **"Dua"** throughout `duas.json`.
- Arabic is shown in the IndoPak font at 30/34 px. Only the letter shapes change; the text spelling is not IndoPak.

*Dua of the Day* (`duDay`, `vDotd`, `dodSheet`)
- Changes at local midnight and rotates through categories.
- Home card with ⋮ menu and a done circle. "Read with translation" opens a sheet with a Done button.
- Its own section in More, with the previous 6 days.

*Share dua as image* (`duSharePick`, `duImg`, `bgPat`, `duShare`, `shareCv`)
- "Share this Dua" picker with **8 backgrounds** (`DUBG`): 2 plain colours and 6 drawn patterns (`arch`, `stars` with an even-odd crescent, `geo`).
- The footer says "Habit Tracker · free app" with the link on a second line.
- Share text: "Salam! I am sharing this Dua from the Habit Tracker app: {title}. Download the free app and get access to all its duas: {APPURL}".
- Uses the `@capacitor/share` and `@capacitor/filesystem` plugins (registered in `duPl()`).

*Long Home screen* (`vHome`)
- Qaza card, Quran goal card, Dua of the day, Next-badge card, today's goals as tick cards with ⋮ (Edit / Remove / Cancel), Upcoming (Surah Kahf on Jummah).
- **Suggested goals** (`SUGG`): the first row "📿 Add new dhikr" opens Daily Adhkar, then Surah Mulk, Morning dhikr, Evening dhikr.
- Rows are tappable anywhere, with a green filled ⊕ circle. Tahajjud, Nafl, Sadqah and the Monday/Thursday fasts were removed on request.
- "View previous days", "Goal settings", and a sideways strip of feature tiles.

*Own goals*
- German and Career were removed (one-time migration deletes their history).
- Users create, edit and delete goals: name, minutes per day, time limit (none/7/21/30/40/90 days), reminder.
- Everything that shows goals updates from one list (`GOALS`).
- Quran is the one built-in goal and can be deleted.
- Limit is 40 goals. When a goal's time limit ends it shows "Time limit ended" and is not removed automatically.

*Dhikr goals with a counter* (`dkSheet`)
- 4 defaults: Strengthen your Imaan; Reward of entire Quran (Surah Ikhlas); For repentance; Protection from the Fire.
- Tapping opens a sheet with a big Tap circle (0/3), a gold ✓ with vibration at the target, and the goal marked done.
- **Tapping ✓ again closes the sheet.** The count is editable per goal.
- 📿 "Add as daily dhikr" on any dua.

*Daily Adhkar page* (`vAdhkar`, `adkList`)
- 63 dhikr (the 4 built-in plus all Morning/Evening/After-salah/Selected azkar).
- On/off switch per item (`data-adk`) and a count per day (1/3/7/10/33/100, `data-dkc`).
- Turned-on items appear on Home.

*Surah goals open the Quran*
- `SURN` and `surahOf(name)`: a goal naming Mulk, Kahf, Yasin, Rahman, Waqiah, Sajdah, Dukhan, Muzzammil, Naba, Ikhlas, Falaq, Nas, Fatiha, Baqarah or Maryam opens that surah (`data-hsur`).

*"Other" reason*
- Choosing "Other" in "Why missed" shows a text box (`#whyother`). The text is saved in `S.wo[k][key]` and shown as "Other: …" (`whyLabel`).
- Works for prayers, goals and exercise.

*First-start onboarding* (`onbOpen`, `onbDraw`, `onbDone`; key `onb2`)
1. Welcome
2. Location (GPS once, `useGeo`, snaps to a listed city within 25 km; or pick a city) plus the **Juristic and Calculation Method** pickers
3. Which notifications (asks Android permission here, not at startup)
4. How to be notified per prayer: 🔔 Sound / 📳 Silent / 🔕 Off
5. For sisters: show Menstrual Mode
6. Sign in, or "Will do it later"

The key changed from `onb1` to `onb2` so the owner sees onboarding once more.

*Menstrual Mode and Period Calendar* (`mnCard`, `mnSheet`, `mnOn`, `mnOff`, `vPeriod`, `perPred`, `inPer`)
- Only shown when enabled.
- While on: prayers are excused, not qaza, and alerts pause.
- Period calendar: tap to mark start/end, usual length 3–10 days, cycle length, expected end, next period, ovulation and fertile-window estimate (uses your own average after 2 periods).
- Hanafi rules: under 3 or over 10 days counts as istihada; salah is not made up, Ramadan fasts are. The "estimates only, ask a scholar" note is shown.

*Prayer methods* (`CM`, `methSel`, `cmSub`)
- Juristic: Hanafi or Shafi/Maliki/Hanbali (`S.asrH`).
- Calculation (`S.cm`, 13 methods): karachi, mwl, isna, uqu, egas, uoif, muis, kemenag, jakim, tunisia, algeria, russia, diyanet.
- Shown in Settings and onboarding.
- **In Chemnitz the mosque timetable silently overrides the method. Never mention the mosque in the UI.**

*Theme* (`thApply`, `S.theme`)
- **Light beige theme is the default:** `--bg #f1ede6`, white cards, dark ink.
- Settings → Theme: ☀️ Light / 🌙 Dark / 📱 Phone. The prayer header stays dark green.

*Rewards / badges / Profile* (`vProfile` → `vRewards`; `PB`, `SBD`, `prTotal`, `prStreak`, `bdgEarned`, `bdgNext`, `bdgHome`, `bdgCheck`, `bdgShow`, `bdgImg`)
- 15 prayer badges at 5, 10, 15, 20, 40, 50, 100, 200, 300, 500, 700, 1k, 2k, 5k and 10k prayers (Initiator … Lifelong Worshipper).
- Streak badges for 7, 30 and 100 days with all 5 prayers. Period days don't break the streak.
- Profile shows a today bar, a streak card, the last 6 days with rings, and a badge grid.
- Home has a "Next badge" card.
- Unlock popup (`#bdgm`) with coin, title, message and Share image.
- Earned badges are stored in `S.bdg`. The first run records them silently, with no popup flood.

*Dua recitation audio*
- Built, then **removed at the owner's request**. The hisnmuslim ids (`h` field on 76 of 97 duas) are kept in `duas.json` for later.

*Mosque wording*
- The "Match Takaful Mosque" switch and all mentions of it were removed from the app UI.
- The About line shows `Hanafi/Shafi · <method>`.

### 2c. APK builds in this session
| File | Version / code | Built | Content |
|---|---|---|---|
| `HabitTracker-v1.7.1-TEST.apk` | 1.7.1 / 19 | 12 Dec | slip-note merge fix, Career un-mark. Later replaced/deleted |
| `HabitTracker-v1.8.0-TEST.apk` | 1.8.0 / 20 | 12 Dec | + Fajr/Isha summer fix, Quran reader, Tasbih. Owner: "Everything is working fine" (15 Dec) |
| `HabitTracker-v1.9.0-TEST.apk` (build 1) | 1.9.0 / 21 | 15 Dec | IndoPak, 15-line mushaf, speed, Arabic-only, tasbih auto-next and vibration |
| v1.9.0 (build 2) | 1.9.0 / 21 | 15 Dec | + ☷ surah picker, forgiving search |
| v1.9.0 (build 3) | 1.9.0 / 21 | 15 Dec 22:54 | + mushaf cream/dark, multi-slip, new bottom bar, More grid, Duas, long Home, Qaza Namaz History, own goals |
| v1.9.0 (build 4) | 1.9.0 / 21 | 15 Dec 23:44 | + Dua of the day changes, dhikr goals, onboarding, Menstrual Mode, period calendar |
| **v1.9.0 (build 5, current)** | 1.9.0 / 21 | 16 Dec 03:06 | + "Other" text box, ✓ closes sheet, Surah goals open Quran, Daily Adhkar, prayer methods, light theme and switch, mosque wording hidden, tasbih 33/34/3/100, suggested-goal rows, rewards/badges/profile, dua share with 8 backgrounds |

Every build was signed with the release key. Signature SHA-1: `edb4b154dce1a6517b9d1ee46ecfbf4a2c60f3c9`.

**The owner has not yet reported on build 5.**

---

## 3. Security work

### Asked for and done
| Item | How |
|---|---|
| Keep the signing key out of the public repo | `.gitignore` blocks `keystore/`, `*.jks`, `*.keystore`, `keystore.properties`, `*.apk`, `*.aab`. Checked on 12 Dec: never committed |
| Same-key signing | The owner supplied the original `habit-tracker.jks` and `keystore.properties` (checked: SHA-1 matches the released app, valid until 2126). Every build is checked with `apksigner verify --print-certs` |
| Initial review (12 Dec) | Firestore refuses unauthenticated access (HTTP 403); untrusted text is escaped with `esc()` before display; the update URL must be https (`/^https:\/\//`) |

### Present in the code from earlier work (needs confirmation of details)
- Firestore rules: "each user can only read and write `users/{uid}`", per the README. **The rules file is not in this repo; it's in the Firebase console** (needs confirmation of the exact rules).
- Usernames map to a hidden `name@users.habittracker.app` email.
- The session token (`idToken` plus refresh token) is stored in localStorage `qaza-tracker-v1-auth`.

### Pending (deferred by the owner on 15 Dec: "we will do all of these later remind me")
- The full security audit, the attacker view and the dependency CVE scan (see §5).
- **Firebase / Google Cloud console steps** that only the owner can do: restrict the API key (Android app plus the GitHub Pages referrer), review Firestore rules, check the Auth settings. The owner said "we will do it later remind later".
- Points found on 12 Dec, not fixed yet:
  - `android:allowBackup="true"` means Android backup also copies the login token (low risk).
  - The Firebase web API key is in public source. That is normal for Firebase, but it needs key restrictions.
  - `npm audit` showed 2 warnings in build tools (`tar`). They are not part of the shipped app.
- The new permissions in this session (`ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION` for "Use my location") belong in the planned Android permissions review. Current list: INTERNET, POST_NOTIFICATIONS, USE_EXACT_ALARM, VIBRATE, coarse and fine location.

---

## 4. Paused and postponed tasks (most important)

| # | What the owner asked | Why paused | How far we got | What's left |
|---|---|---|---|---|
| 1 | **Publish** v1.8.0 + v1.9.0 | Rule: publish only when the owner says "publish" | Test APK build 5 delivered; waiting for the phone test | On "publish", follow §8 "Publish". Bump to a new version (v1.9.0 is the test number; e.g. publish as 1.9.0/21 or bump; ask). Update README (see #15). Commit all uncommitted files. Run `publish.py` with notes. Push |
| 2 | Security / CVE / data-leak / cheating audit by three independent auditors, one report | Owner: features first, nobody else uses the app yet | Not started | §5 part 1 |
| 3 | Attacker view: DB rules, sign-in, updates, stored tokens, everything trusted from the internet | Same | Not started | Part of §5.1 |
| 4 | UI/UX review of every screen and a short design doc | Same | Only `design-ideas-from-screenshots.md` exists (feature ideas, not a review) | Part of §5.1 |
| 5 | Repo restructure: remove unneeded deps and files, linting, strict types, no unused exports, scalable | Same | Not started. Agreed approach: split `index.html` into JS modules, ESLint, `tsc --checkJs` with JSDoc types (not a TS rewrite). Owner: "do as you want" | §5.2 |
| 6 | Android permissions: which are used, and is each needed | Same | Not started (list in §3) | Part of §5.1 |
| 7 | Fit every display: small/large phones, tablets, landscape, phone font size | Same | Not started | §5.3 |
| 8 | Fix every report item with a test each; "fully fixed, not only made less likely"; tell exactly what needs a server or setting change | Same | Not started | §5.4 |
| 9 | Rerun the scan, show what's open | Same | Not started | §5.5 |
| 10 | Firebase console steps (rules, API key restrictions) | "we will do it later remind later" | Not started | Write exact click-by-click steps for the owner when the audit runs |
| 11 | **Dua recitation audio** | Owner didn't like it: "we will do it later" | Built with hisnmuslim.com audio (`https://www.hisnmuslim.com/audio/ar/{h}.mp3`), then removed. The `h` ids are still in 76 duas in `duas.json`, and some `DA`/`duStop` code remains (harmless) | Find a better-sounding source or ask the owner what he disliked, then re-add the ▶. Credit hisnmuslim in the README only if used. (Needs confirmation of what he disliked: voice, quality, or matching) |
| 12 | Facebook sign-in (onboarding screenshot 8) | Needs a Facebook developer app; done together with the Firebase steps | Skipped; onboarding has Google, email/username and "later" | Owner creates a FB developer app; then implement |
| 13 | Language step in onboarding | App is English-only for now | Skipped | Only if translations are wanted (large) |
| 14 | Athan audio per prayer (onboarding "how to be notified") | Needs an adhan audio file in the app | Sound / Silent / Off implemented instead | Add a licensed adhan file and a notification channel with a custom sound |
| 15 | README update for the new features and credits | Do on publish | Not started | Credits: fitrahive/dua-dhikr (MIT); QUL/Tarteel IndoPak text, 15-line layout and font ("licence not yet confirmed" by QUL); Tanzil, Jalandhari and Saheeh translations (needs confirmation of exact source); everyayah.com audio; fonts (OFL). README still mentions "Match Takaful Mosque Chemnitz" and the *German*/*Career* goals. Update both: ask whether the mosque line should go from the README too (needs confirmation) |
| 16 | Quran extras from the screenshots: ⚙ Personalise screen (live preview, font type, size slider, themes, translation on/off, transliteration), Surah/Juz tabs + Juz list, "Continue" card, jump-to-surah-and-ayah dialog, share/bookmark/▶ under each ayah, mini audio player | Owner prioritised other items | Not started. The ⚙ Personalise screen was the owner's **red-circle top priority** in the screenshots | Est. Personalise ~40k, Quran home/Juz/jump/mini player ~70k |
| 17 | Monthly prayer timetable and "sync with calendar" | Not requested yet, from screenshots | Not started | — |
| 18 | More tiles: Islamic (Hijri) Calendar, 99 Names tile, Zakat calculator, Hajj/Umrah guides, Menstrual guide | From screenshots | Not started (99 Names exists inside Tasbih) | — |
| 19 | Custom angles calculation method | Mentioned in screenshots | Not started | Add "Custom" to `CM` with Fajr/Isha inputs |
| 20 | Dua detail: Show more/less | From screenshots | Not started | — |
| 21 | Profile today bar split into Prayers / Quran / Dhikr | From screenshots | Partly: the bar shows prayers and goals | Split it if the owner wants |
| 22 | Saved duas sync to the account | Limitation noted on 15 Dec | Device only (`dua-bm`) | Move into `S` (blank/clean/merge) |
| 23 | Urdu translation for duas | Limitation noted | English only | Needs a licensed Urdu source |
| 24 | Iqamah times | Owner: "I don't need Iqamah" | Dropped | Nothing (don't do it) |
| 25 | Other facemosque ideas offered on 12 Dec: Sunrise line, Suhur/Iftar card, Jummah times and Friday reminder, week date strip, Qibla distance to the Kaaba, per-prayer adhan | Offered; owner picked Quran and Tasbih instead | Per-prayer Sound/Silent/Off done; the rest not started | Ask whether he still wants them (🟢 ~30–40k together) |
| 26 | GitHub repo "About" (description, website, topics) | Owner must set it by hand | Not done (from the old handoff) | Owner does it in repo settings |
| 27 | Phone test that a prayed prayer no longer triggers a qaza notification (v1.7.0 open item) | Needs a real phone | Not confirmed | Owner checks |
| 28 | Optional: `firebase/firestore.rules` for the owner's other repo `bolo-english` | From the old handoff | Not done | Owner must send the rules |
| 29 | The original 20+ reference screenshots | They weren't saved as files; only the notes in `design-ideas-from-screenshots.md` remain | — | If a feature needs the exact look, ask the owner to resend that screenshot |

Prompts copied from the owner's other app "Deutsch daily" (points, leaderboard, empty bug templates like "[WHAT HAPPENED, WHICH ACCOUNT, STEPS]") are **to be ignored**. They are not tasks.

---

## 5. Planned audit and cleanup work (not started)

The owner asked for all of this on 15 Dec, then said on 15 Dec 20:55: **"we will do all of these later remind me this later"**, because features come first while he is the only tester.

**Nothing below has been started.** No auditor ran, no report exists, no code was restructured.

| # | Part | What it involves | Estimate |
|---|---|---|---|
| 1 | Three independent auditors + combined report | (a) **Security and dependency CVEs:** npm and gradle dependencies, data leaks, cheating (e.g. faking badges, qaza counts or the streak via synced JSON). (b) **Attacker view:** Firestore rules, sign-in flows (email/username, Google relay through `docs/auth`, `habittracker://auth` deep link), the self-update path (`version.json` → APK), stored tokens (`qaza-tracker-v1-auth`, allowBackup), everything trusted from the internet (Firebase responses, everyayah, the `version.json` notes). (c) **UI/UX** review of every screen, ranked by severity. Output: one report sorted by severity and effort, the **Android permissions answer** (each permission: used where, needed or not), and a **short design document** of the patterns every screen must follow (plain, no filler) | 🔴 ~250k |
| 2 | Restructure the repo | Split `www/index.html` into JS modules (state, prayer times, quran, duas, tasbih, goals, ui…). Remove unused files and deps. Add ESLint, `tsc --checkJs` strict with JSDoc typings, no unused exports. Keep behaviour identical and re-test every screen | 🔴 ~300–500k |
| 3 | Fit every display | Small and large phones, tablets, landscape, Android font scale (the mushaf's 15-line fit `qFit` needs special care) | 🟡 ~60–80k |
| 4 | Fix every audit item | Highest severity first, a test for each proving the fix. Full fixes, not mitigations. Anything needing the Firebase console or a server: exact steps for the owner. Don't publish until all are done; then report what was and wasn't fixed | 🔴 ~200–400k (depends on findings) |
| 5 | Rerun the scan | Show what is still open | 🟡 ~80k |
| | **Total** | | **~0.9–1.3 million tokens** |

**Recommended order:** part 1 alone first, so the owner reads the report and picks which fixes are worth the tokens. Remind the owner of this list after a feature batch or before publishing.

---

## 6. Known bugs and open issues

1. ~~Dua/badge share link pointed to an empty page~~ **Fixed 16 Dec:** `APPURL` now points to `https://abrarkhan009.github.io/Habit-Tracker/`.
2. **Calculation method has no effect in Chemnitz**, because the mosque timetable silently wins. This is intended (owner's choice), but someone in Chemnitz who changes the method sees no change.
3. **Multi-device merge weak spots (found 12 Dec, not fixed):**
   - A day auto-marked missed on one phone can overwrite "prayed" from another phone (each day is merged as one block).
   - "Reset all data" while signed in wipes the cloud copy, and a second phone can bring old days back.
   - Undoing a qaza +1 can return after a sync (the merge keeps the higher count).
4. **Reminders stop if the app isn't opened for 7 days.** Only 7 days are scheduled ahead.
5. **Goal timer** that runs out overnight marks the goal done on the new day (found 12 Dec, not fixed).
6. **Leftover code:**
   - a 20-second timer still updates the removed "now" banner (harmless)
   - `DA`/`duStop` dua-audio code (harmless)
7. **Browser-preview-only console error:** "schedule TypeError … reading 'cancel'", because `LN` (LocalNotifications) is null in a desktop browser. Not a phone issue.
8. **Saved duas** are device-only; they don't sync.
9. **Licences:** QUL marks the IndoPak text, the 15-line layout and the font as "Licence: Not yet confirmed". The owner accepted this; credit QUL in the README.
10. **Not testable in the browser, so must be checked on the phone with build 5:**
    - native share (dua image, badge image)
    - GPS "Use my location"
    - notification permission at onboarding step 3
    - Silent/Off per-prayer alerts
    - Menstrual Mode pausing alerts
    - vibration
    - mushaf swipe
    - recitation at high speed and with the screen off
    - German/Career removal migration on real data
    - goal reminders firing
11. **The streak slip counter** only edits **today**; past days are only slipped/not.
12. **Gradle line-ending noise** in `git status`. Don't commit files whose only change is line endings.

---

## 7. Decisions and preferences (owner's rules)

**Always**
- Reply in **English only**. The owner often writes in Roman Urdu/Hindi; understand it, answer in English.
- **Give a TEST APK first. Publish only after the owner says "publish".**
- **Token estimate before every task:** a table of parts, what each involves and the estimated tokens (🔴 large, 🟡 medium, 🟢 small) plus a total. Then wait for approval. If a task turns out to need more tokens, ask first. Work economically:
  - grep `index.html` instead of reading it whole (~60k tokens)
  - few screenshots
  - no unnecessary rebuilds
- **Build APKs only in batches** or when the owner says "build". Never after each small change. "Do not build anything until I say."
- Send test APKs as a file card (SendUserFile, display "attach") and copy them to `C:\Users\abrar\Desktop\claude work\Quran Arabic APP\HabitTracker-v<ver>-TEST.apk`.
- Keep the session folder at `Quran Arabic APP` (the parent), so the side panel can open the APK.
- Sign every build with the **same keystore** (SHA-1 `edb4b154…f3c9`), or the phone refuses the update.
- Browser-test changes in the preview before reporting them as done.

**Never**
- Commit `keystore/`, `*.jks` or `keystore.properties`. The repo is public.
- Add an admin or learner-progress page, or a feedback/report option.
- In public text (README, release notes, store text, this repo), describe the streak in any other way than a **"private clean streak for quitting a habit"**.
- Mention the Takaful mosque or "mosque times" in the app UI. Chemnitz times come from the mosque silently, so users elsewhere aren't confused.
- Copy the reference app's name, logo, artwork or exact look. Take ideas and layouts only. Skip ads, paid themes and feedback banners.
- Act on "Deutsch daily" leftovers in pasted prompts.
- Create accounts on the owner's behalf. He creates them himself (e.g. QUL, Facebook dev, Firebase console).

**Design decisions made**
- Light warm-beige theme by default, with white rounded cards and green accents, like the reference screenshots. Light/Dark/Phone switch.
- Bottom bar: Home · Quran · Duas · Tasbih · More. More is a feature grid.
- Quran: IndoPak script everywhere. The Jalandhari Urdu and Saheeh International English translations stay. The 15-line Qudratullah mushaf has a cream page by default, dark optional.
- Duas source: fitrahive/dua-dhikr (MIT); the word "Dua", not "Supplication".
- Section name "Qaza Namaz History".
- Restructure approach: split into JS files plus ESLint plus `tsc --checkJs`, not a TypeScript rewrite.
- Text-drawn mushaf, not scanned images (licences, size).
- Share-image backgrounds are drawn on canvas, not photos (APK size).
- Hanafi period rules: 3–10 days; salah is not made up.

---

## 8. How to build and run

### One-time setup on this PC (already done 12 Dec)
- JDK 21: `C:\Program Files\Microsoft\jdk-21.0.13.103-hotspot`
- Android SDK platform 36, build-tools 36, platform-tools
- `npm ci`, and `android/local.properties` pointing at the SDK
- `keystore/habit-tracker.jks` and `keystore.properties` in place (git-ignored). Keep a copy of these two files off this PC as well.

### Run in a browser (preview)
- `.claude/launch.json` in the parent folder (`Quran Arabic APP`) defines a server named `www`. It runs `python -m http.server 8765 -d Habit-Tracker/www`, so use `preview_start` with name `www` and open **localhost:8765**. Without Claude, run the same command from the `Quran Arabic APP` folder.
- Use the mobile viewport, and set localStorage `onb2` to `1` to skip onboarding. Native features (notifications, share, GPS, widget) don't work in a browser.

### Build a signed test APK (Git Bash)
```bash
cd "/c/Users/abrar/Desktop/claude work/Quran Arabic APP/Habit-Tracker"
npx cap sync android
cd android && JAVA_HOME="/c/Program Files/Microsoft/jdk-21.0.13.103-hotspot" ./gradlew assembleRelease --no-daemon -q
# verify signature: SHA-1 must be edb4b154dce1a6517b9d1ee46ecfbf4a2c60f3c9
"$LOCALAPPDATA/Android/Sdk/build-tools/36.0.0/apksigner.bat" verify --print-certs app/build/outputs/apk/release/app-release.apk
cp app/build/outputs/apk/release/app-release.apk "/c/Users/abrar/Desktop/claude work/Quran Arabic APP/HabitTracker-v1.9.0-TEST.apk"
```
- The build-tools folder name may differ; use `build-tools/*/`.
- If the first Gradle run fails with `NoSuchFileException` (a Windows file lock), simply rerun it.

### Publish (only after "publish")
1. Bump `APPV`/`APPCODE` in `www/index.html` **and** `versionCode`/`versionName` in `android/app/build.gradle`. They must match, and the code must be higher than the live 18.
2. Run `npx cap sync android`, then build (above) and verify the signature.
3. `python scripts/publish.py "note 1" "note 2"`. It copies the APK to `docs/HabitTracker.apk` and writes `docs/version.json`.
4. Update `README.md` (features and credits; §4 #15) with the private-streak wording only.
5. `git add` the source, `www/quran`, `www/duas`, the new fonts, `docs/`, `package*.json` and the changed android files. **Not** the keystore, and not files with line-ending-only changes.
6. Commit as "Muhammad Abrar Khan <AbrarKhan009@users.noreply.github.com>" (the previous commits use this). Then push `main`. GitHub Pages serves the update and phones see it within 6 h.

### Install on the phone
Send the APK to the phone (Drive, WhatsApp to self, USB) and tap Install. Or use `adb install -r <apk>` with USB debugging on; platform-tools are installed. Windows can't run an APK itself.

---

## 9. Recommended next steps (priority order)

1. **Get the owner's feedback on the published v1.9.0** (checklist in §6 #10). Fix anything he reports, batched, as v1.9.1 / code 22.
2. ~~Decide the share link~~ Done 16 Dec (Pages URL).
3. ~~Publish~~ v1.9.0 was published on 16 Dec 2026. The next release must use versionCode 22 or higher.
4. **Remind the owner of the deferred audit plan (§5) and the Firebase console steps.** Start with §5 part 1 only (~250k) if approved.
5. Next feature candidates from the owner's own marked priorities: the **Quran ⚙ Personalise screen** (red circle, ~40k), then the Quran home with Juz tab, jump dialog and mini player (~70k).
6. Later:
   - re-add dua audio from a better source
   - Facebook sign-in (with the Firebase steps)
   - athan sound
   - Hijri calendar, Zakat and other More tiles
   - monthly timetable
   - custom angles
   - responsive fit (§5.3)

## Added 23 Dec 2026 (not yet built or published)
- "My duas" and "Rabbana duas" groups in Duas: data in `www/duas/mine.json` (Arabic, English, Urdu where the owner gave it), shown with the framed card (`.card.duf` in `css/fit.css`). Hadith texts and Urdu were typed by hand and still need a knowledgeable check.
- 1.12.3 test build: action buttons sit under the dua; "Add to Tasbih" keeps user duas in `S.tb.my` (max 30).
- 1.12.4 test build: Rabbana duas removed; top flat list in `www/duas/order.json`; dua Arabic converted to Indo-Pak writing (Quran passages from `www/quran/ar.json`). No Urdu yet for the older duas.

- 1.12.6 / 30 (published as part of 1.12.7): app renamed to "Azan: Prayer Times & Dua" (icon label "Azan"), new icon and splash (dawn-sky mosque, owner's pick C3). Package id, repo, download link and APK file name are unchanged so updates keep working. Owner still to rename the Google sign-in consent screen.
- 1.12.7 / 31 (published): tasbih card shows "Today" and "All time" for the selected dhikr (new S.tb.td, reset daily); the top number stays all dhikr today.

- 1.12.8 / 32 (test, not published): username accounts now use users.habit-tracker-77f78.firebaseapp.com; an account on the old habittracker.app address is moved at its next sign-in (copy, then delete old). Needs a phone test with a real username account.
- How to Pray (`www/js/namaz.js`, preview only, no APK yet): men's Hanafi (Deobandi) method; and women's method. Text must be checked by a scholar before publishing.
- Tafsir (preview only, no APK yet): Tafsir-e-Usmani text in `www/tafsir/1-114.json` (from api.quran.com, translation 151); The Ma'ariful Quran download was removed in 1.13.2: the scan is two tiny pages side by side and unreadable on a phone (owner's decision). Wanted instead: a typed Urdu tafsir. Owner says they hold the permissions. A few verse ranges (2:151-152, 5:20, 15:91-99, 22:73-78, 24:1-31, surahs 86, 91, 93, 94, 99) show Ma'ariful Quran scanned pages inside the app: `www/tafsir/pages/`, listed in `pages.json`.
- What's New + welcome guide (`www/js/whatsnew.js`): for every release with a NEW feature add an entry to `WN` with that release's APPCODE. Bug fixes go only in the update notes, never there (owner's rule).
- 1.13.3: from github.com/muqeetiqbal2/Quran-Text-with-Translations-And-Tafsirs (no licence file; README says non-commercial) we took Mufti Taqi Usmani's Urdu translation (`quran/urtq.json`) and notes (`tafsir/tq*.json`) and the topic list (`quran/topics.json`), after stripping the repo's embedded `<a href>` tags. Unverified against print: alim to check. NOT usable there: word-by-word Urdu (all empty), juz list (shifted), `urdu_mahmud_al_hasan` (actually English).
- Sin Tracker (was Clean Streak), 1.14.0: www/js/sintracker.js. First tracker keeps S.sd/rt/sx/sn; extras in S.tr; PIN hash in localStorage 'sinpin' (per phone). Show nothing about it outside its own screen; public wording stays as in the rules. Alim to check tips, verses, duas.
- 1.14.4: surah recitation can be saved for offline use (Recitations.java + QuranPlugin, files/recitation/<reciter>/SSSAAA.mp3); QuranService plays the saved file when present. Verse play now continues to the end of the surah.
- 1.14.5 / 43 PUBLISHED on 2026-12-24 (includes everything from 1.12.8 to 1.14.5; the 'preview only' and 'not published' notes above are history). Alim check of the namaz, tafsir, translation, topics and tracker texts is still pending.
- 1.15.0 (test): app language English/Urdu/Roman Urdu (www/js/i18n.js translates on-screen text using www/lang/strings.js, one `English|Urdu|Roman` line per text; add a line for every new UI text). Long guides (How to Pray), Sin Tracker steps/quotes partly, dua meanings stay English.
- 1.15.0 / 44 PUBLISHED on 2026-12-24.
