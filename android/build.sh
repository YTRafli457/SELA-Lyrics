#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
sdk=${ANDROID_HOME:?Set ANDROID_HOME first}
tools="$sdk/build-tools/35.0.0"
platform="$sdk/platforms/android-35/android.jar"
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
mkdir -p "$work"/{res/drawable-nodpi,assets,classes,dex} out
cp ../src-tauri/icons/icon.png "$work/res/drawable-nodpi/sela.png"
cp -R ../ui/fonts ../ui/{timing,sync,design}.js ../ui/mark.svg assets/* "$work/assets/"
# Share the desktop color functions without loading the desktop DOM controllers.
sed '/^if(typeof window/,$d' ../ui/focus.js > "$work/assets/palette.js"
grep -q 'return {palette,average,lum}' "$work/assets/palette.js"
cp ../LICENSE "$work/assets/LICENSE"
case "${1:-full}" in
  stage) manifest=stage/AndroidManifest.xml; sources=(stage/*.java); output=SELA-Lyrics-Player-0.7.0-Alpha ;;
  full) manifest=AndroidManifest.xml; sources=(src/MediaAccess.java full/*.java); output=SELA-Lyrics-Android-0.7.0-Alpha ;;
  *) echo 'Use stage or full' >&2; exit 2 ;;
esac
javac -encoding UTF-8 --release 8 -classpath "$platform:out/host/*" -d "$work/classes" player/*.java src/{MainActivity,SessionClock,Artwork}.java "${sources[@]}"
"$tools/d8" --min-api 29 --lib "$platform" --output "$work/dex" out/host/*.jar "$work"/classes/studio/rafli/sela/android/*.class
"$tools/aapt2" compile --dir "$work/res" -o "$work/res.zip"
"$tools/aapt2" link -I "$platform" -A "$work/assets" --manifest "$manifest" --version-code 10 --version-name 0.7.0-alpha "$work/res.zip" -o "$work/raw.apk"
apk="$PWD/out/$output.apk"
(cd "$work/dex" && zip -q "$work/raw.apk" classes*.dex)
"$tools/zipalign" -f 4 "$work/raw.apk" "$work/aligned.apk"
# This disposable debug key is only for testing, never for a store release.
keytool -genkeypair -alias test -keystore "$work/test.p12" -storepass android -keypass android -keyalg RSA -keysize 2048 -validity 365 -dname "CN=SELA Android Test"
"$tools/apksigner" sign --ks "$work/test.p12" --ks-pass pass:android --out "$apk" "$work/aligned.apk"
"$tools/apksigner" verify --verbose "$apk"
if [[ $output == SELA-Lyrics-Player-* ]]; then
  "$tools/aapt2" dump xmltree --file AndroidManifest.xml "$apk" > "$work/manifest"
  cat "$work/manifest"
  grep -q 'android.permission.INTERNET' "$work/manifest"
  [[ $(grep -c 'E: uses-permission' "$work/manifest") = 3 ]]
  if grep -Ei 'NOTIFICATION_LISTENER|READ_SMS|RECEIVE_SMS|ACCESSIBILITY' "$work/manifest"; then exit 1; fi
  if unzip -p "$apk" 'classes*.dex' | strings | grep -iE 'NotificationListenerService|MediaAccess;|MediaSessionManager'; then exit 1; fi
else
  "$tools/aapt2" dump xmltree --file AndroidManifest.xml "$apk" > "$work/manifest"
  grep -F 'android.permission.BIND_NOTIFICATION_LISTENER_SERVICE' "$work/manifest"
  grep -F 'android.service.notification.NotificationListenerService' "$work/manifest"
  [[ $(grep -c 'E: uses-permission' "$work/manifest") = 3 ]]
  grep -F 'android.permission.INTERNET' "$work/manifest"
fi
sha256sum "$apk"
if [[ $output == SELA-Lyrics-Android-* && "${GITHUB_ACTIONS:-}" == true ]]; then
  source test/build-probe.sh
fi
