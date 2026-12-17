# SETUP.md: Set up Pulse Check from scratch (Windows, CMD)

How to get the Pulse Check project running on a Windows PC and an iPhone — for example on a new PC, or after cloning the repo again. Everyday work is in DEV_BUILD.md.

## 0. One-time requirements

- **Node.js 22 LTS** (SDK 58 needs at least 22.13). Check in CMD: `node -v`
- **Git** (https://git-scm.com) and a GitHub account (`amsimer`)
- **VS Code** with the ESLint and Prettier extensions
- **Sideloadly** + the web (non-Store) versions of iTunes and iCloud, to install the app on the iPhone
- iPhone: Developer Mode on (Settings → Privacy & Security → Developer Mode)
- PC and iPhone on the **same Wi-Fi**

Expo Go and an Expo account are **not** needed: Pulse Check runs as a development build.

## 1. Get the project

**Existing repo** (normal case):
```
cd %USERPROFILE%\Documents
git clone https://github.com/amsimer/pulse-check.git PulseCheck
cd PulseCheck
npm ci
```
`npm ci` installs exactly the versions in `package-lock.json`.

**How it was originally created** (M0, for reference):
```
npx create-expo-app@latest PulseCheck --template default@sdk-58
```
The demo was then removed and the libraries in CONTEXT.md §3 were added.

## 2. Add a library (only after approval, CONTEXT.md §3)

Stop the dev server (`Ctrl + C`), then:
```
npx expo install <package>
```
Use `npx expo install`, never plain `npm install`, so the version matches SDK 58. Dev tools go in devDependencies: `npx expo install <package> -- --save-dev`.

A library with native code needs a **new build** (step 4).

## 3. Check the code (the done gate)

```
npx expo lint
npx tsc --noEmit
npm test
```
All three must pass before testing on the iPhone. `npx expo-doctor` checks dependency and config problems.

## 4. Build and install the app on the iPhone

1. Commit on `master`, then push: `git push origin master:main` (the first time: `git remote add origin https://github.com/amsimer/pulse-check.git` and `git push -u origin master:main`).
2. GitHub → **Actions** → **iOS development build (unsigned)** → **Run workflow** (about 15–25 min).
3. Download the `PulseCheck-dev-unsigned` artifact, unzip it, and keep the `.ipa` in `%USERPROFILE%\Documents\PulseCheck-builds\`.
4. Connect the iPhone by USB → **Sideloadly** → your Apple ID → drag in the `.ipa` → **Start**.
5. On the iPhone: Settings → General → VPN & Device Management → **Trust** your Apple ID (first time only).

The signature lasts **7 days**: re-sign the same `.ipa` with Sideloadly (DEV_BUILD.md Part 2).

## 5. Run the app

```
cd %USERPROFILE%\Documents\PulseCheck
npx expo start --host lan
```
On the iPhone, open **Pulse Check** → tap the server, or **Enter URL manually**: `http://<PC IP>:8081` (from the server output or `ipconfig`). Allow "find devices on your local network" the first time.

Saving a `.ts`/`.tsx` file reloads the app. Shake the iPhone (or press `m`) for the developer menu.

## 6. Common problems

| Problem | Fix |
|---------|-----|
| Launcher can't connect | Same Wi-Fi? Server running? Correct IP? Allow Node.js through Windows Firewall |
| App won't open / "no longer available" | Signature expired → re-sign with Sideloadly |
| "Cannot find native module …" | A native library was added without a new build → step 4 |
| Red error screen | JavaScript error: fix the code and save (no rebuild) |
| Dependency version warnings | `npx expo install --fix`, then `npx expo-doctor` |
| `$HOME` not found | You are in CMD, not PowerShell: use `%USERPROFILE%` |

More in DEV_BUILD.md → Troubleshooting.
