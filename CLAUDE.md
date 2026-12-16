# CLAUDE.md — Habit Tracker

**At the start of every session, read `PROJECT_HANDOFF.md` in this folder before doing anything else.** It has the project state, all rules, the paused tasks and the build steps.

## Token estimate rule
Before starting any task, show the owner a table with:
- each part of the task
- what that part involves
- the estimated tokens it will need

Mark large parts 🔴 red and medium parts 🟡 yellow. Add the total. Then **wait for the owner's approval before starting**.

## Core rules (details in PROJECT_HANDOFF.md §7)
- Reply in English only.
- Always give a TEST APK first. Publish only after the owner says "publish".
- Build APKs only in batches, or when the owner says "build".
- The repo is public. Never commit `keystore/`, `*.jks` or `keystore.properties`.
- Sign every build with the same keystore (SHA-1 `edb4b154dce1a6517b9d1ee46ecfbf4a2c60f3c9`).
- No admin/learner-progress page and no feedback option.
- In public text, describe the streak only as a "private clean streak for quitting a habit".
- Never mention the Takaful mosque in the app UI.
