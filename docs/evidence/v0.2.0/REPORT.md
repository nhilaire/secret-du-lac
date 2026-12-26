# Verification report: Secret du Lac v0.2.0

Overall: PASS
Commit: 9dd642f
Date: 2026-12-26 18:33 UTC
Stack: expo
Target: emulator sdk_gphone64_x86_64, Android 16 (API 36, x86_64)
APK: secret-du-lac-0.2.0-universal.apk (135.1 MB)
SHA-256: 85c90e89de84b0be789fa02f6105e4a613a40ae4e83b73c1d9f0a9fad99c7259

| # | Step | Result | Evidence |
|---|---|---|---|
| 1 | clean working tree | PASS | commit 9dd642f |
| 2 | typecheck | PASS | `tsc --noEmit` exit 0 |
| 3 | lint | PASS | `npm run lint` exit 0 |
| 4 | unit tests (Jest) | PASS | Tests:       369 passed, 369 total |
| 5 | expo-doctor | PASS | all checks passed |
| 6 | secrets & personal data scan | PASS | secret-scan (worktree): clean |
| 7 | release build | PASS | secret-du-lac-0.2.0-universal.apk, 135.1 MB, Firebase off |
| 8 | release signature | PASS | release signature valid; cert SHA-256 54da35e17c99b321... |
| 9 | install (adb) | PASS | Performing Streamed Install Success |
| 10 | launch, alive after 8 s, no fatal error | PASS | process alive, 0 fatal log lines |
| 11 | cold start time | PASS | median 955 ms of 955 / 943 / 1138 ms after a warm-up launch (target < 3000 ms) |
| 12 | Maestro E2E flows | PASS | 5/5 flows passed, 40 screenshots in screens/ |
| 13 | no crash during e2e flows | PASS | 0 fatal log lines (crash buffer + errors, raw/logcat-e2e.txt) |

Screenshots: `screens/` (emulator only, no personal data). Raw logs: `raw/` (local, git-ignored).
