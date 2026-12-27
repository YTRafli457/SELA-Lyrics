# Sourced in CI only. Separate instrumentation package, never an app dependency or artifact.
mkdir "$work"/{probe,probe-dex,probe-input}
sample="$work/probe-input/lrc.eapk"
curl --retry 2 -fsSL --max-time 30 https://github.com/shub39/echo-lrclib-extension/releases/download/vb4a08d5/lrclib_lyrics-b4a08d5.eapk -o "$sample"
echo "80d32f56a7ccc6ac82d9b51b0272a53d81688096cf428a11b4816776f20655c1  $sample" | sha256sum -c -
# Only these tagged, checksum-verified fixtures are loaded by instrumentation.
music_fixture(){
  local target="$work/probe-input/$1.eapk"
  curl --retry 2 -fsSL --max-time 45 "$2" -o "$target"
  echo "$3  $target" | sha256sum -c -
  "$tools/aapt2" dump badging "$target" | head -1 || true
}
music_fixture spotify https://github.com/itsmechinmoy/echo-spotify-extension/releases/download/vce35dbf/sp-ce35dbf.eapk f1f8aed7fdf5c022c72d317420164659f82dd2f59c53f9fb468e122fbc81f6bf
music_fixture ytmusic https://github.com/Abhishek890/Eco-Youtube_Music/releases/download/vba0fa73/Youtube_music-ba0fa73.eapk a12efb320cbf09d33348699b14748a66ca614f360a3d6c2ea69de87c831ccdda
# The small test plug-in is never packaged with SELA. Its only audio is the CI WAV.
mkdir "$work/fixture-dex"
"$tools/d8" --min-api 29 --lib "$platform" --output "$work/fixture-dex" out/fixture/studio/rafli/probe/*.class
(cd "$work/fixture-dex" && zip -q "$work/probe-input/silence.eapk" classes.dex)
javac --release 8 -encoding UTF-8 -classpath "$platform:$work/classes:out/host/*" -d "$work/probe" test/Probe.java
"$tools/d8" --min-api 29 --lib "$platform" --classpath "$work/classes" --output "$work/probe-dex" "$work"/probe/studio/rafli/sela/android/*.class
"$tools/aapt2" link -I "$platform" -A "$work/probe-input" --manifest test/ProbeManifest.xml -o "$work/probe.apk"
(cd "$work/probe-dex" && zip -q "$work/probe.apk" classes.dex)
"$tools/zipalign" -f 4 "$work/probe.apk" "$work/qa.apk"
"$tools/apksigner" sign --ks "$work/test.p12" --ks-pass pass:android --out out/probe.apk "$work/qa.apk"
