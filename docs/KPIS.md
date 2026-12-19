# KPIs and monitoring: Secret du Lac

Firebase: deferred (the user's choice on 2026-12-19), no data collected yet. The app keeps its consent screen and
its telemetry code, but the APK is built without Firebase until the project is created.
Firebase project: to be created later (project id = `secret-du-lac`, free Spark plan, never upgraded to Blaze)
Android app: io.github.nhilaire.secretdulac
Data collection: opt-in only (consent screen). Analytics data retention: 2 months. Google signals: off.

To connect Firebase later: run `/setup-firebase secret-du-lac` (console steps, local `google-services.json`), then
`pipeline.mjs set secret-du-lac firebase required` and verify again with `--telemetry`.

## Business KPIs

| KPI | Definition | Where to read it | Target |
|---|---|---|---|
| Chapter funnel | users with `chapter_complete` (chapter 1, then 2) / users with `game_start` | Analytics > Events > chapter_complete (custom dimension `chapter`), or a funnel exploration | >= 60% finish chapter 1, >= 40% finish chapter 2 |
| Play time per chapter | median `play_s` on `chapter_complete`, by `chapter` | custom metric `play_s` | chapter 1: 15 to 40 min; chapter 2: 30 to 60 min |
| Blocking puzzles | for each puzzle, users with `puzzle_solved` for it / users who reached it (`puzzle_solved` sent for every event it needs; the optional e13 is excluded); and median `since_prev_s` | Analytics > Events > puzzle_solved (custom dimension `puzzle`), custom metric `since_prev_s` | no puzzle loses more than 20%; median < 10 min |
| Tutorial completion | users with `tutorial_complete` / users with `game_start` | Analytics > Events | >= 85% |
| D1 / D7 retention | % of new users back on day 1 / day 7 | Analytics > Reports > Retention | D1 >= 30%, D7 >= 10% |

## Technical KPIs

| KPI | Definition | Where to read it | Target |
|---|---|---|---|
| Crash-free users | % users without a fatal crash | Crashlytics > Dashboard | >= 99% |
| ANR rate | app not responding events | Crashlytics > Dashboard (filter ANR) | ~0 |
| Non-fatal errors | `reportError()` calls | Crashlytics > Non-fatals | low and stable |
| APK size | arm64 release APK size | docs/evidence/v*/REPORT.md | < 55 MB (Skia, ADR 0001) |
| Cold start | launch to home screen | evidence report (device check) | < 3 s |

## Events (from the PRD)

| Event | Params |
|---|---|
| game_start | - |
| tutorial_complete | play_s |
| puzzle_solved | puzzle (e01 … e20), chapter (1 or 2), play_s, since_prev_s |
| chapter_complete | chapter (1 or 2), play_s |

`src/telemetry/events.ts` still declares the events of the template game (`game_start {level}`, `game_over`): the
first task of the build phase replaces them with exactly this list, together with the template game screen that
uses them.

## Custom definitions to register in Analytics

Analytics > Admin > Custom definitions (free, up to 50 dimensions / 50 metrics), once the project exists:

| Name | Scope | Param | Type |
|---|---|---|---|
| puzzle | Event | puzzle | dimension |
| chapter | Event | chapter | dimension |
| play_s | Event | play_s | metric (seconds) |
| since_prev_s | Event | since_prev_s | metric (seconds) |

## How to check that events arrive

Not applicable while Firebase is deferred: `/verify-app` runs without `--telemetry` and the telemetry-delivery rows
(AC-08) are marked `DEFERRED (firebase)`. Once Firebase is connected:

1. Build with `firebase/google-services.json` present, accept the consent screen.
2. `adb shell setprop debug.firebase.analytics.app io.github.nhilaire.secretdulac` then open Analytics > DebugView.
3. The factory's `verify.mjs --telemetry` captures the `Logging event` lines from logcat as evidence.
Standard reports update within ~24 h; DebugView is real time.
