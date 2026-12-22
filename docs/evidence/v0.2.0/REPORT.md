# Verification report: Secret du Lac v0.2.0

Overall: PASS
Commit: e2dff67
Date: 2026-12-22 10:13 UTC
Stack: expo
Target: emulator sdk_gphone64_x86_64, Android 16 (API 36, x86_64)
APK: secret-du-lac-0.2.0-universal.apk (135 MB)
SHA-256: db96e03844fa76694883eee56f8f2e83dca5211bfdd98c406000b6642b47a9f9

| # | Step | Result | Evidence |
|---|---|---|---|
| 1 | clean working tree | PASS | commit e2dff67 |
| 2 | typecheck | PASS | `tsc --noEmit` exit 0 |
| 3 | lint | PASS | `npm run lint` exit 0 |
| 4 | unit tests (Jest) | PASS | Tests:       344 passed, 344 total |
| 5 | expo-doctor | PASS | all checks passed |
| 6 | secrets & personal data scan | PASS | secret-scan (worktree): clean |
| 7 | release build | PASS | secret-du-lac-0.2.0-universal.apk, 135 MB, Firebase off |
| 8 | release signature | PASS | release signature valid; cert SHA-256 54da35e17c99b321... |
| 9 | install (adb) | PASS | Performing Streamed Install Success |
| 10 | launch, alive after 8 s, no fatal error | PASS | process alive, 0 fatal log lines |
| 11 | cold start time | PASS | median 2525 ms of 2800 / 2525 / 1465 ms after a warm-up launch (target < 3000 ms) |
| 12 | Maestro E2E flows | PASS | 5/5 flows passed, 39 screenshots in screens/ |
| 13 | no crash during e2e flows | PASS | 0 fatal log lines (crash buffer + errors, raw/logcat-e2e.txt) |

Screenshots: `screens/` (emulator only, no personal data). Raw logs: `raw/` (local, git-ignored).
