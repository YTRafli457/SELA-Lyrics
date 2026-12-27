# Sourced in CI only. Separate instrumentation package, never an app dependency or artifact.
mkdir "$work"/{probe,probe-dex,probe-input}
sample="$work/probe-input/lrc.eapk"
curl --retry 2 -fsSL --max-time 30 https://github.com/shub39/echo-lrclib-extension/releases/download/vb4a08d5/lrclib_lyrics-b4a08d5.eapk -o "$sample"
echo "80d32f56a7ccc6ac82d9b51b0272a53d81688096cf428a11b4816776f20655c1  $sample" | sha256sum -c -
"$tools/aapt2" dump badging "$sample" | head -15 || true
javac --release 8 -encoding UTF-8 -classpath "$platform:$work/classes" -d "$work/probe" test/Probe.java
"$tools/d8" --min-api 29 --lib "$platform" --classpath "$work/classes" --output "$work/probe-dex" "$work"/probe/studio/rafli/sela/android/*.class
"$tools/aapt2" link -I "$platform" -A "$work/probe-input" --manifest test/ProbeManifest.xml -o "$work/probe.apk"
(cd "$work/probe-dex" && zip -q "$work/probe.apk" classes.dex)
"$tools/zipalign" -f 4 "$work/probe.apk" "$work/qa.apk"
"$tools/apksigner" sign --ks "$work/test.p12" --ks-pass pass:android --out out/probe.apk "$work/qa.apk"
