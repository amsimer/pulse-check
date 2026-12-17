# DEV_BUILD.md — Development build: setup and daily routine

How the app gets onto the iPhone, and what to do at the start of every work session.

**Why this way:** EAS cannot sign iPhone builds with a free Apple ID ("You have no team associated with your Apple account", Lab B:3, 2026-12-05). So the app is built **unsigned** on a GitHub macOS runner and signed + installed on Windows with **Sideloadly**. Pulse Check needs this from M0, because live camera frames need a native module (Expo Go is not used).

**The idea in one line:** the iPhone holds the *native shell* (built rarely); the *JavaScript* comes from the dev server on the PC every time (no build needed for normal code changes).

> **Status:** the project files of Part 4 exist (M0). The GitHub repo, first push, first build and first sideload are done by the student.

---

## Part 1 — Every work session

1. **Check the build is still valid.** It expires **7 days after it was signed** (date in CONTEXT.md Section 4). If it has expired, or will during the session, do Part 2 first.
2. **Same Wi-Fi** for the PC and the iPhone.
3. **Start the dev server** in the project folder:
   ```
   cd <project folder>
   git status
   npx expo start --host lan
   ```
   `git status` should be clean and on `master` (your working branch).
4. **On the iPhone:** open **Pulse Check**. Under Development servers either tap the server or tap **Enter URL manually** and type `http://<PC IP>:8081` (the IP is in the server's output, or from `ipconfig`).
5. **Work.** Saving a `.ts`/`.tsx` file reloads the app. Shake the iPhone (or press `m` in the terminal) for the developer menu.
6. **End of session:** stop the server with `Ctrl + C`, then commit on `master`.

---

## Part 2 — Every 7 days: re-sign the app (no new build)

1. Connect the iPhone by USB and unlock it.
2. Open **Sideloadly** → select the iPhone, enter your Apple ID, drag in the saved `.ipa` → **Start** → wait for "Done".
3. **Record the new signing date and expiry date** in CONTEXT.md Section 4.

**Keep the `.ipa` on the PC, outside the project folder** (e.g. `%USERPROFILE%\Documents\PulseCheck-builds\`). The GitHub download is deleted after 7 days.

**Before the presentation:** re-sign 1–2 days before.

---

## Part 3 — When a new native build is needed

**Needed only when native things change:** a library with native code is added or removed, `app.json` changes (name, bundle ID, permission texts, plugins, background modes), or the Expo SDK is updated. **Not needed** for TypeScript changes.

### 3a. Push the current code to the public repo

The public repo's `main` is your local `master` (Lab C has no course PDFs, so nothing is left out; everything in the folder is public). Commit everything on `master` first, then:

```
git push origin master:main
```

### 3b. Run the build

1. GitHub → **Actions** → **iOS development build (unsigned)** → **Run workflow** → branch `main`.
2. Wait about 15–25 min. If a step fails, copy its last ~50 lines into the AI chat.
3. When it is green: download the `PulseCheck-dev-unsigned` artifact → unzip → save the `.ipa` in your builds folder.
4. Install it with Sideloadly (Part 2).

---

## Part 4 — One-time setup (part of M0)

**Accounts and tools** (from Lab B:3, already on the PC)
- GitHub account `amsimer`; Sideloadly with the web versions of iTunes and iCloud.
- New: an **empty public repo** `pulse-check` (no README, .gitignore or license).

**Project files** (all in the repo, created at M0)
- `app.json`: `name` "Pulse Check", `ios.bundleIdentifier` `com.santiago.pulsecheck`, config plugins and permission texts (camera, motion, notifications…).
- `package.json`: `expo-dev-client` and the M0 libraries (CONTEXT.md §3).
- `.github/workflows/ios-dev-build.yml`: macOS runner, `expo prebuild`, `pod install`, unsigned `xcodebuild` Debug, `.ipa` artifact; started by hand only (adapted from Lab B:3).
- `eslint.config.js` and the Jest config in `package.json`: the done gate (lint + typecheck + Jest).
- `ios/` and `android/` are never created on the PC: they are generated on the runner.

**First push** (the public repo's `main` = your local `master`)
```
git remote add origin https://github.com/amsimer/pulse-check.git
git push -u origin master:main
```

**First install on the iPhone**
1. Run the build and install with Sideloadly (Part 3b + Part 2).
2. Developer profile trusted and Developer Mode already on from Lab B:3 (if not: Settings → General → VPN & Device Management → Trust; Settings → Privacy & Security → Developer Mode).
3. Open Pulse Check → **Allow** "find devices on your local network".

---

## Troubleshooting

| Problem | Fix |
|---|---|
| App won't open / "no longer available" | Signature expired → Part 2 |
| Launcher can't connect to the server | Same Wi-Fi? Server running? Correct IP? Node.js allowed through Windows Firewall |
| "Untrusted Developer" | Settings → General → VPN & Device Management → Trust |
| Sideloadly: "maximum App ID limit" | Free Apple ID limit (10 App IDs per 7 days) → wait, or re-sign with the same bundle ID |
| Sideloadly: more than 3 apps | Delete another sideloaded app |
| Artifact gone on GitHub | Kept 7 days → run the workflow again |
| Red error screen in the app | A JavaScript error: fix the code, save (no rebuild) |
| "Cannot find native module …" | A native library was added without a new build → Part 3 |
