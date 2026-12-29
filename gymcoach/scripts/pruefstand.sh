#!/usr/bin/env bash
# Baut den Prüfstand (Android-Tests ohne WebView) ohne Gradle und startet ihn auf dem verbundenen Handy oder Emulator.
# Vorher: ./gradlew :app:assembleDebug und die Debug-APK installieren. Aufruf: scripts/pruefstand.sh [-e tls https://10.0.2.2:8443/]
set -euo pipefail
cd "$(dirname "$0")/../android"
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | tail -1); AJ=$(ls -d "$ANDROID_HOME"/platforms/*/android.jar | tail -1)
C=app/build/intermediates/javac/debug/compileDebugJavaWithJavac/classes
CAP=$(find ../node_modules/@capacitor/android/capacitor/build -name classes.jar -path '*ebug*' | head -1)
AX=$(find "$HOME/.gradle/caches" -name '*.jar' \( -path '*transform*' -o -path '*files-2.1*' \) \( -path '*appcompat*' -o -path '*activity*' -o -path '*fragment*' -o -path '*core-*' -o -path '*lifecycle*' -o -path '*savedstate*' \) | tr '\n' ':')
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir "$T/k"
javac -nowarn -encoding UTF-8 --release 17 -cp "$AJ:$C:$CAP:$AX" -d "$T/k" app/src/androidTest/java/de/gymcoach/privat/Pruefstand.java
cat > "$T/AndroidManifest.xml" <<'X'
<manifest xmlns:android="http://schemas.android.com/apk/res/android" package="de.gymcoach.privat.test"><uses-sdk android:minSdkVersion="28" android:targetSdkVersion="36"/><instrumentation android:name="de.gymcoach.privat.Pruefstand" android:targetPackage="de.gymcoach.privat"/><application/></manifest>
X
"$BT/d8" --min-api 28 --lib "$AJ" --classpath "$C" --output "$T" $(find "$T/k" -name '*.class')
"$BT/aapt2" link --manifest "$T/AndroidManifest.xml" -I "$AJ" -o "$T/t.apk"
(cd "$T" && zip -q t.apk classes.dex); "$BT/zipalign" -f 4 "$T/t.apk" "$T/test.apk"
"$BT/apksigner" sign --ks "$HOME/.android/debug.keystore" --ks-pass pass:android "$T/test.apk"
adb install -r -t "$T/test.apk"
[ "${1:-}" = --nur-bau ] || adb shell am instrument -w "$@" de.gymcoach.privat.test/de.gymcoach.privat.Pruefstand
