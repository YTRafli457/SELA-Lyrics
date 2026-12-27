# SELA Lyrics · Android 0.6.2 Alpha

Versi uji Android 10 ke atas dengan Android System WebView terkini. Putar lagu di perangkat dengan lirik dan poster atau ikuti pemutar eksternal yang kompatibel. Mode Video satu layar menampilkan tipografi bergerak secara langsung. Aplikasi ini tidak merekam video, mengambil audio, atau menjalankan equalizer.

## Kualitas audio 0.6.2

Sumber ekstensi dibaca melalui jendela memori 128 KiB. Batas persiapan 16 detik per sumber. Bila semua gagal, pesan merangkum jenis kegagalan tanpa alamat atau kredensial.

Di pemutar besar, ketuk nama format di atas sampul atau buka **••• → Kualitas audio**. Pilih sumber yang tersedia untuk lagu ini. SELA memprioritaskan WebM sekitar 70 kbps, kemudian M4A sekitar 128 kbps jika tersedia. Saat persiapan gagal atau posisi pemutaran tidak bergerak selama sekitar 10 detik, SELA mencoba sumber lain. Perubahan kualitas bersifat per lagu. Jika ekstensi tidak mengirim sumber yang sesuai, menu tidak tersedia.

Uji emulator memakai enam detik audio senyap stereo 48 kHz yang dihasilkan dengan FFmpeg (libopus dan AAC) dan satu sumber sengaja tidak valid untuk menguji peralihan otomatis. Pengujian ini tidak mengukur ketersediaan lagu dari layanan.

## Memulai

- **SELA Player · 0.6.2** cocok untuk mencoba koleksi lokal tanpa akses notifikasi. Paket `studio.rafli.sela.android.quality062.player` bisa dipasang berdampingan dengan edisi lama. Siaran opsional Spotify hanya bekerja jika tersedia di perangkat.
- **SELA Lyrics · 0.6.2** (edisi lengkap) juga dapat mengikuti sesi media Android dengan persetujuan pengguna. Akses sesi eksternal tidak diperlukan untuk memutar file lokal.
- Buka **Tambah lagu** atau **+** untuk memilih beberapa file audio atau satu folder melalui pemilih sistem. Pilih folder untuk memasangkan, misalnya, `Malam.mp3` dengan `Malam.lrc` di lokasi yang sama. Lirik lokal yang terbaca diutamakan. Pilih **Lirik → Buka .lrc** jika ingin memasangkan file lain selama pemutaran.
- Ketuk judul untuk mulai. Geser waktu, acak antrean, ulangi semua atau satu lagu, atau buka **•••** untuk antrean, playlist dan timer tidur. Tekan logo atau tombol Kembali untuk membuka koleksi sambil mendengarkan lewat pemutar mini.
- **Cari** mencocokkan judul, artis, dan album lokal. **Koleksi** memuat lagu, favorit, riwayat dan playlist. Gunakan **•••** di samping lagu untuk mengaturnya. Hapus dari koleksi tidak menghapus berkas asli.
- Maksimal 300 lagu per impor dan 1.200 entri di koleksi. Pemindaian dibatasi hingga delapan tingkat subfolder dan 120 folder. Dukungan format mengikuti dekoder Android. Tidak ada izin baca seluruh penyimpanan. SELA menyimpan akses baca yang diberikan, metadata dan miniatur sampul di perangkat. Jika file dipindah atau akses dicabut, hapus entri terkait lalu pilih kembali filenya.

## Putar di dalam SELA

1. Pilih **Ekstensi → Impor .eapk** lalu pilih berkas dari penyimpanan HP. Kamu bisa langsung memilih **Offline** jika ingin mendengarkan file lokal saja.
2. Tinjau sumber dan versinya, kemudian pilih **Impor dan aktifkan**. Buka tab sumber di **Beranda**, atau ketik judul dan artis di **Cari**. Rekomendasi, sampul dan hasil pencarian bergantung pada respons ekstensi. Koneksi internet diperlukan untuk katalog daring.
3. Ketuk lagu untuk mulai memutar. Pemutar mini tetap terlihat saat kamu menjelajah. Ketuk judul di pemutar mini untuk membuka sampul besar dengan kontrol putar/jeda, geser waktu, acak, ulang, favorit, **Selanjutnya**, **Lirik**, dan **Info**.
4. Pilih **+** di pemutar besar atau **••• → Tambahkan ke playlist** di hasil pencarian. Buka **Koleksi → Playlist** untuk mendengarkan lagi. Album atau playlist yang berhasil dimuat dapat disimpan sebagai playlist lokal, hingga 300 entri yang tampil. SELA menyimpan referensi dan metadata di HP. Audio daring tetap memerlukan sumber yang aktif saat diputar.
5. Jika sumber tidak tersedia, SELA menampilkan pesan di aplikasi. Ketukan lagu dan pencarian tidak membuka situs, browser atau pemutar eksternal. Untuk mendengarkan sesi aplikasi lain, pilih sendiri **Offline → Ikuti pemutar**.

### Berkas yang dikenali

| Sumber | Fungsi | Versi uji |
| --- | --- | --- |
| YouTube Music | Katalog, album, playlist dan audio HTTPS yang tersedia melalui antarmuka standar ekstensi | [Youtube_music-ba0fa73.eapk](https://github.com/Abhishek890/Eco-Youtube_Music/releases/tag/vba0fa73) |
| Spotify | Katalog jika tersedia dan pemutaran dari file koleksi HP dengan judul, artis dan durasi yang cocok | [sp-ce35dbf.eapk](https://github.com/itsmechinmoy/echo-spotify-extension/releases/tag/vce35dbf) |
| LRCLIB | Pencarian lirik bertanda waktu saat diaktifkan | [lrclib_lyrics-b4a08d5.eapk](https://github.com/shub39/echo-lrclib-extension/releases/tag/vb4a08d5) |

Versi ini belum memuat login layanan, pemutaran streaming Spotify, dukungan DRM, atau semua varian klien Echo. Gunakan media yang berhak kamu putar. Katalog dapat berbeda per wilayah, akun atau perubahan layanan. Tab YouTube Music menerima tautan lagu dan playlist yang dikenali serta pencarian berdasarkan judul. Kecocokan sumber audio dan dukungan format mengikuti ekstensi dan dekoder perangkat.

### Izin dan privasi

- Paket ekstensi didapatkan terpisah. SELA memeriksa arsip hingga 20 MiB, nama paket dan SHA-256 yang dikunci di `player/ExtensionInfo.java`. Berkas yang berbeda ditolak. Setelah persetujuan, salinan privat hanya-baca diverifikasi kembali sebelum pemuatan melalui `DexClassLoader`. Kode luar dapat menggunakan izin SELA dan mengirim permintaan internet. Pilih sumber tepercaya dan gunakan varian Player bila tidak memerlukan akses notifikasi.
- Pilih **Ekstensi → ••• → Lepas ekstensi** untuk menghapus salinan aktif dan pengaturannya. Referensi di koleksi tetap ada. Tutup aplikasi sepenuhnya untuk menghentikan kode ekstensi yang sudah dimuat.
- Android System WebView hanya menggambar antarmuka lokal yang dikemas di APK, dengan akses jaringan halaman dimatikan. Katalog diambil di luar antarmuka. Layanan pemutar Android mengendalikan audio, antrean dan pemutaran latar belakang. Pemutar hanya menerima sumber HTTPS yang sesuai tanpa dekripsi. URL stream dan header tidak diteruskan ke antarmuka. Sampul di-cache di perangkat.
- Filter domain sederhana berlaku pada permintaan audio dan sampul yang ditangani SELA. Filter tidak mengendalikan koneksi internal ekstensi atau iklan yang disatukan dengan audio oleh penyedia.

### Audio pribadi

- **Ekstensi → Tautan audio** menerima HTTPS langsung ke berkas milikmu dengan ekstensi MP3, M4A, AAC, FLAC, WAV, OGG atau Opus. Isi judul dan artis untuk membantu pencarian lirik. **Simpan dan putar** menyimpan referensi di koleksi dan mulai memutar lewat pemutar internal. URL tersimpan di ruang aplikasi pada perangkat. Jangan memasukkan kredensial atau kunci privat.
- Gunakan tautan berkas tanpa login, parameter, fragmen atau port khusus. Halaman berbagi, daftar putar web dan tautan layanan streaming tidak dapat dijadikan berkas audio langsung. Koneksi, dekoder dan dukungan geser waktu bergantung pada server dan perangkat. Hapus dari koleksi untuk membuang tautan.
- **Ekstensi → Cloud** membuka pemilih dokumen Android dengan penyedia daring yang tersedia di HP. Penyedia perlu mendukung akses baca berkelanjutan dan format audio yang kompatibel. Penyedia bisa menyimpan salinan lokal untuk membuka file.

## Menghubungkan pemutar

APK SELA-Lyrics-Android-0.6.2-Alpha.apk menggunakan sesi media Android seperti versi 0.1. Pilih **Ikuti pemutar** di beranda dan tinjau penjelasan izin. Aktifkan pencarian LRCLIB jika diinginkan, lalu berikan akses notifikasi ke SELA Lyrics melalui pengaturan Android. Akses ini luas dan bisa dicabut. Aplikasi hanya menggunakan sesi media dan tidak mengolah pesan. Pemutar yang sedang berjalan diprioritaskan, dengan Spotify diutamakan saat ada beberapa sesi aktif. Sampul mengikuti metadata yang tersedia.

Biarkan Play Protect aktif. Jika diblokir, batalkan pemasangan. Kedua APK adalah percobaan terpisah dari 0.4, 0.5 dan 0.6. Edisi lengkap memakai paket `studio.rafli.sela.android.quality062`. Data dan izin versi terdahulu tidak ikut dipindah. Kunci sementara hanya untuk pengujian.

Font Default mengikuti Windows untuk Brat Paper, Mono dan Stack menggunakan Arial 400 atau sans-serif bawaan jika Arial tidak tersedia. Pilihan font manual diutamakan.

## Mengikuti musik

- **Demo** menampilkan teks contoh tanpa suara. Ketuk Video untuk berganti antara tiga baris dan satu layar. Ikon perluas menyembunyikan kontrol. Ketuk area lirik atau tekan Kembali untuk memunculkannya.
- **Khusus varian stage** — Spotify bisa mengirim judul serta posisi lewat [Device Broadcast Status](https://developer.spotify.com/business/documentation/android/tutorials/android-media-notifications) jika fitur tersebut tersedia dan diaktifkan. Aplikasi lain di perangkat juga bisa menerima siaran ini. Buka SELA Lyrics, putar lagu baru di Spotify lalu kembali. Coba jeda dan lanjutkan bila posisi tertinggal. SELA Lyrics tidak mengendalikan pemutar.
- **Lirik** menyediakan pencarian opsional di LRCLIB. Saat aktif, judul dan artis dikirim ke LRCLIB. Hasil bergantung pada katalog dan kecocokan lagu. Geser waktu lirik hingga dua detik ke kiri atau kanan. Ketuk angkanya untuk mengembalikan ke nol.
- **Buka .lrc** menerima UTF-8 dengan timestamp, maksimal 256 KiB. Saat ada lagu, file mengikuti posisi lagu sampai berganti. Gunakan **Buka .lrc dengan timer sendiri** atau buka file dari beranda untuk memulai, menjeda, atau menggeser lirik sendiri. Timer tetap berjalan saat berpindah aplikasi selama proses masih hidup. Timer tidak mendeteksi jeda pemutar lain.
- Varian Player (stage) tidak meminta akses membaca notifikasi. Sesi otomatis Echo dan YouTube Music tersedia di kode varian lengkap yang terpisah.

## Tampilan dan poster

- **Tampilan** mengatur mode, font, ukuran, kecepatan gerakan, pengurangan gerak dan gema vokal. Teks dalam kurung yang terdeteksi sebagai vokal latar muncul di belakang lirik utama.
- **Efek** menyediakan 15 pilihan. **Latar** berisi empat latar klasik termasuk Hujan, delapan gaya Video, 12 pastel, dan sembilan Brat. Tiap koleksi berganti sesuai urutan pilihan dan nomor baris. Kosongkan efek untuk teks polos. Pengurangan gerak menahan latar pertama, menghentikan gerakan dekoratif, dan tetap mengikuti waktu lirik.
- Ketuk poster atau pilih tab **Poster** di Pengaturan. Panel ini menawarkan ukuran mini atau besar, opsi mati dan warna latar dari gambar. Pencarian sampul daring nonaktif pada awalnya. Jika diaktifkan dan ID lagu diterima, aplikasi meminta [thumbnail oEmbed](https://developer.spotify.com/documentation/embeds/reference/oembed) dari Spotify. Ketuk info lagu untuk menuju trek Spotify bila tersedia. Tampilan logo SELA adalah pengganti saat sampul tidak tersedia.
- **Pilih gambar** membuka pemilih dokumen sistem untuk satu gambar pengguna. JPG, PNG dan WebP hingga 12 MiB dan 50 megapiksel. Gunakan gambar yang berhak kamu gunakan. Gambar dan file lirik disimpan dalam memori selama sesi, tidak diunggah. Pilihan visual disimpan di perangkat.
- Saat diatur, pratinjau berada di atas panel pada HP tegak atau di kiri panel pada layar lebar. Jika tidak ada lirik, tab visual memakai contoh berlabel. Rotasi tidak memulai ulang lirik.

## Pengembangan

Gunakan Linux, JDK 17, Gradle 8.14.3, Android SDK Platform 35, Build Tools 35.0.0, Node.js dan zip. Arahkan ANDROID_HOME ke direktori SDK. Jalankan dari akar repositori.

```sh
node android/test/lyrics.cjs
node android/test/online.cjs
javac -d android/out/tests android/player/PrivacyFilter.java android/test/PrivacyTest.java
java -ea -cp android/out/tests studio.rafli.sela.android.PrivacyTest
javac -d android/out/tests android/src/SessionClock.java android/stage/SpotifyClock.java android/test/ClockTest.java
java -ea -cp android/out/tests studio.rafli.sela.android.ClockTest
gradle -p android/host prepareHost probeModule
bash android/build.sh stage
bash android/build.sh full
```

Kedua varian menggunakan INTERNET dan layanan latar depan bertipe mediaPlayback. Varian stage menyertakan penerima siaran dinamis. Pengirim siaran Android tidak selalu dapat diverifikasi. Perlakukan judul, posisi dan ID sebagai masukan tanpa jaminan keaslian. Hanya ID tervalidasi diterima untuk tautan lagu dan pencarian sampul. Kode HTML dari oEmbed tidak dimuat.

`bash android/build.sh full` membangun varian pengujian sesi Android dengan akses notifikasi. Alur CI membangun dan menguji kedua varian. Hanya APK Player dan lengkap yang dikemas sebagai artefak aplikasi. Paket instrumentasi terpisah menguji putar berkas WAV lokal dan HTTPS senyap, pembacaan LRC, kontrol sesi sintetis, perutean permintaan serta pemuatan tiga ekstensi yang diverifikasi di runner. Pengujian ketuk lagu memakai ekstensi sintetis khusus instrumentasi. Paket ini tidak disertakan dalam kedua APK. Berkas android/test/silence.wav berisi enam detik sampel nol, mono 8 kHz PCM 16-bit. Keduanya memakai kunci pengujian sementara per build. Distribusi umum membutuhkan kunci rilis yang dikelola pengembang, pengujian perangkat dan peninjauan ketentuan platform.

GitHub Actions menjalankan tes logika, pengecekan manifes dan tanda tangan, pratinjau Chromium dengan data sintetis dan pengujian emulator Android 15. Hasil emulator tidak menjamin kompatibilitas ColorOS, Google Play Protect atau layanan musik asli.

Kode SELA mengikuti GPL-3.0 proyek induk. [Kode sumber versi Android](https://github.com/YTRafli457/SELA-Lyrics/tree/dev/android-inapp-0.5/android) tersedia bersama instruksi build di atas. Antarmuka dan model data menggunakan [Echo Common 1.0 oleh brahmkshatriya](https://github.com/brahmkshatriya/echo/tree/main/common) dengan [Unabandon Public License](https://github.com/brahmkshatriya/echo/blob/main/LICENSE.md). Setiap ekstensi memiliki lisensi sendiri dan tidak disertakan dalam APK. Kotlin, kotlinx.coroutines, kotlinx.serialization, OkHttp dan Okio menggunakan Apache 2.0. Lihat juga [lisensi Protocol Buffers](https://github.com/protocolbuffers/protobuf/blob/main/LICENSE). DM Sans dan Space Grotesk menyertakan lisensi OFL.
