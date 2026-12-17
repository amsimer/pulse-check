# CONTEXT.md — read this first in every session

Course-specific constraints and the current state of the project. Read together with SPEC.md and STYLE.md.

---

## Session start prompt (copy-paste)

> Read CONTEXT.md, SPEC.md and STYLE.md before anything else. Today I want to work on: ______. Ask me your questions one by one with your recommendation, and present your plan before writing any code. Remind me of the end-of-session ritual (SPEC.md Section 9) when we finish.

---

## 1. Course constraints

**Assignment**
- Course CM2023, **Lab C** (requirements from the Lab C lecture slides, F8/F9). Solo project.
- **To pass (E):** the app uses one API not (extensively) covered in the course; the implementation is clear and divided into suitable classes and interfaces.
- **C–D:** network, I/O and long-running tasks handled with care for power and a responsive UI; a clear, intuitive UI with at least two views for different tasks.
- **B–C:** at least one interesting feature (discussed at the idea pitch); external storage/authentication; a background service; send and/or receive events system-wide.
- **Submission:** the Lab B:3 format — **one single document**: a reflection report (~half a page, `docs/REFLECTION.md`) + Appendix A Test report (`docs/TEST_REPORT.md`, test files attached), Appendix B README.md, Appendix C SPEC.md, Appendix D LLM_PROCESS.md (`docs/LLM_PROCESS.md`).
- **Oral exam:** assumed similar or equivalent to Lab B:3 (30 questions, opening question Q30), adapted in SPEC.md Section 7.

**AI usage**
- AI use is allowed. The student must be able to explain any line of code, whoever wrote it.
- All AI-generated code must be verified and tested.
- AI usage is documented in SPEC.md Section 10 and `docs/LLM_PROCESS.md`.
- `docs/REFLECTION.md` is written only by the student.
- All code, comments and docs in English.

---

## 2. Technical constraints

| Topic | Constraint |
|---|---|
| Platform | React Native + Expo SDK 58, TypeScript, Expo Router, npm. `AGENTS.md` (Expo project rules: check the versioned Expo docs, install with `npx expo install`) also applies once the project exists |
| Development machine | Windows PC (no Mac) |
| Test device | iPhone (physical); free Apple ID, no paid Apple Developer Program |
| Simulator | Not available on Windows → all on-device testing on the iPhone |
| Build | **Development build from M0** (camera frames need a native module; Expo Go is not used). EAS cannot sign with a free Apple ID (Lab B:3, 2026-12-05) → unsigned build on a GitHub Actions macOS runner in the public repo `amsimer/pulse-check` (started by hand, only for native changes) → `.ipa` signed and installed with Sideloadly → `npx expo start --host lan`, connect from the "Pulse Check" launcher. Full routine: DEV_BUILD.md |
| Free Apple ID limits | Sideloaded apps expire after 7 days → re-sign the same `.ipa` (keep it on the PC). Max 3 sideloaded apps (Arm Elevation from Lab B:3 counts), 10 App IDs per 7 days. Installs only on the student's own iPhone. No remote push notifications (local notifications only). Some capabilities may be removed when signing — check Apple Health early (SPEC.md OQ-14) |
| Public repo | Local `master` is pushed as the public `main` (`git push origin master:main`, DEV_BUILD.md Part 3a); Lab C has no course PDFs, so everything in the folder is public |
| Testing | Done gate every milestone: lint + typecheck + Jest (Core tests only before M16), run by the AI; then the student tests on the iPhone. A browser preview never counts |
| Git | The student does all commits; one milestone per session; the AI suggests a commit message at the end of each session |

---

## 3. Approved libraries

External libraries are allowed when needed; the AI asks first, and each approved library is added here and to SPEC.md Section 6.

**In the M0 build** _(Reviewed by: Santiago, 2026-12-17)_

| Library | Purpose | Requirements |
|---|---|---|
| expo-dev-client | Development build loading JS from the dev server | — |
| react-native-vision-camera 5.x + react-native-nitro-modules, react-native-nitro-image (its required native base) + react-native-vision-camera-worklets (frame output; uses the template's react-native-worklets) _(Reviewed by: Santiago, 2026-12-17, M0)_ | Live camera frame analysis | E-01, F-01 |
| expo-brightness | Full screen brightness as the light source | F-02 |
| expo-sensors | Accelerometer, Pedometer | F-08, F-19 |
| expo-sqlite | Local database | F-12 |
| expo-notifications | Local reminders | F-26, F-27 |
| expo-print, expo-sharing | PDF report and share sheet | F-31 |
| expo-auth-session (+ expo-crypto, a required peer per the v58 docs; expo-web-browser kept from the template) | Strava OAuth | F-30 |

**Dev tools** (as in Lab B:3): jest-expo, jest, @types/jest; eslint, eslint-config-expo; prettier, eslint-config-prettier, eslint-plugin-prettier.

**Decided at their milestone:** chart approach (OQ-03), background tasks (OQ-11), Firebase SDK (OQ-12), Apple Health (OQ-14).

---

## 4. Current state

_Update at the end of every session (end-of-session ritual)._

| | |
|---|---|
| **Last updated** | 2026-12-17 |
| **Current milestone** | M0 — Setup (not started) |
| **Done so far** | Session 1 (2026-12-17): planning documents created from the student's answers and the Lab B:3 documents |
| **Next step** | Student: create the Expo project with create-expo-app from the SDK 58 template. Then M0: strip the template, set up lint/Jest, install the M0 libraries, app.json, GitHub repo + workflow, first build and sideload |
| **Open questions due soon** | OQ-01, OQ-02 (M1) |
| **Known issues / blockers** | None |
| **Last changes made by the student (not by AI)** | — |
