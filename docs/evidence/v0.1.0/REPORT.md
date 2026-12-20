# Verification report: Secret du Lac v0.1.0

Overall: PASS
Commit: 56451fc
Date: 2026-12-20 16:58 UTC
Stack: expo
Target: emulator sdk_gphone64_x86_64, Android 16 (API 36, x86_64)
APK: secret-du-lac-0.1.0-universal.apk (134.5 MB)
SHA-256: 814f1c2551e417d11831e65a3ee9bcb77e9f46624e19cede9337ecadbab4c604

| # | Step | Result | Evidence |
|---|---|---|---|
| 1 | clean working tree | PASS | commit 56451fc |
| 2 | typecheck | PASS | `tsc --noEmit` exit 0 |
| 3 | lint | PASS | `npm run lint` exit 0 |
| 4 | unit tests (Jest) | PASS | Tests:       222 passed, 222 total |
| 5 | expo-doctor | PASS | all checks passed |
| 6 | secrets & personal data scan | PASS | secret-scan (worktree): clean |
| 7 | release build | PASS | secret-du-lac-0.1.0-universal.apk, 134.5 MB, Firebase off |
| 8 | release signature | PASS | release signature valid; cert SHA-256 54da35e17c99b321... |
| 9 | install (adb) | PASS | Performing Streamed Install Success |
| 10 | launch, alive after 8 s, no fatal error | PASS | process alive, 0 fatal log lines |
| 11 | cold start time | PASS | median 1440 ms of 1635 / 1440 / 964 ms after a warm-up launch (target < 3000 ms) |
| 12 | Maestro E2E flows | PASS | 5/5 flows passed, 27 screenshots in screens/ |
| 13 | no crash during e2e flows | PASS | 0 fatal log lines (crash buffer + errors, raw/logcat-e2e.txt) |

Screenshots: `screens/` (emulator only, no personal data). Raw logs: `raw/` (local, git-ignored).
