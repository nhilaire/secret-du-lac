# Verification report: Secret du Lac v0.2.1

Overall: PASS
Commit: 7222bb3
Date: 2027-01-01 21:07 UTC
Stack: expo
Target: emulator sdk_gphone64_x86_64, Android 16 (API 36, x86_64)
APK: secret-du-lac-0.2.1-universal.apk (135.1 MB)
SHA-256: cb28f414254eda514e0879372aa137e3223f77e80fbf4720d1c77f6f91235cc8

| # | Step | Result | Evidence |
|---|---|---|---|
| 1 | clean working tree | PASS | commit 7222bb3 |
| 2 | typecheck | PASS | `tsc --noEmit` exit 0 (kept from the run of 2026-12-27 18:53 UTC on this commit) |
| 3 | lint | PASS | `npm run lint` exit 0 (kept from the run of 2026-12-27 18:53 UTC on this commit) |
| 4 | unit tests (Jest) | PASS | Tests:       370 passed, 370 total (kept from the run of 2026-12-27 19:10 UTC on this commit) |
| 5 | expo-doctor | PASS | all checks passed (kept from the run of 2026-12-27 19:11 UTC on this commit) |
| 6 | secrets & personal data scan | PASS | secret-scan (worktree): clean |
| 7 | release build | PASS | secret-du-lac-0.2.1-universal.apk, 135.1 MB, Firebase off (kept from the stopped run of this commit, same SHA-256) |
| 8 | release signature | PASS | release signature valid; cert SHA-256 54da35e17c99b321... |
| 9 | install (adb) | PASS | Performing Streamed Install Success |
| 10 | launch, alive after 8 s, no fatal error | PASS | process alive, 0 fatal log lines |
| 11 | cold start time | WARN | median 3723 ms of 4722 / 3723 / 2979 ms after a warm-up launch (target < 3000 ms) |
| 12 | Maestro E2E flows | PASS | 5/5 flows passed, 39 screenshots in screens/ |
| 13 | no crash during e2e flows | PASS | 0 fatal log lines (crash buffer + errors, raw/logcat-e2e.txt) |

Screenshots: `screens/` (emulator only, no personal data). Raw logs: `raw/` (local, git-ignored).
