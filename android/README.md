# LinkShield BD — Android APK 📱

Real installable Android app for parents/elders: one tap on the home screen,
no browser, no zip, no Play Store account needed.

- **Download:** `LinkShield-BD.apk` from the GitHub Release / this folder.
- **Install:** tap the APK → Android asks "Allow install from this source?"
  once → Install. That permission is only for installing this file.
- **Auto-update:** the app loads the live LinkShield from GitHub Pages and
  checks the version in the background on every open/resume. A newer web
  release clears the cache and reloads automatically — no reinstall needed.
  Offline, the bundled copy inside the APK still works fully.
- **Signing:** debug-signed (free). It is not a Play Store release build;
  Android may show an "unknown app" notice — that is normal for direct APKs.
- **iPhone/iPad:** Apple does not allow installing APKs or sideloading like
  this. On iOS use Safari → Share → Add to Home Screen (the PWA install).

## Build it yourself
Needs JDK 17 + Android SDK build-tools 34 + platform android-34:

```bash
export JAVA_HOME=/path/to/jdk17 ANDROID_HOME=/path/to/android-sdk
./build-apk.sh   # produces LinkShield-BD.apk
```
