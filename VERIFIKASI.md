# PADU Desktop | Verifikasi 13 Desember 2026

Paket Windows x64 diuji dengan Playwright Core pada Electron 45.7.0. Jalankan `npm.cmd run test:desktop` setelah pengemasan. Profil sementara terpisah dari data pengguna. Bukti visual tersedia di [preview.jpg](preview.jpg).

## Fungsi, akses dan isi

- R-02 PASS. Pemindaian src dan index.html tidak menemukan tanda pisah panjang.
- R-03 PASS. Lebar dokumen tidak melebihi jendela di beranda desktop dan di enam layar pada 361 px. Dialog pembuatan juga diperiksa pada lima tujuan navigasi.
- R-17 PASS. TaskService menghitung progres dan daftar. Agenda menghitung tugas aktif dari tanggal lokal.
- R-18 PASS. Tidak ada testimoni atau profil pelanggan.
- R-23 PASS. Logo dan font lokal berasal dari proyek. Lima tujuan navigasi dipertahankan.
- R-24 PASS. Beranda, Daftar Tugas, Kalender, Notifikasi dan Profil membuka layar terkait. Logo kembali ke Beranda.
- R-25 PASS pada sampel. Rasio teks tombol oranye 4,88, teks sekunder agenda 5,23, navigasi 9,39 dan ketiga status 6,48 atau lebih. Tanggal besar pada latar teal terang yang disampel 3,88. Belum ada audit piksel seluruh kombinasi.
- R-26 PASS. Rincian perilaku kontrol ada di bawah.
- R-27 PASS. Ada pesan memuat, agenda dan daftar kosong, validasi dan tombol Coba lagi.
- R-28 PASS. Tidak ada FAQ.
- R-32 PASS. Tab memunculkan fokus, Enter mengaktifkan tautan lewati navigasi, Escape menutup dialog. Fokus memakai garis luar kontras.
- R-33 PASS. Komponen dan CSS diedit langsung di src.
- R-34 N/A. Satu tema terang mengikuti rancangan PADU.
- R-35 PASS. Build Vite untuk UI dan layanan serta dua tes Node lulus. Paket dijalankan dengan profil terpisah, tanpa galat konsol renderer yang tertangkap selama pengujian.
- R-36 PASS. Tidak ada klaim performa, keamanan atau penghargaan. Web Vitals tidak diukur.
- R-37 PASS. Acuan berupa Rancangan-PADU-Desktop.md, logo ekspor Figma dan palet lokal. File Figma asli belum diverifikasi.
- R-38 PASS. Beranda memberi keterangan saat masih ada data contoh.
- R-39 PASS pada pemeriksaan kode. Navigasi memakai tautan, kontrol memakai tombol dan label, ikon dekoratif disembunyikan dari pembaca layar. Reduced motion menonaktifkan animasi dan Lenis.
- R-40 PASS. Kedua gambar memiliki dimensi. Motif utama diprioritaskan dan skrip dimuat sebagai modul lokal.

## Interaksi paket

| Kontrol | Hasil |
|---|---|
| Tautan daftar, Lihat semua, baris tugas, Fokus berikutnya, kembali | Daftar dan detail terbuka |
| Tanggal agenda, Semua, baris agenda, Buka kalender | Filter tanggal, reset, detail dan kalender |
| Filter status, Cari tugas, Reset filter | Status dapat dipilih, pencarian tanpa hasil memunculkan reset |
| Bulan sebelumnya, berikutnya, Hari ini, tautan hari dan agenda | Kalender berubah dan detail terbuka |
| Lonceng, notifikasi dan profil | Tenggat terbuka, nama kosong ditolak dan nama baru bertahan setelah restart |
| Tugas Baru, tutup, Batal, Escape, Buat tugas | Dialog terbuka dan tertutup, input kosong ditolak, formulir lengkap membuka detail |
| Edit tugas, Simpan perubahan | Judul baru ditemukan setelah restart |
| Tambah subtugas, hapus, centang, Tandai selesai | Checklist terbuka menahan penyelesaian, setelah dicentang progres mencapai 100% |
| Anggota, Tambah, Aktivitas, Progres, Ringkasan | Nama duplikat ditolak dan dua aktivitas tetap ada setelah restart |
| Buka kembali, Hapus tugas, konfirmasi | Tugas kembali aktif lalu hilang dari daftar |
| Buat tugas pertama, Batal | Setelah semua tugas contoh di profil uji dihapus, dialog dapat dibuka dan dibatalkan |
| Coba lagi | Data rusak pada SQLite sementara menampilkan galat. Setelah data uji dipulihkan, tombol memuat kembali beranda kosong |

## Alasan visual

- R-01 PASS. Gradasi navy ke teal menyatukan sapaan dan fokus tenggat.
- R-04 PASS. Solar Bold Duotone membedakan fungsi kalender, anggota, daftar dan aksi edit. Atribusi di public/Solar.txt.
- R-06 PASS. Poppins lokal menjaga bentuk huruf bulat PADU dan bobot tebal menonjolkan tanggal.
- R-07 PASS. Latar polos memberi ruang pada daftar. Grid kalender menunjukkan hari.
- R-08 PASS. Panah menandai arah bulan, kembali, atau masuk ke detail.
- R-09 PASS. Label kecil menunjukkan status aktual dan tenggat mendesak.
- R-10 PASS. Tidak ada lapisan kaca.
- R-12 PASS. Bayangan dialog membedakan lapisan modal. Garis inset menandai filter aktif.
- R-13 PASS. Tidak ada efek cahaya.
- R-14 PASS. Tugas berbentuk baris agar mudah dibandingkan. Agenda memiliki bidang sendiri untuk membatasi filter tanggal.
- R-19 PASS. GSAP mengarahkan pandangan dari sapaan ke fokus. Lenis satu-satunya mesin gulir tambahan. Media query dan cleanup mengakhiri efek.
- R-22 PASS. Motif menggunakan mark PADU sebagai pengenal ruang kerja.

## Karakter

- PASS. Arah ditetapkan sebelum implementasi untuk mahasiswa pengelola tugas kelompok.
- PASS. ENERGY 2 dari aksen oranye pada kanvas krem.
- PASS. RHYTHM 3 dari panel lebar, ringkasan mendatar, daftar dan agenda asimetris.
- PASS. MOTION 2 dari urutan masuk singkat dan transisi progres.
- PASS. Fokus beranda pada tugas terdekat, layar lain pada judul dan isi tugas atau formulir.
- PASS. Jarak antarkelompok melebihi jarak antarbaris agar ringkasan dan daftar terbaca terpisah.
- PASS. Tombol oranye menandai pembuatan tugas.
- PASS. Mark pada navigasi diulang di bidang fokus.

## Kualitas

- C-1 PASS. Alasan visual tercantum di atas.
- C-2 PASS. Alur utama memiliki hasil teramati pada tabel interaksi.
- C-3 PASS. Panel memuat data tugas, jadwal atau profil.
- C-4 PASS pada ukuran dan skenario uji. Input sentuh fisik dan pembaca layar belum diuji.
- C-5 PASS. Data contoh ditandai, angka mengikuti perubahan checklist.
- R-05 PASS. Susunan mengikuti urutan memilih tugas, memeriksa progres dan membuka jadwal.
- R-11 PASS. Sudut panel utama lebih besar daripada tombol dan status.
- R-15 PASS. Label tindakan menyebut objek, misalnya Hapus tugas.
- R-16 PASS. Teks menjelaskan tugas, tanpa slogan pemasaran.
- R-20 PASS. Motif, bentuk huruf dan aksen pada tanggal mengikuti PADU.
- R-21 PASS. Kanvas krem mengikuti prototipe desktop.
- R-29 PASS. Navy, teal dan krem membentuk dasar. Oranye menjadi aksen, warna validasi dibatasi pada pesan dan tindakan terkait.
- R-30 PASS. Komposisi mengikuti rancangan tugas kelompok PADU.
- R-31 PASS. Alasan tipografi, tata letak, jarak, ikon dan warna tercatat.
