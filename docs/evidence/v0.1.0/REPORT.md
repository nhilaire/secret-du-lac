# Verification report: Secret du Lac v0.1.0

Overall: PASS
Commit: 80293d3
Date: 2026-12-19 21:00 UTC
Stack: expo
Target: emulator sdk_gphone64_x86_64, Android 16 (API 36, x86_64)
APK: secret-du-lac-0.1.0-universal.apk (134.4 MB)
SHA-256: 294f3f9021c63f9fde5fb2c662aeeea0065f4eefad91a4e5061dc3c7b37c713d

| # | Step | Result | Evidence |
|---|---|---|---|
| 1 | clean working tree | PASS | commit 80293d3 |
| 2 | typecheck | PASS | `tsc --noEmit` exit 0 |
| 3 | lint | PASS | `npm run lint` exit 0 |
| 4 | unit tests (Jest) | PASS | Tests:       200 passed, 200 total |
| 5 | expo-doctor | PASS | all checks passed |
| 6 | secrets & personal data scan | PASS | secret-scan (worktree): clean |
| 7 | release build | PASS | secret-du-lac-0.1.0-universal.apk, 134.4 MB, Firebase off |
| 8 | release signature | PASS | release signature valid; cert SHA-256 54da35e17c99b321... |
| 9 | install (adb) | PASS | Performing Streamed Install Success |
| 10 | launch, alive after 8 s, no fatal error | PASS | process alive, 0 fatal log lines |
| 11 | cold start time | PASS | median 1037 ms of 940 / 1037 / 1334 ms after a warm-up launch (target < 3000 ms) |
| 12 | Maestro E2E flows | PASS | 5/5 flows passed, 27 screenshots in screens/ |
| 13 | no crash during e2e flows | PASS | 0 fatal log lines (crash buffer + errors, raw/logcat-e2e.txt) |

Screenshots: `screens/` (emulator only, no personal data). Raw logs: `raw/` (local, git-ignored).
