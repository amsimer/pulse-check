# Style Guide & Architecture

Pulse Check — Lab C, CM2023.
This file defines **how** the code is structured and written. Lab C requires a clear implementation divided into suitable classes and interfaces; the project follows MVVM, and "god" classes are not accepted.

> Language: TypeScript. Every library is approved by the student and logged in CONTEXT.md §3 and SPEC.md Section 6.

---

## 1. Architecture: MVVM

```
┌────────────────────────────────────────────────────────────┐
│  View (screens & components)                               │
│  - renders state, forwards user actions, navigates         │
│  - no business logic, no camera/sensor/DB/network access   │
└───────────────▲───────────────────────────┬────────────────┘
                │ state                     │ user actions
┌───────────────┴───────────────────────────▼────────────────┐
│  ViewModel (one per screen)                                │
│  - holds screen state, exposes actions                     │
│  - coordinates Model classes, no UI code                   │
└───────────────▲───────────────────────────┬────────────────┘
                │ data / events             │ calls
┌───────────────┴───────────────────────────▼────────────────┐
│  Model                                                     │
│  - domain types, signal processing, readiness/step logic   │
│  - sensor sources, repositories, services (web APIs etc.)  │
│  - knows nothing about React or the UI                     │
└────────────────────────────────────────────────────────────┘
```

### Dependency rule
Dependencies only point **downwards**: View → ViewModel → Model.
- A Model never imports a ViewModel or View.
- A ViewModel never imports React or React Native UI components, and never navigates.
- A View never imports a Model service directly (types are allowed).

### Responsibilities per layer

| Layer | Contains | Must not contain |
|---|---|---|
| **View** | Screens, reusable UI components, navigation, styling | Calculations, camera/sensor subscriptions, storage, network calls |
| **ViewModel** | Screen state (e.g. `status`, `heartRateBpm`, `secondsLeft`), actions (`startMeasurement()`, `stop()`), error/alert state | JSX, styling, signal maths, React imports |
| **Model** | Domain types, signal processing, readiness and step logic, sensor sources, repositories, services | React hooks, UI state |

### ViewModel form _(Reviewed by: Santiago, 2026-12-17 — as in Lab B:3)_
- Each ViewModel is a **plain TypeScript class** extending `ObservableViewModel`: it holds the screen state, exposes actions, and lets listeners subscribe to state changes. It imports nothing from React or React Native.
- One small generic hook, `useViewModelState` (`useSyncExternalStore`), connects a ViewModel to its screen. This hook is the only React code that touches ViewModels.
- ViewModels receive their Model dependencies as constructor parameters with defaults, so the View imports no Model service and tests inject fakes.

---

## 2. Planned class structure

_Indicative, from the design discussions; each piece is confirmed in SPEC.md Section 4 at the milestone that builds it._

```
PpgSource (interface)               — delivers timestamped brightness samples
 ├── FrontScreenPpgSource           — front camera + white screen (M1)
 └── RearTorchPpgSource             — rear camera + torch (M8)

Signal pipeline (pure, one job per class/function)
 ├── filtering                      — remove drift, keep the heart-rate band
 ├── peak detection                 — beat times
 ├── heart rate / HRV calculators
 └── breathing estimators           — from the pulse signal (M3),
                                      from the accelerometer (M8) + source selection

Readiness / check-up logic          — baselines, scores, messages (M7)
Step logic                          — goals, streaks, facts, journeys (M5, M13)
Repositories                        — SQLite (M4), Firestore (M10)
Services                            — notifications (M9), Strava (M11),
                                      PDF report, Apple Health (M12)
```

- The signal pipeline never knows which `PpgSource` produced the samples.
- Each step of the pipeline is its own small, testable unit.

---

## 3. Folder structure

```
src/
  app/                # Expo Router routes ONLY: _layout.tsx + thin route files
                      #   that render a screen from views/screens/
  models/
    types/            # domain types
    signal/           # PPG processing: filtering, peaks, HR, HRV, breathing, SpO₂
    sensors/          # PpgSource and its implementations, accelerometer, pedometer
    readiness/        # baselines, readiness score, check-up rules
    steps/            # goals, streaks, fun facts, journeys
    repositories/     # SQLite, Firestore
    services/         # notifications, Strava, PDF report, Apple Health
  viewmodels/         # one per screen + ViewModel helpers (no React)
  views/
    theme.ts          # the app's look in one place (final design at M16)
    hooks/            # useViewModelState
    screens/
    components/
  utils/              # small pure helpers only (no "misc" dumping ground)
__tests__/            # mirrors src/
```

- **Routing:** Expo Router. `src/app/` contains only `_layout.tsx` files and thin route files; no `navigation/` folder.
- **Folders are created when needed:** a folder is created by the milestone that first puts a file in it; no empty placeholder folders.

---

## 4. Code tiers

_(Reviewed by: Santiago, 2026-12-17)_ The AI writes all code; the student reviews it, tests it on the iPhone and must be able to explain it. The tiers decide how it is checked.

| Tier | What | Unit tests before M16 | Teachback |
|---|---|---|---|
| **Core** | Signal processing (filtering, peak detection, HR, HRV, breathing, SpO₂), readiness and check-up rules, step goals and streaks | Yes — the tests in the confirmed spec | Yes |
| **Support** | ViewModels, repositories, services, wiring, navigation | No (written in M16) | No |
| **Boilerplate** | Layout, styling, project configuration | No | No |

---

## 5. Avoiding "god" classes

- A class/file has **one reason to change**. If its description needs "and", split it.
- Soft limits: ~200 lines per file, ~30 lines per function. Exceeding them is a signal to split, not a hard error.
- A ViewModel coordinates; it does not implement signal maths, parse API responses or build PDF content itself.
- A screen component does not exceed what is needed to render its ViewModel's state.
- Camera frame processors (worklets) stay minimal: compute the per-frame number and hand it over; all analysis happens outside the worklet.

---

## 6. Naming

| Element | Convention | Example |
|---|---|---|
| Classes, interfaces, types, components | PascalCase, nouns | `PeakDetector`, `PpgSource`, `TodayScreen` |
| Methods & functions | camelCase, verbs | `startMeasurement()`, `computeHeartRateBpm()` |
| Fields & variables | camelCase, descriptive nouns | `beatIntervalsMs`, `restingHeartRateBpm` |
| Booleans | `is` / `has` / `can` prefix | `isMeasuring`, `hasProfile` |
| Constants | UPPER_SNAKE_CASE | `MEASUREMENT_DURATION_MS` |
| ViewModels | `<Screen>ViewModel` | `MeasureViewModel` |
| Files | Same name as the main export, PascalCase | `PeakDetector.ts` |
| Route files in `src/app/` | lowercase (the file name becomes the route) — the only exception | `index.tsx`, `measure.tsx`, `_layout.tsx` |

- Include units when ambiguous: `intervalMs`, `heartRateBpm`, `durationS`, `brightness0to255`.
- Status as a union type, never several booleans: `status: 'idle' | 'starting' | 'measuring' | 'done' | 'error'`.
- No single-letter names except loop indices and math symbols in formulas, which must match a comment showing the formula.

---

## 7. Documentation

- Every exported class, interface and public method gets a TSDoc comment stating **what** it does, its parameters/units and its return value.
- Signal-processing code references the formula it implements, e.g. `// RMSSD = √(mean of (RRᵢ₊₁ − RRᵢ)²)`.
- Comments explain **why**, not what the code literally does.
- Magic numbers (frequency bands, thresholds, durations) are named constants with a comment on how they were chosen.

---

## 8. Testing

- **Done gate every milestone:** lint (`npx expo lint`), typecheck (`npx tsc --noEmit`) and Jest (`npm test`), run by the AI; failures fixed before hand-over. _(Reviewed by: Santiago, 2026-12-17)_
- **Before M16:** unit tests only for **Core** logic (§4), and only the tests listed in the component's confirmed spec (SPEC.md Section 4). Any extra test needs the student's approval in chat first.
- **M16:** the remaining tests (ViewModels with fake sources, repositories, services) and the mutation tests; results in `docs/TEST_REPORT.md`.
- **Only essential tests:** behaviour that matters and its edge cases; no trivial or placeholder tests, no tests of framework or template code.
- Every milestone is also **tested manually on the physical iPhone** through the UI. A browser preview never counts as a test.
- Tests sit in `__tests__/` mirroring `src/`, named after the behaviour they check (e.g. `peakDetector_withTwoBeatsCloserThanMinimum_keepsOne`).

---

## 9. General code rules

- No business logic in `src/app/_layout.tsx`; it only sets up navigation/providers.
- The camera, torch, screen brightness, sensor subscriptions and network listeners are always released when a measurement stops or a screen unmounts.
- Errors from the camera, sensors and network are surfaced to the ViewModel as state, and the View shows a visible, designed error (what happened and what to do).
- Long work (signal processing, database, network) never blocks the UI thread (C-01).
- Formatting is enforced automatically (Prettier + ESLint via `npx expo lint`); style discussions are settled by the tool.
