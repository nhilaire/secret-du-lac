# Device checks: v0.2.0

Checks that `verify.mjs` does not run, done on the emulator `Medium_Phone_API_36.0` (emulator-5554) against the APK
of the verified commit.

- Commit: `2dbb435`
- APK: `dist/secret-du-lac-0.2.0-universal.apk`
- APK SHA-256: `f45bce54b5135fbb50efaced4c8fa31455840e58d1106367806ed3c4d668f656`

| Check | AC | Command | Result | Raw output |
|---|---|---|---|---|
| Launcher name in French and in English | AC-04 | `aapt2 dump badging <apk>` | PASS: `application-label:'Secret du Lac'`, `application-label-fr:'Secret du Lac'`, `application-label-en:'Secret du Lac'` | `raw/device-badging.txt` |
| Activity locked in landscape | AC-15 | `aapt2 dump xmltree <apk> --file AndroidManifest.xml` | PASS: `screenOrientation=0` (landscape) | `raw/device-manifest.txt` |
| Display in landscape while the game runs | AC-15 | `adb shell dumpsys window displays` | PASS: `cur=2400x1080`, `mCurrentRotation=ROTATION_90` | `raw/device-orientation.txt` |
| No vibration permission (no haptics, PRD non-functional) | - | `aapt2 dump badging <apk>` (uses-permission lines) | PASS: no `android.permission.VIBRATE`, no advertising ID permission | `raw/device-permissions.txt` |
| Cold start, measured again once the machine was idle (the measure of REPORT step 11, taken right after the install and the build, gave a median of 7137 ms: WARN) | AC-51 | `adb shell am start -S -W -n <package>/.MainActivity`, 5 runs | PASS: `LaunchState: COLD`, `TotalTime` 525 / 523 / 529 / 530 / 529 ms (median 529 ms, target < 3000 ms), same installed APK (`lastUpdateTime` of this verification) | `raw/device-coldstart.txt` |
| Process alive after the checks | AC-51 | `adb shell pidof io.github.nhilaire.secretdulac` | PASS: pid 6669 | `raw/device-pid.txt` |

Not checked here (proven at release on the user's phone): sound effects heard / silent, a new player finishes the
game in the target time, the chapters 2 to 4 phone test. Telemetry delivery is deferred with Firebase.

Note: the APK measured here is the universal one (135 MB, four ABIs). The PRD size target concerns the arm64
release APK, built by `/release-apk`.
