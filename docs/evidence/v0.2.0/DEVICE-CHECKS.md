# Device checks: v0.2.0

Checks that `verify.mjs` does not run, done on the emulator `Medium_Phone_API_36.0` (emulator-5554) against the APK
of the verified commit.

- Commit: `5dc5d62`
- APK: `dist/secret-du-lac-0.2.0-universal.apk`
- APK SHA-256: `5a3c3c6ed7dbe5764eb5812b068f3b47e274136779fd39a2e29fcfdca8a428df`

| Check | AC | Command | Result | Raw output |
|---|---|---|---|---|
| Launcher name in French and in English | AC-04 | `aapt2 dump badging <apk>` | PASS: `application-label:'Secret du Lac'`, `application-label-fr:'Secret du Lac'`, `application-label-en:'Secret du Lac'` | `raw/device-badging.txt` |
| Activity locked in landscape | AC-15 | `aapt2 dump xmltree <apk> --file AndroidManifest.xml` | PASS: `screenOrientation=0` (landscape) | `raw/device-manifest.txt` |
| Display in landscape while the game runs | AC-15 | `adb shell dumpsys window displays` | PASS: `cur=2400x1080`, `mCurrentRotation=ROTATION_90` | `raw/device-orientation.txt` |
| No vibration permission (no haptics, PRD non-functional) | - | `aapt2 dump badging <apk>` (uses-permission lines) | PASS: no `android.permission.VIBRATE`, no advertising ID permission | `raw/device-permissions.txt` |
| Process alive after the checks | AC-51 | `adb shell pidof io.github.nhilaire.secretdulac` | PASS: pid 6558 | `raw/device-pid.txt` |

Not checked here (proven at release on the user's phone): sound effects heard / silent, a new player finishes the
game in the target time, the chapters 2 to 4 phone test. Telemetry delivery is deferred with Firebase.

Note: the APK measured here is the universal one (135 MB, four ABIs). The PRD size target concerns the arm64
release APK, built by `/release-apk`.
