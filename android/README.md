# SELA Lyrics · Android 0.5 Alpha

Versi uji Android 10 ke atas dengan Android System WebView terkini. Putar lagu di perangkat dengan lirik dan poster atau ikuti pemutar eksternal yang kompatibel. Mode Video satu layar menampilkan tipografi bergerak secara langsung. Aplikasi ini tidak merekam video, mengambil audio, atau menjalankan equalizer.

## Memulai

- **SELA Player · 0.5** cocok untuk mencoba koleksi lokal tanpa akses notifikasi. Paket `studio.rafli.sela.android.inapp.player` bisa dipasang berdampingan dengan edisi lama. Siaran opsional Spotify hanya bekerja jika tersedia di perangkat.
- **SELA Lyrics · 0.5** (edisi lengkap) juga dapat mengikuti sesi media Android dengan persetujuan pengguna. Akses sesi eksternal tidak diperlukan untuk memutar file lokal.
- Buka **Tambah lagu** atau **+** untuk memilih beberapa file audio atau satu folder melalui pemilih sistem. Pilih folder untuk memasangkan, misalnya, `Malam.mp3` dengan `Malam.lrc` di lokasi yang sama. Lirik lokal yang terbaca diutamakan. Pilih **Lirik → Buka .lrc** jika ingin memasangkan file lain selama pemutaran.
- Ketuk judul untuk mulai. Geser waktu, acak antrean, ulangi semua atau satu lagu, atau buka **•••** untuk antrean, playlist dan timer tidur. Tekan logo atau tombol Kembali untuk membuka koleksi sambil mendengarkan lewat pemutar mini.
- **Cari** mencocokkan judul, artis, dan album lokal. **Koleksi** memuat lagu, favorit, riwayat dan playlist. Gunakan **•••** di samping lagu untuk mengaturnya. Hapus dari koleksi tidak menghapus berkas asli.
- Maksimal 300 lagu per impor dan 1.200 entri di koleksi. Pemindaian dibatasi hingga delapan tingkat subfolder dan 120 folder. Dukungan format mengikuti dekoder Android. Tidak ada izin baca seluruh penyimpanan. SELA menyimpan akses baca yang diberikan, metadata dan miniatur sampul di perangkat. Jika file dipindah atau akses dicabut, hapus entri terkait lalu pilih kembali filenya.

## Putar di dalam SELA

1. Pilih **YouTube Music**, **Spotify** atau **Offline** di Beranda. Kartu suasana menjalankan pencarian musik saat diketuk. Lagu yang sudah disimpan dapat dibuka dari Koleksi.
2. Masukkan judul lalu tekan **Cari di SELA**. Hasil muncul dari situs resmi dalam jendela SELA. Pencarian YouTube Music memakai halaman YouTube seluler. Tombol **Music** beralih ke halaman YouTube Music bila didukung. Pilih hasil untuk memutar. Gunakan **Pemutar** untuk tampilan sematan jika tersedia.
3. Untuk langsung membuka pemutar, tempel tautan HTTPS resmi di Cari lalu ketuk **Putar di SELA**. Tombol **Situs** membuka halaman layanan di dalam aplikasi. Pilihan terpisah **Buka aplikasi** mengirim permintaan ke pemutar eksternal.
4. Saat lagu memiliki tautan yang dapat disimpan, ketuk **＋ Playlist**. Periksa judul lalu pilih playlist yang ada atau buat nama baru. Jika halaman tidak memberikan tautan lagu, salin tautan berbagi resmi lalu buka **＋ → Tautan YouTube atau Spotify**. Tautan playlist layanan disimpan sebagai satu entri.
5. Di **Koleksi → Playlist** pilih nama playlist. **Tambahkan lagu** membuka pemilih koleksi dan tautan. Menu **•••** di tiap entri dapat mengubah urutan atau mengeluarkan lagu. Playlist tersimpan di data aplikasi pada HP, termasuk setelah dibuka ulang. Menghapus data aplikasi atau mencopot aplikasi menghapus playlist. Instalasi 0.4 tetap terpisah.
6. Dalam daftar campuran, gunakan tombol berikutnya untuk berganti sumber. Perpindahan otomatis tersedia untuk file lokal di depan layar dan saat pemutar YouTube satu video melaporkan akhir pemutaran. Gunakan **Lanjut** untuk sumber lain. Acak, ulang, notifikasi dan pemutaran latar penuh dikhususkan untuk antrean audio internal.

Ketersediaan lagu dan kontrol mengikuti layanan dan WebView. Spotify dapat membatasi durasi ke cuplikan. Sebagian halaman dapat meminta aplikasi atau menolak pemutaran. Pemutar online berhenti saat ditutup atau aplikasi ditinggalkan. Gunakan tombol buka kembali setelah kembali ke SELA. Untuk lirik selaras waktu, gunakan file sendiri atau mode Ikuti pemutar. SELA menyimpan tautan, judul dan pilihan playlist, tanpa mengunduh lagu.

### Perisai

Jendela online terpisah dari WebView koleksi lokal. Tidak ada JavaScript interface ke Android di jendela online. Layanan menerima permintaan pencarian, tautan yang dibuka, serta data web standar. Perisai memblokir cookie pihak ketiga dan permintaan subresource ke daftar lokal domain iklan serta pelacak. Ketuk ikon perisai untuk melihat jumlah permintaan dan domain yang cocok sejak halaman dibuka, atau mengubah pilihan per layanan. Mengubahnya memuat ulang halaman. Perisai aktif secara bawaan, tidak memfilter aplikasi lain atau mengubah isi siaran. Iklan yang disajikan langsung oleh layanan dapat tetap muncul.

### Audio pribadi

- **Ekstensi → Tautan audio** menerima HTTPS langsung ke berkas milikmu dengan ekstensi MP3, M4A, AAC, FLAC, WAV, OGG atau Opus. Isi judul dan artis untuk membantu pencarian lirik. **Simpan dan putar** menyimpan referensi di koleksi dan mulai memutar lewat pemutar internal. URL tersimpan di ruang aplikasi pada perangkat. Jangan memasukkan kredensial atau kunci privat.
- Gunakan tautan berkas tanpa login, parameter, fragmen atau port khusus. Halaman berbagi, daftar putar web dan tautan layanan streaming tidak dapat dijadikan berkas audio langsung. Koneksi, dekoder dan dukungan geser waktu bergantung pada server dan perangkat. Hapus dari koleksi untuk membuang tautan.
- **Ekstensi → Cloud** membuka pemilih dokumen Android dengan penyedia daring yang tersedia di HP. Penyedia perlu mendukung akses baca berkelanjutan dan format audio yang kompatibel. Penyedia bisa menyimpan salinan lokal untuk membuka file.

## Ekstensi .eapk

**Ekstensi → Impor .eapk** membaca metadata dari arsip maksimal 20 MiB. SELA memeriksa nama paket dan SHA-256 sebelum menawarkan aktivasi integrasi bawaan. Versi yang dikenali dalam uji ini meliputi [Spotify ce35dbf](https://github.com/itsmechinmoy/echo-spotify-extension/releases/tag/vce35dbf), [YouTube Music ba0fa73](https://github.com/Abhishek890/Eco-Youtube_Music/releases/tag/vba0fa73) dan [LRCLIB b4a08d5](https://github.com/shub39/echo-lrclib-extension/releases/tag/vb4a08d5).

SELA membersihkan salinan sementara setelah pemeriksaan. Tidak ada pemasangan ekstensi, pemuatan kode dari arsip, atau permintaan ke alamat yang tertulis dalam metadata. APK hanya berisi integrasi bawaan. Memilih **Lepas ekstensi** di kartu LRCLIB menghapus info yang tersimpan dan mematikan pencarian lirik daring.

## Menghubungkan pemutar

APK SELA-Lyrics-Android-0.5-Alpha.apk menggunakan sesi media Android seperti versi 0.1. Pilih **Ikuti pemutar** di beranda dan tinjau penjelasan izin. Aktifkan pencarian LRCLIB jika diinginkan, lalu berikan akses notifikasi ke SELA Lyrics melalui pengaturan Android. Akses ini luas dan bisa dicabut. Aplikasi hanya menggunakan sesi media dan tidak mengolah pesan. Pemutar yang sedang berjalan diprioritaskan, dengan Spotify diutamakan saat ada beberapa sesi aktif. Sampul mengikuti metadata yang tersedia.

Biarkan Play Protect aktif. Jika diblokir, batalkan pemasangan. Kedua APK adalah percobaan terpisah dari 0.4. Edisi lengkap memakai paket `studio.rafli.sela.android.inapp`. Data dan izin versi terdahulu tidak ikut dipindah. Kunci sementara hanya untuk pengujian.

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

Gunakan Linux, JDK 17, Android SDK Platform 35, Build Tools 35.0.0, Node.js dan zip. Arahkan ANDROID_HOME ke direktori SDK. Jalankan dari akar repositori.

```sh
node android/test/lyrics.cjs
node android/test/online.cjs
javac -d android/out/tests android/player/PrivacyFilter.java android/test/PrivacyTest.java
java -ea -cp android/out/tests studio.rafli.sela.android.PrivacyTest
javac -d android/out/tests android/src/SessionClock.java android/stage/SpotifyClock.java android/test/ClockTest.java
java -ea -cp android/out/tests studio.rafli.sela.android.ClockTest
bash android/build.sh stage
bash android/build.sh full
```

Kedua varian menggunakan INTERNET dan layanan latar depan bertipe mediaPlayback. Varian stage menyertakan penerima siaran dinamis. Pengirim siaran Android tidak selalu dapat diverifikasi. Perlakukan judul, posisi dan ID sebagai masukan tanpa jaminan keaslian. Hanya ID tervalidasi diterima untuk tautan lagu dan pencarian sampul. Kode HTML dari oEmbed tidak dimuat.

`bash android/build.sh full` membangun varian pengujian sesi Android dengan akses notifikasi. Alur CI membangun dan menguji kedua varian. Hanya APK Player dan lengkap yang dikemas sebagai artefak aplikasi. Paket instrumentasi terpisah menguji putar berkas WAV lokal dan HTTPS senyap, pembacaan LRC, kontrol sesi sintetis, perutean permintaan serta pengenalan tiga contoh ekstensi yang diperiksa hash-nya di runner. Berkas android/test/silence.wav berisi enam detik sampel nol, mono 8 kHz PCM 16-bit. Keduanya memakai kunci pengujian sementara per build. Distribusi umum membutuhkan kunci rilis yang dikelola pengembang, pengujian perangkat dan peninjauan ketentuan platform.

GitHub Actions menjalankan tes logika, pengecekan manifes dan tanda tangan, pratinjau Chromium dengan data sintetis dan pengujian emulator Android 15. Hasil emulator tidak menjamin kompatibilitas ColorOS, Google Play Protect atau layanan musik asli.

GPL-3.0 mengikuti proyek induk. DM Sans dan Space Grotesk menyertakan lisensi OFL.
