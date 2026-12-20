#!/bin/bash
# Builds a real installable CatLink Guard APK (debug-signed, free, no Play Store).
# Needs JDK 17 + Android SDK build-tools 34 + platform android-34.
# Env: JAVA_HOME, ANDROID_HOME (or ANDROID_SDK_ROOT)
set -e
cd "$(dirname "$0")"
ROOT=..
SDK="${ANDROID_HOME:-$ANDROID_SDK_ROOT}"
BT="$SDK/build-tools/34.0.0"
ANDROID_JAR="$SDK/platforms/android-34/android.jar"
export PATH="$JAVA_HOME/bin:$PATH"
OUT=build; rm -rf "$OUT"; mkdir -p "$OUT/assets/icons" "$OUT/classes" "$OUT/dex" "$OUT/res"
# Bundle the current web app so the APK also works fully offline.
cp "$ROOT/index.html" "$ROOT/qr-decoder.js" "$ROOT/manifest.webmanifest" "$OUT/assets/"
# APK copy of app.js is minified (comments/blank lines stripped) to make copying harder.
python3 - "$ROOT/app.js" "$OUT/assets/app.js" <<'PYEOF2'
import re,sys
src=open(sys.argv[1],encoding='utf-8').read()
src=re.sub(r'/\*[\s\S]*?\*/','',src)
lines=[ln.rstrip() for ln in src.splitlines() if ln.strip() and not ln.strip().startswith('//')]
open(sys.argv[2],'w',encoding='utf-8').write("\n".join(lines))
PYEOF2
cp "$ROOT/icons/"*.png "$ROOT/icons/icon.svg" "$OUT/assets/icons/" 2>/dev/null || true
"$BT/aapt2" compile --dir app/src/main/res -o "$OUT/res.zip"
"$BT/aapt2" link -o "$OUT/unsigned.apk" -I "$ANDROID_JAR" --manifest app/src/main/AndroidManifest.xml \
  -A "$OUT/assets" --min-sdk-version 24 --target-sdk-version 34 \
  --version-code 240 --version-name 2.4.0 "$OUT/res.zip"
"$JAVA_HOME/bin/javac" -encoding UTF-8 -source 17 -target 17 -cp "$ANDROID_JAR" -d "$OUT/classes" \
  $(find app/src/main/java -name '*.java')
"$BT/d8" --release --lib "$ANDROID_JAR" --output "$OUT/dex" $(find "$OUT/classes" -name '*.class')
cd "$OUT" && zip -q -j unsigned.apk dex/classes.dex && cd ..
"$BT/zipalign" -f 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"
if [ ! -f debug.keystore ]; then
  "$JAVA_HOME/bin/keytool" -genkeypair -keystore debug.keystore -storepass android -keypass android \
    -alias linkshield -keyalg RSA -keysize 2048 -validity 10000 \
    -dname "CN=CatLink Guard, O=Abu Sufian, C=BD"
fi
"$BT/apksigner" sign --ks debug.keystore --ks-pass pass:android --key-pass pass:android \
  --out LinkShield-BD.apk "$OUT/aligned.apk"
"$BT/apksigner" verify --print-certs LinkShield-BD.apk
ls -lh LinkShield-BD.apk
