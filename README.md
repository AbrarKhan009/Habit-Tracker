<p align="center">
  <img src="docs/img/icon.png" width="110" alt="Habit Tracker logo">
</p>

<h1 align="center">Habit Tracker</h1>

<p align="center">
  <b>Namaz, qaza and daily habits — one honest place to stay consistent.</b><br>
  A personal, offline-first Android app that makes procrastination visible: prayers, goals, exercise and the reasons you skip.
</p>

<p align="center">
  <a href="https://abrarkhan009.github.io/Habit-Tracker/HabitTracker.apk"><img alt="Download APK" src="https://img.shields.io/badge/Download-Android%20APK-0E4A44?style=for-the-badge&logo=android&logoColor=white"></a>
  <a href="https://abrarkhan009.github.io/Habit-Tracker/"><img alt="Website" src="https://img.shields.io/badge/Website-GitHub%20Pages-2563EB?style=for-the-badge"></a>
  <img alt="Version" src="https://img.shields.io/badge/version-1.6.3-E0A93B?style=for-the-badge">
</p>

<p align="center">
  <img src="docs/img/today.jpg" width="200" alt="Today's namaz">&nbsp;
  <img src="docs/img/goals.jpg" width="200" alt="Daily goals">&nbsp;
  <img src="docs/img/exercise.jpg" width="200" alt="Exercise">&nbsp;
  <img src="docs/img/history.jpg" width="200" alt="History calendar">
</p>

---

## 💡 Why

Most habit apps only count streaks. They don't show **why** a day went wrong, or how long a task has been put off. Prayer apps show times, but not **until when** a prayer can still be prayed before it becomes qaza, or how much qaza is still left. **Habit Tracker** puts namaz, qaza, daily goals and exercise in one place. It records every skip with its reason, so procrastination and its triggers become visible and can be fixed, one day at a time.

## ✨ Features

| | |
|---|---|
| 🕌 **Namaz times (offline)** | Calculated on the phone — no internet needed. A *Match Takaful Mosque Chemnitz* mode (Fajr 18°, Isha 16°, mosque margins), plus Hanafi/Karachi or standard Asr, and safety margins |
| ⏳ **"Becomes qaza in …"** | Every prayer shows its window and until when it can be prayed; a live ticker counts down to qaza |
| 📿 **Qaza tracker** | Missed prayers are added automatically; older qaza can be entered, and every made-up prayer is counted with **+1 prayed** |
| 📅 **Full history** | Calendar of every day with prayers, goals and exercise, day reports and a last-7-days table — nothing is ever thrown away |
| 🛡 **Private streak** | A private "clean streak" counter for quitting a habit, with motivation, an urge plan, and what led to a slip (multi-select + private note) |
| 🎯 **Daily goals** | Habits like *German* and *Career step* with 30-min timers, streaks, **days-delayed** tracking, a career log and a job-application counter |
| 💪 **Exercise** | Short no-equipment workout (warm-up, push-ups, squats, plank …) with sets × reps; 4 exercises count as a workout day |
| ❓ **"Why did I skip?"** | Pick one or more reasons (Fajr has its own: slept late, no alarm, snooze …); the app shows your top triggers |
| 🗓 **Weekly review** | Every Sunday: what went well, what didn't, one focus for next week |
| 🔔 **Reminders** | Prayer start, qaza warning (only for prayers not yet marked), task reminders and an evening check-in |
| 🧭 **Widget & qibla** | Home-screen prayer widget and an offline qibla compass |
| ☁️ **Account & online saving** | Sign in with Google, email or a username — data saves online automatically and comes back on a new phone |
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
- Sign in with **Google** (Chrome Custom Tab → `docs/auth/` page → `habittracker://auth` back into the app), **email**, or a **username** (stored as a hidden `name@users.habittracker.app` address).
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
| App | Single-page app in plain **HTML, CSS and JavaScript** (no framework) — everything in `www/index.html` |
| Android | **Capacitor 8** shell with Local Notifications, Preferences and App plugins |
| Native code | Java: home-screen **PrayerWidget**, widget bridge, Google sign-in plugin (Custom Tab + deep link) |
| Prayer times | Own astronomical calculation (sun position, angle method) — fully offline |
| Target | `minSdk 24` · `targetSdk 36` · adaptive launcher icon |
| Hosting | **GitHub Pages** (`docs/`) for the download page, the APK, `version.json` and the sign-in page |
| Accounts | **Firebase Auth + Firestore** via REST (`identitytoolkit`, `securetoken`, `firestore.googleapis.com`) |

## 📁 Project structure

```
Habit-Tracker/
├── www/
│   └── index.html                 # the whole app: UI, prayer times, history, reminders, account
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
├── capacitor.config.json
└── package.json
```

## 🚀 How to release

```bash
# 1. Bump APPV / APPCODE in www/index.html
#    and versionCode / versionName in android/app/build.gradle

# 2. Build the signed APK
npm install
npx cap sync android
cd android && ./gradlew assembleRelease && cd ..

# 3. Publish: copies the APK to docs/ and writes docs/version.json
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

## 👤 Author

**Muhammad Abrar Khan** — MSc Embedded Systems, TU Chemnitz

[![LinkedIn](https://img.shields.io/badge/LinkedIn-abrar--khan-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/abrar-khan-35b456b0)
[![GitHub](https://img.shields.io/badge/GitHub-AbrarKhan009-181717?logo=github)](https://github.com/AbrarKhan009)
[![Email](https://img.shields.io/badge/Email-engr.abrar096%40gmail.com-EA4335?logo=gmail&logoColor=white)](mailto:engr.abrar096@gmail.com)

Also by me: **[Deutsch Daily](https://github.com/AbrarKhan009/deutsch-daily)** — learn German from A1 to B1 · **Bolo English** — my English-learning app.

---

<sub>Prayer times are calculated, not copied from a timetable. Always check with your local mosque if in doubt.</sub>
