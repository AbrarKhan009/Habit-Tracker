# AGENTS.md — start here (Codex, Claude or any other assistant)

This repo is **Azan: Prayer Times & Dua**, an Android app (Capacitor 8, plain HTML/CSS/JS in `www/`, Java in `android/`).

1. Read [PROJECT_HANDOFF.md](PROJECT_HANDOFF.md), at least its **"Start here"** section.
2. Follow [CLAUDE.md](CLAUDE.md). Its rules apply to every assistant, not only Claude.

The rules that matter most:
- Reply to the owner in English only (they often write in Roman Urdu / Hinglish).
- Before a task, show a table of parts and estimated tokens, then wait for approval.
- Show changes on localhost first. Build an APK only when asked. Publish only when the owner says "publish".
- The repo is public: never commit `keystore/`, `*.jks`, `keystore.properties` or any secret.
- Only one assistant should edit this folder at a time. Run `git status` and `git pull` before starting.
