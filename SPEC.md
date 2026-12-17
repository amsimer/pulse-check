# SPEC.md — Pulse Check (Lab C)

Living requirements document. Read by the AI at the start of every session and updated at the end of every session (Section 9).

---

## 1. AI meta-instructions

> Read **CONTEXT.md**, **SPEC.md** and **STYLE.md** before anything else. Where they conflict with the student's request, point out the conflict — the student decides.

**Working method**
1. Before writing code for a task, **ask the questions you need answered and present your plan** (files/classes, requirement IDs, open questions it resolves). Wait for the student's go-ahead.
2. Never assume a decision that is listed under Open questions (Section 5) or not written in these files. Ask, **one question at a time, with a recommendation**.
3. Before coding a component, propose the details of its entry in Section 4 (inputs/outputs, edge cases, test ideas). The student confirms.
4. The AI writes the code, then explains the key parts briefly so the student can explain every line at the presentation.
5. **Run the done gate: lint (`npx expo lint`), typecheck (`npx tsc --noEmit`) and Jest (`npm test`).** If any fail, fix them without involving the student. Only when all pass, hand over to the student for on-device testing.
6. The student tests on the iPhone and either tells you what to change or changes it themselves. Do not overwrite the student's own changes without asking.
7. Work milestone by milestone (Section 8), **one milestone per session**. Do not start work belonging to a later milestone without asking.
8. Do not add a library without asking; record every approved library in CONTEXT.md Section 3 and the Decision log (Section 6).
9. **Never run `git commit`.** The student does all commits. At the end of each session/milestone, remind the student to commit and suggest a commit message.
10. **Tests:** before the final milestone (M16), write unit tests **only for Core logic** (STYLE.md §4), and only the tests listed in the component's confirmed spec (Section 4, "Test ideas"). Any extra test needs the student's approval in chat first. All other tests and the mutation tests are written in M16.

**Documentation rules**
- The AI may **draft** requirement ticks (Section 3) and entries in `docs/LLM_PROCESS.md` and `docs/TEST_REPORT.md`; the student confirms or edits them. Drafted ticks are marked `◐ (AI draft)` until the student confirms.
- **Confirmation in chat:** the AI asks the student for reviews, confirmations, time spent, opinions etc. directly in the chat, **one question at a time**, then writes the answers into the files and marks them `Reviewed by: Santiago` (or adds the time given). Purely factual content (dates, file names, what was created, test output) is written without asking.
- The AI must **never** write content in `docs/REFLECTION.md`, not even if asked. It may suggest questions to reflect on, but not answer them. When the student asks, the AI may add or rename **headings** in the template — never content.
- All code, comments and documentation in **English**.
- Remind the student of the **end-of-session ritual (Section 9)** at the end of every session.

---

## 2. Project facts

| Course | Lab | Platform | Language | Team | Grade target |
|---|---|---|---|---|---|
| CM2023 | Lab C | React Native (Expo SDK 58), iPhone | TypeScript | Solo | Highest (B–C criteria) |

| Choice | Value |
|---|---|
| App | **Pulse Check** — measures basic physiological signals with only the phone (no wearable), for training and for health check-ups |
| Measured values | Heart rate, HRV, breathing rate, steps, SpO₂ (experimental) |
| New API (E) | Live camera frame analysis with react-native-vision-camera frame processors |
| Dev setup | Windows PC + iPhone, free Apple ID. Development build **from M0** (no Expo Go: camera frames need a native module): unsigned build on GitHub Actions + Sideloadly, re-signed every 7 days; JS from `npx expo start --host lan` (DEV_BUILD.md) |
| Repo | Public `amsimer/pulse-check`; bundle ID `com.santiago.pulsecheck` |

---

## 2a. Architecture

A reader should understand the structure here before opening the code. Details and rules: STYLE.md; file-by-file description: README.md. Status: **planned** — files are created milestone by milestone (Section 8).

**Layers (MVVM — dependencies point only downwards: View → ViewModel → Model)**

| Layer | Lives in | Responsibility |
|---|---|---|
| **View** | `src/app/` (thin routes), `src/views/screens/`, `src/views/components/`, `src/views/hooks/`, `src/views/theme.ts` | Render ViewModel state, forward user actions, navigation. No logic |
| **ViewModel** | `src/viewmodels/` | Plain TypeScript classes (base class `ObservableViewModel`); screen state and actions; coordinate Model classes. No React |
| **Model** | `src/models/` | Domain types, signal processing, readiness/step logic, sensor sources, repositories (SQLite, Firestore) and services (Strava, notifications, PDF, Apple Health). No React |

_Planned key idea (from the design discussions, to be confirmed in Section 4 at M1): a `PpgSource` interface delivers brightness samples from the camera (front camera + white screen, later also rear camera + torch); one processing pipeline turns them into heart rate, HRV and breathing rate, without knowing which source was used._

---

## 3. Requirements checklist

Status: ☐ not started · ◐ in progress / AI draft · ☑ done (confirmed by the student).
ID scheme _(Reviewed by: Santiago, 2026-12-17)_: **E** pass level · **C** C–D level · **B** B–C level (course criteria, Lab C slides) · **F** app features · **Q** code quality and submission (own requirements).

### Course criteria — to pass (E)
| ID | Requirement | How Pulse Check meets it | Milestone | Status |
|---|---|---|---|---|
| E-01 | The application uses one API not (extensively) covered in the course | Live camera frame analysis (react-native-vision-camera frame processors) | M1 | ☐ |
| E-02 | The implementation is clear and divided into suitable classes and interfaces | MVVM layers, `PpgSource` interface, one class per step of the signal pipeline | All (reviewed at M16) | ☐ |

### Course criteria — C–D
| ID | Requirement | How Pulse Check meets it | Milestone | Status |
|---|---|---|---|---|
| C-01 | Network communication, I/O and long-running tasks handled with care for power consumption and a responsive UI | Frame analysis off the UI thread; camera and screen brightness released after the measurement; database and network work asynchronous; caching; sync only when online | All (reviewed at M16) | ☐ |
| C-02 | Clear, intuitive UI with at least two views for different tasks | Today, Measure, Result, History, Steps, Settings | M4 onwards | ☐ |

### Course criteria — B–C
| ID | Requirement | How Pulse Check meets it | Milestone | Status |
|---|---|---|---|---|
| B-01 | At least one interesting feature (discussed at the idea pitch) | Readiness score from HRV vs the personal baseline, explained by training load; automatic choice of breathing source | M7, M8, M11 | ☐ |
| B-02 | External storage / authentication | Firebase Auth + Firestore; Strava OAuth | M10, M11 | ☐ |
| B-03 | A background service | Background step reading; scheduled local notifications | M9 | ☐ |
| B-04 | Send and/or receive events system-wide | Apple Health; share sheet (PDF report) | M12 | ☐ |

### App features (F)

**Measurement**
| ID | Requirement | Milestone | Status |
|---|---|---|---|
| F-01 | 60-second fingertip measurement that analyses camera frames live | M1 | ☐ |
| F-02 | Light source: front camera + white screen at full brightness (default, M1); rear camera + torch as an option (M8) | M1, M8 | ☐ |
| F-03 | Live pulse curve and countdown during the measurement | M2 | ☐ |
| F-04 | Signal-quality check with user feedback ("cover the lens", "hold still"); bad beats rejected | M2 | ☐ |
| F-05 | Heart rate (bpm) | M1 | ☐ |
| F-06 | HRV (RMSSD, ms) | M3 | ☐ |
| F-07 | Breathing rate from the pulse signal (baseline, amplitude and interval modulation, combined) | M3 | ☐ |
| F-08 | Breathing rate from the accelerometer when the phone lies on the chest; the app picks the better source automatically and shows which one it used | M8 | ☐ |
| F-09 | SpO₂ (experimental): alternating red screen light and the Face ID infrared projector, ratio of ratios; clearly labelled experimental | M14 | ☐ |
| F-10 | SpO₂ calibration mode: record R against a reference oximeter and fit a personal line | M14 | ☐ |

**Results and history**
| ID | Requirement | Milestone | Status |
|---|---|---|---|
| F-11 | Result screen after each measurement | M4 | ☐ |
| F-12 | Measurements saved locally (SQLite) | M4 | ☐ |
| F-13 | History with trends | M4 | ☐ |

**Profile and modes**
| ID | Requirement | Milestone | Status |
|---|---|---|---|
| F-14 | Profile at first launch (age, sex, height, weight), editable later | M6 | ☐ |
| F-15 | Mode choice: training or check-up | M7 | ☐ |
| F-16 | Readiness score from HRV vs 7-day baseline and resting HR vs baseline, with a plain-language message | M7 | ☐ |
| F-17 | Training load from Strava workouts (yesterday's steps as fallback) explains the readiness message | M11 | ☐ |
| F-18 | Check-up mode: values vs normal ranges and the personal baseline; "worth checking with your doctor" after several abnormal days; never diagnoses | M7 | ☐ |

**Steps**
| ID | Requirement | Milestone | Status |
|---|---|---|---|
| F-19 | Daily step count, including steps taken while the app was closed | M5 | ☐ |
| F-20 | Dedicated Steps screen (progress ring, week view) | M5 | ☐ |
| F-21 | Goal modes: own goal (e.g. a doctor's recommendation), recommended goal from the profile, or count only | M5 | ☐ |
| F-22 | Daily streak | M5 | ☐ |
| F-23 | Fun walking messages from a fact list where every fact has a source | M13 | ☐ |
| F-24 | Virtual journey (e.g. Camino de Santiago) based on total distance | M13 | ☐ |

**Home**
| ID | Requirement | Milestone | Status |
|---|---|---|---|
| F-25 | Today screen: greeting, readiness or health status (depending on the mode), today's values, steps summary linking to the Steps screen | M6 | ☐ |

**Notifications**
| ID | Requirement | Milestone | Status |
|---|---|---|---|
| F-26 | Configurable measurement reminders (every morning, morning and night, weekly, custom) | M9 | ☐ |
| F-27 | Step nudges and streak notifications, can be muted | M9 | ☐ |

**Connections**
| ID | Requirement | Milestone | Status |
|---|---|---|---|
| F-28 | Sign-in with Firebase Auth | M10 | ☐ |
| F-29 | Cloud sync and backup with Firestore | M10 | ☐ |
| F-30 | Connect Strava (OAuth) and fetch recent workouts | M11 | ☐ |
| F-31 | PDF report (trends, flagged values) shared through the share sheet | M12 | ☐ |
| F-32 | Share data with Apple Health | M12 | ☐ |

**Privacy and honesty**
| ID | Requirement | Milestone | Status |
|---|---|---|---|
| F-33 | Consent screen at first launch | M15 | ☐ |
| F-34 | Export all data and delete all data | M15 | ☐ |
| F-35 | "Not a medical device" in onboarding and on result screens; SpO₂ marked experimental | M15 | ☐ |

**Design** (final milestone)
| ID | Requirement | Milestone | Status |
|---|---|---|---|
| F-36 | User-friendly design: one main action per screen, plain language, follows the system text size and dark mode | M16 | ☐ |
| F-37 | Designed loading, empty and error states on every screen | M16 | ☐ |

### Code quality and submission (Q) — own requirements
| ID | Requirement | Status |
|---|---|---|
| Q-01 | Solution organized in a set of appropriate classes | ☐ |
| Q-02 | Names of classes, methods and fields describe their usage | ☐ |
| Q-03 | Code is structured and documented effectively | ☐ |
| Q-04 | MVVM architecture; no "god" classes | ☐ |
| Q-05 | Unit tests for Core logic and mutation tests, run on the physical iPhone setup (a browser preview does not count); results in `docs/TEST_REPORT.md` | ☐ |
| Q-06 | Submission in the Lab B:3 format: **one single document** — reflection report (~half a page) + Appendix A Test report (test files attached), Appendix B README.md, Appendix C SPEC.md, Appendix D LLM_PROCESS.md | ☐ |

---

## 4. Component specs (spec before code)

Purpose and requirement IDs are set when a milestone starts. **Inputs/outputs, edge cases and test ideas are proposed by the AI and confirmed by the student at the start of the milestone that builds the component.**

Template:
```
### ComponentName — Mx
- Purpose:
- Requirements:
- Inputs/outputs:
- Edge cases:
- Test ideas (Core only before M16):
```

_No components specified yet._

---

## 5. Open questions

Each is asked (with a recommendation) before the milestone that needs it.

| # | Question | Needed by | Answer |
|---|---|---|---|
| OQ-01 | Camera settings for the measurement: frame rate, exposure/white-balance lock, which part of the frame and which colour channel are averaged | M1 | |
| OQ-02 | Filtering and peak detection for heart rate (band, method, minimum beat spacing) | M1 | |
| OQ-03 | Live pulse curve: own chart with `react-native-svg` (as in Lab B:3) or a library | M2 | |
| OQ-04 | Signal-quality rules: when is a measurement or a beat rejected, and what does the user see | M2 | |
| OQ-05 | HRV precision (peak interpolation, frame rate) and how the three breathing estimates are combined | M3 | |
| OQ-06 | SQLite schema and what the History trends show | M4 | |
| OQ-07 | Step goal: how the recommended goal is calculated from the profile; what counts for the streak | M5 | |
| OQ-08 | Readiness: baseline length, thresholds and messages | M7 | |
| OQ-09 | Check-up mode: normal ranges used, and how many abnormal days trigger "worth checking" | M7 | |
| OQ-10 | Accelerometer breathing: how "lying on the chest" is detected and how the better source is chosen | M8 | |
| OQ-11 | Background step reading and scheduling: which library/approach (needs a native build) | M9 | |
| OQ-12 | Firebase: JS SDK or React Native Firebase (native build?); what is synced | M10 | |
| OQ-13 | Strava: where the client secret lives (app vs a Firebase Cloud Function); app registration | M11 | |
| OQ-14 | Apple Health: which library, and does it work with a free Apple ID through Sideloadly (check early) | M12 | |
| OQ-15 | Fun-fact sources and journey routes | M13 | |
| OQ-16 | SpO₂: does the front camera see the infrared projector through a finger (30-minute experiment first); phase length; calibration method | M14 | |
| OQ-17 | UI exploration: the student's requirements for the designs (given before any design is made); number of designs; how they are compared | M16 | |
| OQ-18 | Oral exam questions for Lab C | Before Section 7 is filled | Assumed similar or equivalent to Lab B:3's 30 questions, adapted where they apply (Section 7). Reviewed by: Santiago (2026-12-17) |

---

## 6. Decision log

| Date | Decision | Reason | Alternatives considered |
|---|---|---|---|
| 2026-12-17 | App: **Pulse Check** (phone-only HR, HRV, breathing rate, steps, experimental SpO₂; training and check-up modes) | The student's idea, presented at the idea pitch | — |
| 2026-12-17 | React Native + Expo **SDK 58**, TypeScript; the student creates the project with create-expo-app from the SDK 58 template, the AI strips the demo at M0. Reviewed by: Santiago | Same SDK as the working Lab B:3 build | AI creates the project; newest SDK |
| 2026-12-17 | **Development build from M0** (no Expo Go), built unsigned on GitHub Actions + Sideloadly | Camera frame analysis needs a native module from M1; EAS cannot sign with a free Apple ID (Lab B:3, 2026-12-05) | Expo Go for early milestones; EAS |
| 2026-12-17 | Public repo `amsimer/pulse-check`, app name "Pulse Check", bundle ID `com.santiago.pulsecheck`. Reviewed by: Santiago | Free macOS build minutes; same flow as Lab B:3 | Private repo |
| 2026-12-17 | **All already-decided native libraries in the M0 build** (CONTEXT.md §3); undecided ones (Firebase SDK, Apple Health, background tasks) added at their milestones. Reviewed by: Santiago | Fewer rebuilds (each ~15–25 min + re-sideload) | Only what M1 needs |
| 2026-12-17 | **MVVM with plain TypeScript class ViewModels** (`ObservableViewModel` + `useViewModelState`, as in Lab B:3). Reviewed by: Santiago | Already known and explainable; testable without React; no state library | Zustand stores |
| 2026-12-17 | **The AI writes all code; the student reviews**, tests on the iPhone and must be able to explain it. Reviewed by: Santiago | The student's choice | Student writes Core code with a hint ladder |
| 2026-12-17 | **Teachback only for Core logic** (signal processing, readiness, check-up, steps logic). Reviewed by: Santiago | The student's choice | Every session; none |
| 2026-12-17 | **Done gate every milestone:** lint + typecheck + Jest; Jest tests only for Core logic before M16; all other tests + mutation tests in M16. Reviewed by: Santiago | Signal maths is hard to check by eye on the phone, so it gets tests early; the rest is checked on the iPhone until M16 | Tests every milestone (Lab B:3); no tests until M16 |
| 2026-12-17 | **Vertical-slice milestones** (skateboard → car): every milestone is a working app on the iPhone through all layers; M0–M15 functionality, M16 UI design + testing. Order approved. Reviewed by: Santiago | Every step can be tested on the iPhone, not only with Jest | Layer by layer |
| 2026-12-17 | **All features in scope**, including SpO₂, Firebase, Strava, PDF report and Apple Health. Reviewed by: Santiago | The student's choice | Core features only |
| 2026-12-17 | **External libraries allowed**; each one approved by the student and logged. Reviewed by: Santiago | Lab C requires a new API; vision-camera is not in the Expo SDK | Expo SDK only |
| 2026-12-17 | **Requirement IDs:** E / C / B for the Lab C criteria, F for features, Q for code quality and submission. Reviewed by: Santiago | The letter shows the grade level of the course criteria | Lab B:3 scheme (B/F/H/D/Q) |
| 2026-12-17 | **Submission and docs in the Lab B:3 format** (one document: reflection + appendices A–D); AI drafts ticks, LLM_PROCESS and TEST_REPORT entries, the student confirms; never REFLECTION content. Reviewed by: Santiago | Same as Lab B:3 | Student writes all logs |
| 2026-12-17 | **Grade target: highest (B–C criteria); course code CM2023.** Reviewed by: Santiago | The student's choice; code from the Lab C slides | C–D; HI1033 / CM2001 |
| 2026-12-17 | **Final milestone = UI design exploration** (like Lab B:3 M8) **+ full testing**; the student gives requirements for the designs before any are made (OQ-17). Reviewed by: Santiago | The student's choice | One design pass from the canvas |
| 2026-12-17 | **README headings only** until code exists; each section filled when its code is built. Reviewed by: Santiago | The student's choice | Planned architecture described now |
| 2026-12-17 | **DEV_BUILD.md** created, adapted from Lab B:3. Reviewed by: Santiago | Same build flow | Notes in CONTEXT.md only |
| 2026-12-17 | **Dates are not tracked** in the plan. Reviewed by: Santiago | The student's choice | Plan against the prototype pitch date |
| 2026-12-17 | M0: **VisionCamera 5.x** with its required companions `react-native-nitro-modules`, `react-native-nitro-image`, `react-native-vision-camera-worklets`; camera permission text in `ios.infoPlist` (v5 has no config plugin). Reviewed by: Santiago | Current maintained version; uses `react-native-worklets`, already in the SDK 58 template | VisionCamera v4 + react-native-worklets-core (RN 0.88 support unverified); install at M1 |
| 2026-12-17 | M0: **full template strip, no web support** — demo code/assets and `@expo/ui`, `expo-glass-effect`, `expo-image`, `expo-symbols`, `expo-device`, `react-native-web`, `react-dom` removed; icon/splash kept until M16. Reviewed by: Santiago | iPhone-only app; a browser preview never counts; smaller native build | Keep the packages; keep web |
| 2026-12-17 | M0: **permission texts** — camera: "Pulse Check uses the camera to measure your pulse from your fingertip. Images are analysed on the phone and never saved."; motion: "Pulse Check uses motion data to count your steps and to measure your breathing when the phone lies on your chest." Reviewed by: Santiago | Plain language; says what and why | Own wording |
| 2026-12-17 | M0: **no course PDFs in Lab C → `master` pushed directly** as the public `main`; the orphan `public-build` branch is dropped; docs and reflection are public. Reviewed by: Santiago | One command instead of the Lab B:3 copy routine; nothing in the repo is secret | Keep the orphan branch |
| 2026-12-17 | M0: **SETUP.md rewritten** for Pulse Check as the student's own setup guide. Reviewed by: Santiago | The old file (N-back/Bluetooth labs, Expo Go) contradicted STYLE.md | Delete it |
| 2026-12-17 | M0: `expo-notifications` plugin with `enableRemoteNotifications: false`; `expo-crypto` added (required peer of `expo-auth-session`); `npm test` = `jest --passWithNoTests` | A free Apple ID cannot sign the push entitlement, and only local notifications are used; v58 docs require expo-crypto; no Core tests exist before M1 | Defaults |

---

## 7. Oral exam map

**Assumed** to be similar or equivalent to Lab B:3's 30 questions (OQ-18), adapted to Pulse Check: "Bluetooth / API" becomes the camera stream and the web APIs (Strava, Firebase). The opening question is assumed to be **Q30**, as in Lab B:3. Code location and test name are filled in as components are completed.

| # | Question (adapted) | Code location | Test name |
|---|---|---|---|
| **APIs & sensors** | | | |
| Q1 | Walk through the function that makes the API request (camera stream, Strava). Where is it, and what does it return? | | |
| Q2 | How is the camera/sensor data parsed into your data model? Show the parsing code. | | |
| Q3 | What fields from the API response does your app use, and what does it ignore? Why those? | | |
| Q4 | What happens if the API call succeeds but a field your model expects is missing? | | |
| Q5 | Trace a complete data flow from the user pressing "Measure" to the result appearing on screen. | | |
| Q6 | How does your app handle caching — what is stored locally, and when is it refreshed? | | |
| **State management** | | | |
| Q7 | Where does the measurement data live while the app is running? Show the declaration. | | |
| Q8 | What happens to the displayed data when the user starts a new measurement or changes the light source? | | |
| Q9 | How does the UI know when new data has arrived? Trace the update from data layer to screen. | | |
| Q10 | What state is preserved if the user leaves the app and returns? | | |
| Q11 | Where in the code is the loading state managed? How do you prevent the UI from showing stale data while a new request is in flight? | | |
| Q12 | Can a race condition occur, and how do you guard against it? | | |
| **Error handling** | | | |
| Q13 | What does the app display if the camera or a network request times out? | | |
| Q14 | Where do you distinguish between a sensor/camera error and an API error response? | | |
| Q15 | What happens if the user has no or loses the network connection (sync, Strava)? | | |
| Q16 | What happens if the user measures or syncs a second time, after having successfully loaded data before? | | |
| Q17 | Where is the error state declared, and how does it flow to the UI? | | |
| Q18 | What was the hardest error case to handle? Show the code. | | |
| **Architecture** | | | |
| Q19 | Show the MVVM layers in your code: what belongs to the View, what to the ViewModel, what to the Model/Repository? | | |
| Q20 | Why is the camera or network call not made directly from the View? | | |
| Q21 | Where in the code is testable logic separated from UI code? What made that separation easy or hard? | | |
| Q22 | How does navigation between screens work? Why does the ViewModel not navigate itself? | | |
| Q23 | Open SPEC.md. Walk through how one requirement ID maps to the code that implements it. | | |
| Q24 | What would you change about your architecture to add another sensor or data source? | | |
| **AI & LLM usage** | | | |
| Q25 | Show a function the AI helped you write. Explain it line by line in your own words. | | |
| Q26 | Open SPEC.md and show us the AI meta-instructions at the top. Walk us through one requirement and find the code that implements it. | | |
| Q27 | Where did the AI suggest something you pushed back on or changed? What was your reasoning? | | |
| Q28 | How did you verify that AI-generated code actually works correctly? Show a test case. | | |
| Q29 | What was the most effective prompt you wrote during this lab? What made it work? | | |
| Q30 | If you were starting this lab again with the same AI tools, what would you do differently? **(Assumed opening question.)** | | |

---

## 8. Plan and status (milestones)

Every milestone produces an app that runs on the iPhone and touches **Model, ViewModel and View** (M0 is setup only). Each ends with: done gate passing (run by the AI) → on-device test by the student → the student commits.

| Milestone | What the user can do afterwards | Requirements | Status |
|---|---|---|---|
| **M0 — Setup** | Open an empty Pulse Check app (development build) on the iPhone | — (template stripped; lint, typecheck, Jest; app.json; decided native libraries; GitHub workflow; first sideload) | ☐ |
| **M1 — Skateboard** | Put a fingertip on the front camera with the screen lit white → see a heart rate after 60 s | F-01, F-02 (front), F-05, E-01 | ☐ |
| **M2 — Live signal** | See the pulse curve and a countdown while measuring, with feedback when the finger is placed badly | F-03, F-04 | ☐ |
| **M3 — HRV + breathing** | Get HRV and breathing rate from the same measurement | F-06, F-07 | ☐ |
| **M4 — Save + history** | Find past results after reopening the app; Result and History screens | F-11, F-12, F-13, C-02 | ☐ |
| **M5 — Steps** | See today's steps on a Steps screen, set a goal mode, keep a streak | F-19, F-20, F-21, F-22 | ☐ |
| **M6 — Profile + Today** | Enter a profile at first launch; see today's values and a steps summary on the Today screen | F-14, F-25 | ☐ |
| **M7 — Readiness + check-up** | Choose a mode; see a readiness score and message, or check-up status with "worth checking" alerts | F-15, F-16, F-18, B-01 | ☐ |
| **M8 — Breathing boost + rear torch** | Lie with the phone on the chest for a more accurate breathing rate; choose the rear camera + torch | F-08, F-02 (rear) | ☐ |
| **M9 — Reminders** | Get measurement reminders and step nudges, also with the app closed | F-26, F-27, B-03 | ☐ |
| **M10 — Account + sync** | Sign in; data is backed up and comes back after a reinstall | F-28, F-29, B-02 | ☐ |
| **M11 — Strava** | Connect Strava; the readiness message mentions yesterday's training | F-17, F-30, B-01, B-02 | ☐ |
| **M12 — Sharing** | Share a PDF report; see data in Apple Health | F-31, F-32, B-04 | ☐ |
| **M13 — Fun steps** | See fun walking facts and progress on a virtual journey | F-23, F-24 | ☐ |
| **M14 — SpO₂ (experimental)** | Run an experimental SpO₂ measurement and the calibration mode | F-09, F-10 | ☐ |
| **M15 — Privacy** | Give consent at first launch; export or delete all data; see honest labels | F-33, F-34, F-35 | ☐ |
| **M16 — UI design + testing** | Use the app with its final design on every screen; full test report | F-36, F-37, Q-01…Q-05, E-02, C-01 (review) | ☐ |

---

## 9. End-of-session ritual

Run after every session (the AI reminds the student):
1. Summarise the session in 1–2 sentences: what was coded, tested or designed.
2. **AI explanation:** the AI explains what it did — the files, classes/functions and MVVM layers it created or changed — relating each to the goal of the session. Clear and concise.
3. **Teachback (Core logic only):** if the session built Core logic, the AI asks questions about it one at a time; when an answer is wrong or incomplete, it gives hints instead of the answer. A Core piece is not done, and its requirement cannot be ticked, until the student passes its teachback.
4. Update the plan table (Section 8).
5. AI drafts requirement ticks (Section 3); the student confirms only what they tested and can explain.
6. Add new decisions to the Decision log (Section 6).
7. Update the Oral exam map (Section 7) for completed components.
8. AI drafts the session entry in `docs/LLM_PROCESS.md` and test results in `docs/TEST_REPORT.md`; the student edits and confirms.
9. Student writes running notes in `docs/REFLECTION.md` (never the AI).
10. Update the "Current state" section of CONTEXT.md.
11. Add a line to the Session update log (Section 12).
12. AI suggests a commit message; the student commits (Section 1, rule 9).

---

## 10. AI usage summary

Which parts were AI-assisted and which tools/prompts were used. Details in `docs/LLM_PROCESS.md`.

| Part of the project | AI-assisted? | Tool | Note |
|---|---|---|---|
| Planning documents (SPEC, STYLE, CONTEXT, README, DEV_BUILD, docs templates) — Session 1, 2026-12-17 | Yes | Claude (Opus 5.5) | Generated after the AI asked its questions and read the student's Lab B:3 documents; all decisions are the student's (Section 6) |

---

## 11. Done

- [ ] All requirements ticked by the student
- [ ] All Jest tests pass
- [ ] All testing done on the physical iPhone (a browser preview does not count)
- [ ] README, SPEC, LLM_PROCESS, TEST_REPORT up to date
- [ ] Reflection report (~half a page) written by the student
- [ ] Single submission document assembled and submitted
- [ ] Development build on the iPhone less than 7 days old on presentation day
- [ ] Prepared to open with oral exam question Q30

---

## 12. Session update log

| Session | Date | Milestone | What changed (requirements, plan, decisions) |
|---|---|---|---|
| 1 | 2026-12-17 | Planning | SPEC, STYLE, CONTEXT, README, DEV_BUILD and docs templates created from the student's answers and the Lab B:3 documents: requirements E/C/B/F/Q, milestones M0–M16, open questions OQ-01…OQ-18, initial decisions |
