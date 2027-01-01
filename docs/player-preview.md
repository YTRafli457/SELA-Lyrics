# SELA Player Preview 1.1.0 · Windows x64

Versi uji ini memakai nama produk dan ID aplikasi sendiri. Belum diterbitkan di Microsoft Store. Pengaturan dan pustaka terpisah dari SELA Lyrics.

1. Buka **Musik → SELA Player** atau tekan **Ctrl + J**. Dalam mode Inggris pilih **Music → SELA Player**.
2. Pilih **Tambah lagu** atau ikon folder. Pilih file audio dan LRC bersama. Misalnya, pilih `Artis - Senja.mp3` dengan `Artis - Senja.lrc` di folder yang sama. Untuk satu file audio dan satu LRC, nama boleh berbeda.
3. **Putar semua** memulai hasil pencarian yang sedang terlihat. Tombol **+** menambahkan lagu ke antrean tanpa mengubah lagu yang sedang diputar. Di tab **Antrean**, panah atas dan bawah mengubah urutan saat kolom pencarian kosong.
4. Tekan hati untuk menandai favorit. Gunakan menu tiga titik pada satu lagu untuk membuat playlist, menambah atau mengeluarkan lagu, menyimpan salinan, atau menghapusnya dari pustaka. Menghapus salinan di SELA tidak menghapus file asli.
5. Tutup panel dengan **Esc** untuk melihat lirik. Gunakan **Musik → Ikuti Windows** untuk kembali ke sesi pemutar luar. Ekualiser hanya berlaku pada audio lokal. Mode acak menghabiskan satu putaran sebelum mengulang. Tombol ulang berganti antara nonaktif, semua lagu, dan satu lagu.

## Penyimpanan dan privasi

Secara bawaan audio hanya dibuka untuk sesi berjalan. Untuk pemutaran setelah aplikasi ditutup, centang **Simpan salinan file baru di perangkat ini** sebelum memilih file di panel, atau simpan satu lagu melalui menu tiga titik. Ini memakai ruang disk untuk audio dan LRC. Jika salinan tidak tersedia, pilih ulang file aslinya. Nama playlist, metadata lagu yang ditandai, dan pilihan pemutaran disimpan secara lokal. Riwayat dan urutan antrean hanya berlaku selama sesi. Metadata judul dan artis dari nama file atau tag, album serta durasi bila tersedia dapat dikirim ke LRCLIB saat SELA mencari lirik yang tidak tersedia secara lokal.

Pencarian online memakai katalog Wikimedia Commons yang sudah ada dengan filter domain publik dan CC0. Klik tautan sumber untuk memeriksa rekaman. Tautan Spotify, YouTube, atau Apple Music tetap dibuka di pemutar asal.

## Pengujian

Jalankan `node tests/sync.cjs`, `node tests/visual.cjs`, lalu `node tests/browser.cjs` dengan Playwright dan Edge. Langkah terakhir memakai audio WAV sintetis dan LRC buatan untuk menguji pemutaran, perpindahan lagu, playlist, penyimpanan lokal, dan tampilan sempit. Periksa juga instalasi berdampingan, pemulihan pustaka setelah membuka kembali aplikasi, sinkronisasi dari pemutar luar, dan keluaran OBS pada perangkat Windows.
