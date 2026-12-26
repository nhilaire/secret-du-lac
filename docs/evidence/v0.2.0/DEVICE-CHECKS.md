# Device checks: v0.2.0

Checks that `verify.mjs` does not run, done on the emulator `Medium_Phone_API_36.0` (emulator-5554) against the APK
of the verified commit.

- Commit: `9dd642f`
- APK: `dist/secret-du-lac-0.2.0-universal.apk`
- APK SHA-256: `85c90e89de84b0be789fa02f6105e4a613a40ae4e83b73c1d9f0a9fad99c7259`

| Check | AC | Command | Result | Raw output |
|---|---|---|---|---|
| Launcher name in French and in English | AC-04 | `aapt2 dump badging <apk>` | PASS: `application-label:'Secret du Lac'`, `application-label-fr:'Secret du Lac'`, `application-label-en:'Secret du Lac'` | `raw/device-badging.txt` |
| Activity locked in landscape | AC-15 | `aapt2 dump xmltree <apk> --file AndroidManifest.xml` | PASS: `screenOrientation=0` (landscape) | `raw/device-manifest.txt` |
| Display in landscape while the game runs | AC-15 | `adb shell dumpsys window displays` | PASS: `cur=2400x1080`, `mCurrentRotation=ROTATION_90` | `raw/device-orientation.txt` |
| No vibration permission (no haptics, PRD non-functional) | - | `aapt2 dump badging <apk>` (uses-permission lines) | PASS: no `android.permission.VIBRATE`, no advertising ID permission | `raw/device-permissions.txt` |
| Cold start, measured again after the flows (REPORT step 11: median 955 ms, PASS) | AC-51 | `adb shell am start -S -W -n <package>/.MainActivity`, 5 runs | PASS: `LaunchState: COLD`, `TotalTime` 3862 / 850 / 867 / 609 / 691 ms (median 850 ms, target < 3000 ms; the first run, right after the idle emulator woke up, is above the target), same installed APK (`lastUpdateTime=2026-12-26 17:15:25`, this verification) | `raw/device-coldstart.txt` |
| Process alive after the checks | AC-51 | `adb shell pidof io.github.nhilaire.secretdulac` | PASS: pid 15723 | `raw/device-pid.txt` |

Not checked here (proven at release on the user's phone): sound effects heard / silent, a new player finishes the
game in the target time, the chapters 2 to 4 phone test. Telemetry delivery is deferred with Firebase.

Note: the APK measured here is the universal one (135 MB, four ABIs). The PRD size target concerns the arm64
release APK, built by `/release-apk`.
