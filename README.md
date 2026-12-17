# Pulse Check

## What the app does
_Not built yet._

## Main files, by layer
_Not built yet._

## Architecture overview
_Not built yet._

## Project structure
```
src/app/            Expo Router routes (_layout.tsx: root stack; index.tsx: start screen)
assets/             App icon and splash image
.github/workflows/  ios-dev-build.yml: unsigned iOS development build (DEV_BUILD.md)
docs/               Test report, LLM process log, reflection
```
The Model, ViewModel and View folders (STYLE.md §3) are created by the milestone that first puts a file in them.

## Data flow: from camera to screen
_Not built yet._

## Running the app
Pulse Check runs as a **development build** on an iPhone (Expo Go is not used: live camera frames need a native module).
1. `npm ci` installs the dependencies.
2. Install the development build on the iPhone (built on GitHub Actions, sideloaded with Sideloadly: DEV_BUILD.md Parts 2–3).
3. `npx expo start --host lan` starts the dev server; open **Pulse Check** on the iPhone and connect to it (same Wi-Fi).

A new native build is needed only when native libraries or `app.json` change.

## Running the tests
_Not built yet._
