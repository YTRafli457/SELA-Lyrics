# SELA Lyrics 1.1.0 · Windows x64 dan web

- **Empat preset video.** Tekan **Q → Preset video**, lalu pilih Tidal, Bloom, Scarlet, atau Encore. Lirik mengikuti waktu per suku kata jika tersedia di file LRC. Simpan kombinasi Smart Mix milikmu sebelum memilih preset.
- **Tampilan untuk OBS.** Buka **⋯ → Mode rekam** dan pilih 1:1 atau 9:16. Di OBS pilih **Window Capture → SELA Capture**. Tampilkan lirik saja, pemutar mini, atau antarmuka lengkap. Logo pojok bersifat opsional. Mulai dan hentikan perekaman di OBS.
- **Sinkronisasi.** Perubahan posisi lagu saat jeda ikut memperbarui baris lirik dan efek di jendela rekam.
- **Pembaruan.** Edisi EXE memberi pilihan untuk melihat rilis baru, melewati satu versi, atau meminta pengingat besok. Edisi Store mengikuti pembaruan Microsoft Store.

**Pemutar web.** Gunakan menu Video lirik untuk mencoba keempat preset di peramban. File LRC dengan waktu per suku kata dan jeda instrumental kini terbaca di pemutar web.

# Android 0.7.0 Alpha · Kanal uji

SELA Lyrics 0.7.0 Alpha untuk Android 10 ke atas membawa gerakan lirik baru, navigasi usap, pengaturan tempo dan nada, serta pilihan untuk melanjutkan antrean.

- **SELA Player** cocok untuk file lokal dan lirik .lrc tanpa izin membaca notifikasi.
- **SELA Lyrics Android** juga bisa mengikuti sesi media aplikasi lain. Tinjau izin akses notifikasi sebelum mengaktifkannya. Izin ini tidak diperlukan untuk memutar file lokal.
- Usap pemutar mini ke atas untuk membuka pemutar penuh. Usap sampul ke atas untuk melihat lirik. Buka **Pengaturan → Pemutar** untuk mengatur suara dan penyimpanan antrean.
- Musik lokal bisa diputar tanpa ekstensi. Katalog daring memerlukan ekstensi terpisah dan koneksi internet.

**Khusus pengujian.** Kedua APK ditandatangani dengan kunci uji sementara. Versi ini dipasang terpisah dari 0.6.2. Koleksi dan pengaturan lama tidak berpindah otomatis. Jika ada build uji dengan ID sama dan kunci berbeda, pembaruan langsung bisa gagal. Cadangkan data sebelum mengganti instalasi. Uji otomatis menggunakan emulator Android 15 dan data simulasi. Hasil di HP fisik bisa berbeda.

# SELA Lyrics 1.0.1 · Windows x64

- **Ekspor preset di Windows.** Di **Pengaturan → Preset → Koleksi mix**, pilih **Ekspor sekarang** untuk tampilan aktif atau **Kelola → Ekspor** untuk mix yang sudah disimpan. Tentukan folder dan pertahankan ekstensi `.json`. File bisa dimuat kembali lewat **Impor**.
- **Studio dan template.** Gunakan **Preset pribadi → Ekspor JSON** di Studio. JSON Studio dan JSON mix memiliki struktur berbeda. Untuk template pribadi, buka **Template Visualizer → ••• → Ekspor** dan simpan file `.sela` secara terpisah.
- **Ekspresi logo.** Sapaan “hai” dan lambaian tetap ada. Logo dapat menangis, tersenyum atau berteriak tanpa suara. Mode otomatis memakai petunjuk dari genre, judul, dan energi audio bila tersedia. Pilih sendiri di **Pengaturan → Umum → Suasana logo** jika hasilnya kurang cocok.
- **Waktu tidur.** Logo sesekali tertidur pukul **22.00–04.59** mengikuti jam PC. Musik tetap berjalan. Animasi menghormati opsi Kurangi gerak.
- **Tautan situs.** Tombol Situs web di Tentang SELA membuka [rafli.studio/sela](https://rafli.studio/sela).

Jika masih memakai 1.0.0, tutup SELA dan jalankan installer 1.0.1 tanpa menghapus data aplikasi. Sesudahnya, buka **Pengaturan → Pembaruan** untuk memeriksa nomor versi.

# SELA Lyrics 1.0.0 · Windows x64

- Nama aplikasi dan pintasan Windows kini **SELA Lyrics**. Pengaturan versi uji tetap terpisah.
- Pilih tampilan kosong atau ♪ saat lirik tidak tersedia, termasuk di layar penuh dan saat jeda instrumental.
- Suara pembuka pendek bisa dimatikan lewat Pengaturan → Umum. Logo di pojok sesekali berkedip, melirik atau melambai dan tetap menunjukkan ikon jeda saat musik berhenti.
- Penggeser di kanan bawah mengatur suara SELA untuk audio lokal dan streaming. Saat mengikuti pemutar eksternal, penggeser berlabel Windows mengatur keluaran utama untuk semua aplikasi.
- Pemeriksaan pembaruan dimulai di kanal stabil dan mengabaikan versi yang sudah terpasang.

# SELA Lyrics 0.5.3 Beta

- Kursor dan kontrol bisa muncul lagi saat Spotify terdeteksi dalam Pure Immersive. Pesan status lirik tetap terlihat jika tidak ada visualizer yang aktif.
- Panel visual di sisi kanan menampilkan perubahan langsung di area lirik. Pada jendela sempit, panel berada di bawah.
- Perbaikan area klik saat masuk layar penuh. Pilihan jendela, maksimal, layar penuh atau ingat kondisi terakhir.
- Smart Mix berbasis centang, bobot, item tersembunyi, pengaturan waktu, interval dan pergantian manual.
- Analisis spektrum bersama untuk gradasi dan filter. Kontrol gerak teks dan latar terpisah. Preset mix lokal dan per lagu.
- 13 template bawaan termasuk Gentle. Pengaturan geometri spektrum, pemetaan zoom dan tambahan layer lirik serta logo.
- Preset dan editor di cabang ini bersifat beta. Pengujian perangkat Windows 10 22H2, Windows 11, output audio sebenarnya serta banyak monitor fisik masih diperlukan.
- Pembaca VIZ mempertahankan batas format sebelumnya. Beberapa filter merupakan pendekatan grafis. Dukungan untuk semua target, semua layer dan semua transisi belum lengkap.

# SELA 0.5.2 Beta V1 · Pratinjau pengembangan

- Tambah Template, konversi VIZ v10, editor langsung, koleksi lokal dan ekspor [SELA v1](docs/templates.md).
- Pilihan untuk menganalisis audio keluaran Windows melalui WASAPI. Spektrum, gelombang, bass dan partikel mengikuti sinyal yang tersedia. Simulasi pratinjau ditandai.
- Tiga gaya baru di bagian Brat dan Efek lirik. Total 44 latar dan 15 efek yang dapat dipilih terpisah.
- Layar utama membuka layar penuh secara bawaan. Tekan Esc untuk keluar. Opsi saat membuka aplikasi tersedia di Umum.
- Nama artis Spotify memicu Jeda iklan. Pemutaran tetap berada di aplikasi asal.

# SELA 0.5.1 Beta R3 · 26 Desember 2026

- Dua mata dan lambaian tangan menyambut saat aplikasi dibuka. Spektrum SELA berganti menjadi ikon jeda saat pemutaran dijeda.
- Pilih beberapa dari 41 latar dan 12 efek lirik secara terpisah. Latar dan efek berganti sesuai urutan pilihan. Ukuran huruf bisa diatur dari 50% sampai 200%.
- Pengaturan baru dengan navigasi samping, bahasa Indonesia dan Inggris, halaman Tentang SELA dan dukungan melalui Trakteer.
- Centang monitor untuk menampilkan atau membagi lirik melalui Windows Extend. Uji otomatis memakai tiga jendela simulasi. Monitor fisik masih perlu diuji.
- SELA mengikuti sesi media Windows dan mencari lirik melalui LRCLIB secara otomatis. File .lrc yang dipilih mendapat prioritas. Lihat [privasi dan verifikasi](SIGNING.md).
- [Build Windows x64](https://github.com/YTRafli457/SELA-Lyrics/actions/runs/51867652557) memakai nama SELA Preview dan terpasang terpisah dari 0.5.0. Installer belum ditandatangani secara digital.

# SELA 0.5.0 Beta
- Studio visual baru dengan empat palet, font lokal dan pratinjau yang menyesuaikan ukuran panel.
- Satu garis waktu lirik dengan 0 di tengah dan rentang ±2 detik. Koreksi disimpan untuk semua mode dan saat lagu berganti.

# SELA 0.4.0
- Tampilan satu layar dengan pemutar ringkas, lima tema dan lima efek plus Variasi.
- Warna rata-rata sampul dan sorotan kontras. Hujan mengikuti waktu lagu.
- Mode lama tersedia di Tema → Mode lainnya.

# SELA 0.3.0
- Engine Canvas dengan komposisi efek, pemilihan berbobot dan latar RGB.
- F11, kontrol sementara, layar kedua, preset JSON, LRC dengan penanda kata.
- Web Audio untuk berkas lokal. Sesi Windows menggunakan metadata dan timeline.
- Pengujian model dan tampilan Edge pada GitHub Actions, bundel NSIS dan MSI.
