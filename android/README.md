# SELA Lyrics · Android 0.4.1 Alpha

Versi uji Android 10 ke atas dengan Android System WebView terkini. Putar lagu di perangkat dengan lirik dan poster atau ikuti pemutar eksternal yang kompatibel. Mode Video satu layar menampilkan tipografi bergerak secara langsung. Aplikasi ini tidak merekam video, mengambil audio, atau menjalankan equalizer.

## Memulai

- **SELA Lyrics · Stream Player** cocok untuk mencoba koleksi lokal tanpa akses notifikasi. Paket `studio.rafli.sela.android.stream.player` bisa dipasang berdampingan dengan edisi lama. Siaran opsional Spotify hanya bekerja jika tersedia di perangkat.
- **SELA Lyrics · Stream** (edisi lengkap) juga dapat mengikuti sesi media Android dengan persetujuan pengguna. Akses sesi eksternal tidak diperlukan untuk memutar file lokal.
- Buka **Tambah lagu** atau **+** untuk memilih beberapa file audio atau satu folder melalui pemilih sistem. Pilih folder untuk memasangkan, misalnya, `Malam.mp3` dengan `Malam.lrc` di lokasi yang sama. Lirik lokal yang terbaca diutamakan. Pilih **Lirik → Buka .lrc** jika ingin memasangkan file lain selama pemutaran.
- Ketuk judul untuk mulai. Geser waktu, acak antrean, ulangi semua atau satu lagu, atau buka **•••** untuk antrean, playlist dan timer tidur. Tekan logo atau tombol Kembali untuk membuka koleksi sambil mendengarkan lewat pemutar mini.
- **Cari** mencocokkan judul, artis, dan album lokal. **Koleksi** memuat lagu, favorit, riwayat dan playlist. Gunakan **•••** di samping lagu untuk mengaturnya. Hapus dari koleksi tidak menghapus berkas asli.
- Maksimal 300 lagu per impor dan 1.200 entri di koleksi. Pemindaian dibatasi hingga delapan tingkat subfolder dan 120 folder. Dukungan format mengikuti dekoder Android. Tidak ada izin baca seluruh penyimpanan. SELA menyimpan akses baca yang diberikan, metadata dan miniatur sampul di perangkat. Jika file dipindah atau akses dicabut, hapus entri terkait lalu pilih kembali filenya.

## Streaming

1. Di **Ekstensi**, aktifkan Spotify atau YouTube Music. Kedua integrasi disertakan dalam aplikasi. Kamu juga bisa memilih sumber lewat **Cari**.
2. Ketik judul dan artis. **Coba putar** mengirim permintaan putar ke layanan yang dipilih. **Cari di Spotify** atau **Cari di YouTube Music** membuka hasil di layanan itu. Tanpa aplikasi yang cocok, SELA mencoba membuka halaman resmi di peramban. Kamu bisa menempelkan tautan HTTPS resmi sebagai pengganti judul.
3. Musik diputar oleh layanan asal. Setelah lagu berjalan, kembali ke SELA untuk lirik. Di edisi lengkap, setelah diberi akses sesi Android, SELA menampilkan tombol sesuai kemampuan pemutar. Putar, jeda, sebelumnya, berikutnya dan geser posisi bergantung pada sesi yang aktif. Perintah untuk sesi yang sudah berganti ditolak.
4. Edisi Player dapat mengirim permintaan keluar tanpa akses notifikasi. Edisi ini tidak menyediakan kontrol sesi Android. Tombol **•••** di samping nama layanan mengelola integrasi. Menonaktifkan integrasi tidak mencabut izin sistem atau menghentikan pemutar lain.

### Saat lagu belum mulai

- **Cari → Spotify / YouTube Music** menampilkan sesi, volume media dan status jaringan yang dilaporkan Android. Informasi ini dibaca di perangkat dan tidak menguji koneksi ke server layanan. Status jaringan terhubung tidak menjamin sebuah lagu tersedia.
- **Coba putar** dapat melanjutkan judul yang cocok persis dan sedang dijeda. Jika pemutar mendukungnya, SELA mengirim permintaan pencarian atau URI lewat sesi media Android. Jika tidak, SELA memakai intent Android. SELA menunggu posisi yang dilaporkan pemutar bergerak sebelum otomatis menampilkan lirik. Jam animasi lirik sendiri tidak digunakan untuk mengonfirmasi.
- Setelah delapan detik tanpa kemajuan, periksa pesan di tab sumber. Jika sesi mengabaikan permintaan, pilih **Coba lewat Android** atau **Buka langsung di aplikasi** untuk melewati sesi dan mengirim perintah lewat aplikasi resmi. Bisa juga pilih hasil pencarian sendiri. Jika lagu berhenti saat berpindah aplikasi, periksa apakah pemutar dan akunmu mendukung pemutaran latar belakang.
- **Tes suara → Putar nada uji** mengeluarkan nada 440 Hz selama dua detik. Atur volume rendah lebih dulu. Jika waktu audio maju tetapi suara tidak terdengar, cek keluaran Bluetooth dan volume media. Jika nada terdengar, coba lagu di aplikasi musiknya lalu kembali ke SELA. Beri tahu pengembang status yang ditampilkan tanpa menyertakan informasi pribadi.
- SELA tidak memutar katalog kedua layanan melalui dekoder internal. Tidak semua aplikasi menerima putar otomatis, memberi akses posisi, atau mengizinkan pemutaran di latar belakang. **Lihat lirik** melalui pemutar mini tetap tersedia saat judul terbaca.

### Audio pribadi

- **Ekstensi → Tautan audio** menerima HTTPS langsung ke berkas milikmu dengan ekstensi MP3, M4A, AAC, FLAC, WAV, OGG atau Opus. Isi judul dan artis untuk membantu pencarian lirik. **Simpan dan putar** menyimpan referensi di koleksi dan mulai memutar lewat pemutar internal. URL tersimpan di ruang aplikasi pada perangkat. Jangan memasukkan kredensial atau kunci privat.
- Gunakan tautan berkas tanpa login, parameter, fragmen atau port khusus. Halaman berbagi, daftar putar web dan tautan layanan streaming tidak dapat dijadikan berkas audio langsung. Koneksi, dekoder dan dukungan geser waktu bergantung pada server dan perangkat. Hapus dari koleksi untuk membuang tautan.
- **Ekstensi → Cloud** membuka pemilih dokumen Android dengan penyedia daring yang tersedia di HP. Penyedia perlu mendukung akses baca berkelanjutan dan format audio yang kompatibel. Penyedia bisa menyimpan salinan lokal untuk membuka file.

## Ekstensi .eapk

**Ekstensi → Impor .eapk** membaca metadata dari arsip maksimal 20 MiB. SELA memeriksa nama paket dan SHA-256 sebelum menawarkan aktivasi integrasi bawaan. Versi yang dikenali dalam uji ini meliputi [Spotify ce35dbf](https://github.com/itsmechinmoy/echo-spotify-extension/releases/tag/vce35dbf), [YouTube Music ba0fa73](https://github.com/Abhishek890/Eco-Youtube_Music/releases/tag/vba0fa73) dan [LRCLIB b4a08d5](https://github.com/shub39/echo-lrclib-extension/releases/tag/vb4a08d5).

SELA membersihkan salinan sementara setelah pemeriksaan. Tidak ada pemasangan ekstensi, pemuatan kode dari arsip, atau permintaan ke alamat yang tertulis dalam metadata. APK hanya berisi integrasi bawaan. Memilih **Lepas ekstensi** di kartu LRCLIB menghapus info yang tersimpan dan mematikan pencarian lirik daring.

## Menghubungkan pemutar

APK SELA-Lyrics-Android-0.4.1-Alpha.apk menggunakan sesi media Android seperti versi 0.1. Pilih **Ikuti pemutar** di beranda dan tinjau penjelasan izin. Aktifkan pencarian LRCLIB jika diinginkan, lalu berikan akses notifikasi ke SELA Lyrics melalui pengaturan Android. Akses ini luas dan bisa dicabut. Aplikasi hanya menggunakan sesi media dan tidak mengolah pesan. Pemutar yang sedang berjalan diprioritaskan, dengan Spotify diutamakan saat ada beberapa sesi aktif. Sampul mengikuti metadata yang tersedia.

Biarkan Play Protect aktif. Jika diblokir, batalkan pemasangan. Kedua APK adalah percobaan terpisah dari 0.3. Edisi lengkap memakai paket `studio.rafli.sela.android.stream`. Data dan izin versi terdahulu tidak ikut dipindah. Kunci sementara hanya untuk pengujian.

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
javac -d android/out/tests android/src/SessionClock.java android/stage/SpotifyClock.java android/test/ClockTest.java
java -ea -cp android/out/tests studio.rafli.sela.android.ClockTest
bash android/build.sh stage
bash android/build.sh full
```

Kedua varian menggunakan INTERNET, ACCESS_NETWORK_STATE dan layanan latar depan bertipe mediaPlayback. Varian stage menyertakan penerima siaran dinamis. Pengirim siaran Android tidak selalu dapat diverifikasi. Perlakukan judul, posisi dan ID sebagai masukan tanpa jaminan keaslian. Hanya ID tervalidasi diterima untuk tautan lagu dan pencarian sampul. Kode HTML dari oEmbed tidak dimuat.

`bash android/build.sh full` membangun varian pengujian sesi Android dengan akses notifikasi. Alur CI membangun dan menguji kedua varian. Hanya APK Player dan lengkap yang dikemas sebagai artefak aplikasi. Paket instrumentasi terpisah menguji putar berkas WAV lokal dan HTTPS dengan nada 440 Hz, pembacaan LRC, kontrol sesi sintetis, perutean permintaan serta pengenalan tiga contoh ekstensi yang diperiksa hash-nya di runner. Berkas android/test/check.wav berisi enam detik nada uji mono 8 kHz PCM 16-bit. Pemutar sintetis di emulator mengukur puncak dan RMS pada sesi audionya sendiri. Hanya pemutar uji terpisah di CI yang meminta izin pengukuran. Kedua APK SELA menolak izin mikrofon dalam pemeriksaan build dan memakai kunci pengujian sementara per build. Distribusi umum membutuhkan kunci rilis yang dikelola pengembang, pengujian perangkat dan peninjauan ketentuan platform.

GitHub Actions menjalankan tes logika, pengecekan manifes dan tanda tangan, pratinjau Chromium dengan data sintetis dan pengujian emulator Android 15. Hasil emulator tidak menjamin kompatibilitas ColorOS, Google Play Protect atau layanan musik asli.

GPL-3.0 mengikuti proyek induk. DM Sans dan Space Grotesk menyertakan lisensi OFL.
