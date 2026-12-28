<p align="center">
  <img src="docs/img/icon.png" width="110" alt="Azan logo">
</p>

<h1 align="center">Azan: Prayer Times &amp; Dua</h1>

<p align="center">
  <b>Namaz, qaza, Quran, duas and daily habits — one honest place to stay consistent.</b><br>
  An offline-first Android app for daily Muslim practice that makes procrastination visible: prayers, Quran, dhikr, goals, exercise and the reasons you skip.
</p>

<p align="center">
  <a href="https://github.com/AbrarKhan009/Habit-Tracker/releases/latest/download/HabitTracker.apk"><img alt="Download APK" src="https://img.shields.io/badge/Download-Android%20APK-0E4A44?style=for-the-badge&logo=android&logoColor=white"></a>
  <a href="https://abrarkhan009.github.io/Habit-Tracker/"><img alt="Website" src="https://img.shields.io/badge/Website-GitHub%20Pages-2563EB?style=for-the-badge"></a>
  <img alt="Version" src="https://img.shields.io/badge/version-1.23.0-E0A93B?style=for-the-badge">
</p>

<p align="center">
  <img src="docs/img/today.jpg" width="200" alt="Today's namaz">&nbsp;
  <img src="docs/img/goals.jpg" width="200" alt="Daily goals">&nbsp;
  <img src="docs/img/exercise.jpg" width="200" alt="Exercise">&nbsp;
  <img src="docs/img/history.jpg" width="200" alt="History calendar">
</p>

---

## 💡 Why

Most habit apps only count streaks. They don't show **why** a day went wrong, or how long a task has been put off. Prayer apps show times, but not **until when** a prayer can still be prayed before it becomes qaza, or how much qaza is still left. **Azan** puts namaz, qaza, daily goals and exercise in one place. It records every skip with its reason, so procrastination and its triggers become visible and can be fixed, one day at a time.

## ✨ Features

| | |
|---|---|
| 🕌 **Namaz times (offline)** | Calculated on the phone, no internet needed. Set from your phone's location (GPS) anywhere in the world; choose the juristic method (Hanafi or Shafi/Maliki/Hanbali) and one of 13 calculation methods |
| ⏳ **"Becomes qaza in …"** | Every prayer shows its window and until when it can be prayed; a countdown ring shows the next prayer |
| 📿 **Qaza Namaz History** | Only you mark a prayer missed; nothing is marked automatically. Unmarked days stay neutral and you get a reminder. Older qaza can be entered and every made-up prayer is counted |
| 📖 **Quran** | All 114 surahs in IndoPak script with Urdu (Fateh Muhammad Jalandhari) and English (Saheeh International) translations, Arabic-only mode, bookmarks, continue reading and easy surah search |
| 📗 **Printed Quran** | 13-line and 16-line (Taj Company) or 15-line (Qudratullah) pages laid out like the printed Quran, cream or dark page, swipe to turn pages |
| 🌐 **Languages** | App screens in English, Urdu (right to left) or Roman Urdu, chosen at first launch or in Settings |
| 🧎 **How to Pray** | Step-by-step namaz for men and for women (Hanafi), with drawings, what to recite and meanings, in English, Urdu or Roman Urdu |
| 📚 **Tafsir** | Urdu explanation on any verse: Tafsir-e-Usmani and Mufti Taqi Usmani’s notes; browse the Quran by para or topic |
| 🔊 **Recitation** | Verse-by-verse audio from 8 reciters with speed control (0.75×–2×); on Android it keeps playing with the screen off or in another app, with lock screen controls; a surah can be saved for offline listening; text works offline |
| 🤲 **Duas & Dhikr** | 97 authentic duas with Arabic, transliteration, translation and reference, by category, with search and saved duas; Dua of the Day; share any dua as an image with 8 backgrounds |
| 📿 **Tasbih & daily adhkar** | Tasbih counter with automatic targets (SubhanAllah 33, Alhamdulillah 33, Allahu Akbar 34, the rest 3), your own number for any dhikr, auto-next, vibration switch and a full-screen mode with Close and Back at the top and bottom, 99 Names, and 63 daily adhkar you can switch on as daily dhikr goals with a tap counter |
| 🏅 **Rewards** | Badges for prayers offered (5 up to 10,000) and prayer streaks (7/30/100 days), a profile page with today's progress and recent days |
| 🎯 **Your own goals** | Create, edit and delete your own daily goals with minutes per day, a time limit and a reminder, shown separately from zikr and duas; a Quran page goal that ticks itself while you read |
| 🛡 **Private streak** | A private clean streak for quitting a habit, with motivation, an urge plan, and what led to a slip (multi-select + private note) |
| 🌸 **Menstrual Mode** | Optional, for sisters: prayers are excused and alerts pause, plus a period calendar with Hanafi rules and estimates |
| 💪 **Exercise** | Short no-equipment workout (warm-up, push-ups, squats, plank …) with sets × reps; 4 exercises count as a workout day |
| 📊 **Last 7 days** | Namaz, Quran and Tasbih at a glance, with any other habits you add as columns |
| ❓ **"Why did I skip?"** | Pick one or more reasons, or write your own; the app shows your top triggers |
| 🗓 **Weekly review** | Every Sunday: what went well, what didn't, one focus for next week |
| 🔔 **Reminders** | Per prayer: athan, beep, silent (vibrate) or off; qaza warning, unmarked-day reminder, goal reminders and an evening check-in |
| 🧭 **Widget & qibla** | Home-screen prayer widget and an offline qibla compass |
| 🎨 **Light & dark** | Warm light theme by default, dark theme or follow the phone |
| ☁️ **Account & online saving** | Sign in with Google, email or a username — data saves online automatically and comes back on a new phone; you can delete your account and online data from Settings |
| 🔄 **Self-updating** | New versions are announced inside the app from GitHub Pages — no Play Store needed |
| 🔒 **Private** | Works fully without an account; with an account, only you can read your data |

## 🔄 How updates work

```mermaid
flowchart LR
    A[App opens<br/>max. every 6 h] --> B{Fetch version.json}
    S[Settings → Check for updates] --> B
    B -->|versionCode newer| C[Dialog: Update available]
    C --> D[Download HabitTracker.apk]
    D --> E[Android installs over the old app<br/>same package · same signing key]
    B -->|same version / offline| F[Nothing to do]
```

- Every release is a new APK with a higher `versionCode`, signed with the **same key**, so it installs over the old one and **keeps all data**.
- Data lives in `localStorage` and is mirrored to Capacitor Preferences, so it survives updates and app restarts.

## ☁️ Account and online saving

- **Firebase Auth + Firestore over REST** straight from the app — no Firebase SDK.
- Sign in with **Google** (Chrome Custom Tab → `docs/auth/` page → `habittracker://auth` back into the app), **email**, or a **username** (stored as a hidden `name@users.habit-tracker-77f78.firebaseapp.com` address that only this Firebase project controls).
- Saving is **automatic**: a few seconds after each change and when the app opens. On a new phone, online and local data are **merged** day by day.
- One document per user at `users/{uid}` (full data as JSON). Security rules: **each user can only read and write their own document** — there is no admin or progress page.

```mermaid
flowchart LR
    A[App] -- email / username --> B[Firebase Auth REST]
    A -- Google --> C[Custom Tab: Google sign-in] --> D[GitHub Pages /auth] -- habittracker://auth --> A
    A -- id_token --> B
    B -- ID token --> A
    A -- auto-save / merge --> E[(Firestore users/uid)]
```

## 🛠 Tech stack

| Layer | Technology |
|---|---|
| App | Single-page app in plain **HTML, CSS and JavaScript** (no framework) — page in `www/index.html`, code in `www/js/`, styles in `www/css/` |
| Android | **Capacitor 8** shell with Local Notifications, Preferences, App, Share and Filesystem plugins |
| Native code | Java: home-screen **PrayerWidget**, widget bridge, Google sign-in plugin (Custom Tab + deep link) |
| Prayer times | Own astronomical calculation (sun position, angle method) — fully offline |
| Target | `minSdk 24` · `targetSdk 36` · adaptive launcher icon |
| Hosting | **GitHub Pages** (`docs/`) for the download page, the APK, `version.json` and the sign-in page |
| Accounts | **Firebase Auth + Firestore** via REST (`identitytoolkit`, `securetoken`, `firestore.googleapis.com`) |

## 📁 Project structure

```
Habit-Tracker/
├── www/
│   ├── index.html                 # page shell: header, tabs, and the scripts in load order
│   ├── css/                       # app.css, fit.css (small screens and large fonts)
│   ├── js/                        # one file per area, sharing one global scope:
│   │   ├── state.js               #   version, saved data    · prayer-times.js
│   │   ├── today.js, home.js      #   Today screen           · track.js (unmarked days, 7-day table)
│   │   ├── quran.js, quranbg.js   #   reader and recitation  · duas.js, adhkar-badges-more.js, tasbih.js, namaz.js (How to Pray), tafsir.js, sintracker.js, whatsnew.js
│   │   ├── habits.js              #   goals, exercise        · history-settings.js
│   │   ├── android.js             #   reminders, qibla       · athan.js, places.js
│   │   ├── account.js, update.js  #   online saving, updates
│   │   └── app.js                 #   drawing and navigation; loads saved data last
│   ├── quran/                     # Quran text, translations and the 15-line mushaf layout
│   ├── duas/                      # duas.json + its MIT licence
│   └── fonts/
├── android/
│   └── app/
│       ├── build.gradle           # versionCode / versionName, release signing
│       └── src/main/
│           ├── AndroidManifest.xml
│           └── java/com/abrarkhan/habittracker/
│               ├── MainActivity.java
│               ├── PrayerWidget.java        # home-screen widget
│               ├── WidgetBridgePlugin.java  # app → widget data
│               └── GoogleLoginPlugin.java   # Google sign-in via Custom Tab
├── docs/                          # GitHub Pages: download page, HabitTracker.apk, version.json, auth/
├── scripts/publish.py             # copies the APK to docs/ and writes version.json
├── scripts/check.js               # error check for the web code
├── capacitor.config.json
└── package.json
```

## 🤝 Working on this project

Assistants (Codex, Claude) and developers: start with [AGENTS.md](AGENTS.md), then [PROJECT_HANDOFF.md](PROJECT_HANDOFF.md).

## 🚀 How to release

```bash
# 0. Check the web code
node scripts/check.js

# 1. Bump APPV / APPCODE in www/js/state.js
#    and versionCode / versionName in android/app/build.gradle

# 2. Build the signed APK
npm install
npx cap sync android
cd android && ./gradlew assembleRelease && cd ..

# 3. Publish: copies the APK to docs/ and writes docs/version.json
#    then commit, push and run: python3 scripts/release.py  (GitHub release; --count shows downloads)
python3 scripts/publish.py "What changed"

# 4. Commit and push — GitHub Pages publishes it, phones see the update
```

Release signing reads `keystore.properties` in the project root:

```
storeFile=../keystore/habit-tracker.jks
storePassword=...
keyAlias=habittracker
keyPassword=...
```

> The signing keystore and its passwords are **never** stored in this repository.

## 🙏 Credits

- **Duas:** [fitrahive/dua-dhikr](https://github.com/fitrahive/dua-dhikr) (MIT licence, see `www/duas/LICENSE-dua-dhikr.txt`)
- **IndoPak Quran text, 13, 15 and 16-line mushaf layouts (CC BY 4.0) and IndoPak Nastaleeq font:** [Quranic Universal Library (QUL) by Tarteel](https://qul.tarteel.ai)
- **Translations:** Urdu by Fateh Muhammad Jalandhari and English by Saheeh International, via [Tanzil.net](https://tanzil.net/trans/)
- **Ruku divisions:** [Tanzil.net](https://tanzil.net/docs/quran_metadata) metadata, CC BY 3.0
- **Tafsir:** Tafsir-e-Usmani via [api.quran.com](https://api.quran.com); Mufti Taqi Usmani’s translation and notes and the topic list from [Quran-Text-with-Translations-And-Tafsirs](https://github.com/muqeetiqbal2/Quran-Text-with-Translations-And-Tafsirs)
- **City list:** [GeoNames](https://www.geonames.org/) (CC BY 4.0). Details in [CREDITS.md](CREDITS.md)
- **Recitation audio:** streamed from [everyayah.com](https://everyayah.com)
- **Fonts:** Figtree, Amiri, Amiri Quran and Noto Nastaliq Urdu (SIL Open Font License)

## 👤 Author

**Muhammad Abrar Khan** — MSc Embedded Systems, TU Chemnitz

[![LinkedIn](https://img.shields.io/badge/LinkedIn-abrar--khan-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/abrar-khan-35b456b0)
[![GitHub](https://img.shields.io/badge/GitHub-AbrarKhan009-181717?logo=github)](https://github.com/AbrarKhan009)
[![Email](https://img.shields.io/badge/Email-engr.abrar096%40gmail.com-EA4335?logo=gmail&logoColor=white)](mailto:engr.abrar096@gmail.com)

Also by me: **[Deutsch Daily](https://github.com/AbrarKhan009/deutsch-daily)** — learn German from A1 to B1 · **Bolo English** — my English-learning app.

---

<sub>Prayer times are calculated, not copied from a timetable. Always check with your local mosque if in doubt.</sub>
