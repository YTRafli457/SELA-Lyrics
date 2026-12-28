#!/usr/bin/env bash
set -euo pipefail
mkdir -p checks
app=studio.rafli.sela.android.stream.player
main="$app/studio.rafli.sela.android.MainActivity"
adb install --no-incremental android/out/SELA-Lyrics-Player-*.apk
adb shell am start -W -n "$main"
sleep 10
adb exec-out screencap -p > checks/boot.png
adb logcat -d -s chromium:E AndroidRuntime:E > checks/boot-log.txt
# Check the native view tree directly. A separate uiautomator dump process
# sometimes crashes on accessibility teardown on this emulator image.
for round in 1 2 3 4 5; do
  adb shell dumpsys activity top > checks/start.txt
  if grep -q android.webkit.WebView checks/start.txt; then break; fi
  sleep 3
done
adb exec-out screencap -p > checks/start.png
# Pixel 5 emulator, 1080 x 2340. WebView is a single node on headless Android.
grep -q 'android.webkit.WebView' checks/start.txt || adb shell dumpsys activity activities | grep -F "$app/" > /dev/null
adb shell input tap 460 1530
sleep 2
adb exec-out screencap -p > checks/demo.png
adb shell input tap 610 224
sleep 1
adb exec-out screencap -p > checks/video.png
adb shell input tap 950 218
sleep 1
adb exec-out screencap -p > checks/prefs.png
adb shell input keyevent 4
sleep 1
adb shell settings put system accelerometer_rotation 0
adb shell settings put system user_rotation 1
sleep 3
adb exec-out screencap -p > checks/landscape.png
adb shell input tap 2070 140
sleep 1
adb exec-out screencap -p > checks/landscape-settings.png
adb shell settings put system user_rotation 0
adb shell wm size 1600x2400
adb shell wm density 280
sleep 4
# Forcing a new display density can recreate the process. Open the demo on that display.
adb shell am force-stop "$app"
adb shell am start -W -n "$main"
sleep 7
adb exec-out screencap -p > checks/tablet-home.png
adb shell input tap 1170 430
sleep 2
adb exec-out screencap -p > checks/tablet.png
adb shell settings put system user_rotation 1
sleep 3
adb exec-out screencap -p > checks/tablet-wide.png
adb shell input tap 2255 116
sleep 2
adb exec-out screencap -p > checks/tablet-settings.png
adb shell settings put system user_rotation 0
adb shell wm size reset
adb shell wm density reset
sleep 3
adb shell am force-stop "$app"
adb shell am start -W -n "$main"
sleep 7
adb shell am broadcast -a com.spotify.music.metadatachanged -p "$app" --es track 'Langit' --es artist 'Studio' --ei length 187
adb shell am broadcast -a com.spotify.music.playbackstatechanged -p "$app" --ez playing true --ei playbackPosition 12000
sleep 2
adb exec-out screencap -p > checks/broadcast.png
adb shell am broadcast -a com.spotify.music.playbackstatechanged -p "$app" --ez playing false --ei playbackPosition 56000
sleep 2
adb exec-out screencap -p > checks/paused.png
adb shell dumpsys activity activities | grep -F "$app/" > /dev/null
adb logcat -d -s chromium:E AndroidRuntime:E > checks/diagnostics.txt
if grep -E 'Uncaught|FATAL EXCEPTION' checks/diagnostics.txt; then exit 1; fi
adb install --no-incremental android/out/SELA-Lyrics-Android-*.apk
bash -x android/test/session.sh
[[ "${GITHUB_ACTIONS:-}" == true && "$(adb shell getprop ro.kernel.qemu | tr -d '\r')" == 1 ]]
adb shell am force-stop studio.rafli.sela.android.stream
adb install --no-incremental android/out/probe.apk
adb shell am instrument -w -e revision "$GITHUB_SHA" studio.rafli.sela.test/studio.rafli.sela.android.Probe | tee checks/qa.log
adb logcat -d -s SelaProbe:I | tee checks/signal.log
adb shell dumpsys media.audio_flinger > checks/mixer.log
for f in playing library stream remote sound; do
  adb pull /sdcard/Android/data/studio.rafli.sela.android.stream/files/$f.png checks/ || true
done
adb logcat -d -s chromium:E AndroidRuntime:E > checks/after-test.log
cat checks/after-test.log
if grep -E 'Uncaught|FATAL EXCEPTION' checks/after-test.log; then exit 1; fi
grep -q PLAYER_OK checks/qa.log
grep -q 'search SIGNAL_OK' checks/signal.log
grep -q 'link SIGNAL_OK' checks/signal.log
grep -q 'resume SIGNAL_OK' checks/signal.log
