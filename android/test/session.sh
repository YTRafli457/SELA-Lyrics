#!/usr/bin/env bash
# Only on a fresh CI emulator. Never change notification grants on a user's device.
set -euo pipefail
[[ "${GITHUB_ACTIONS:-}" == true && "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" == 1 ]]
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
tools="$ANDROID_HOME/build-tools/35.0.0"
platform="$ANDROID_HOME/platforms/android-35/android.jar"
javac --release 8 -classpath "$platform" -d "$work" android/test/FakePlayer.java
"$tools/d8" --min-api 29 --lib "$platform" --output "$work" "$work"/studio/rafli/fixture/*.class
"$tools/aapt2" link -I "$platform" --manifest android/test/AndroidManifest.xml -o "$work/player.apk"
(cd "$work" && zip -q player.apk classes.dex)
keytool -genkeypair -alias test -keystore "$work/fixture.p12" -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 7 -dname "CN=Fixture"
"$tools/apksigner" sign --ks "$work/fixture.p12" --ks-pass pass:android "$work/player.apk"
adb install --no-incremental "$work/player.apk"
adb shell pm grant studio.rafli.fixture android.permission.RECORD_AUDIO
app=studio.rafli.sela.android.stream
adb shell cmd notification allow_listener "$app/studio.rafli.sela.android.MediaAccess"
adb shell am start -W -n studio.rafli.fixture/.FakePlayer
sleep 2
adb shell am force-stop "$app"
adb shell am start -W -n "$app/studio.rafli.sela.android.MainActivity"
sleep 8
adb exec-out screencap -p > checks/session.png
adb shell dumpsys activity top > checks/session.txt
grep -q android.webkit.WebView checks/session.txt || adb shell dumpsys activity activities | grep -F "$app/" > /dev/null
adb shell dumpsys media_session | grep -F studio.rafli.fixture > /dev/null
adb shell input tap 950 250
sleep 1
adb exec-out screencap -p > checks/live-settings.png
