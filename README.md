# PADU | Ruang Kerja Tugas

PADU adalah aplikasi desktop Windows untuk mengelola tugas kelompok mahasiswa. Kamu bisa membagi tugas menjadi subtugas, mencatat anggota, dan memantau progres serta tenggat dari satu ruang kerja.

**Data tersimpan secara lokal.** Menambahkan nama anggota hanya mencatat keanggotaan pada komputer ini. PADU belum mengirim undangan atau menyinkronkan tugas antarperangkat.

[Instalasi](#menjalankan-padu-di-windows) · [Cara penggunaan](#cara-penggunaan) · [Pengujian](#pengembangan-dan-pengujian) · [Diagram kelas](#class-diagram) · [Demo OOP](#skenario-demo)

![Beranda PADU dengan ringkasan progres, daftar tugas aktif, dan agenda tujuh hari](preview.jpg)

## Menjalankan PADU di Windows

### Jika sudah punya paket aplikasi

1. Ekstrak paket Windows x64 jika masih berbentuk ZIP.
2. Buka folder `PADU-win32-x64` dan klik dua kali **PADU.exe**.
3. Pada penggunaan pertama, PADU menampilkan empat tugas contoh. Kamu bisa mengedit atau menghapusnya.

Paket ini dapat dijalankan tanpa memasang Node.js. Jika memindahkan aplikasi, salin seluruh folder beserta `resources` dan file DLL. Data tugas tersimpan terpisah dari folder aplikasi.

### Jika mengunduh kode dari GitHub

Siapkan [Node.js 24 beserta npm](https://nodejs.org/), [Git](https://git-scm.com/) dan koneksi internet untuk mengunduh dependensi. Buka PowerShell di lokasi tempat kamu ingin menyimpan proyek.

```powershell
git clone https://github.com/filbertkenzir/Padu-RuangKerjaTugas.git
cd Padu-RuangKerjaTugas
```

Jika kamu sudah memiliki folder proyek atau mengunduhnya melalui **Code → Download ZIP**, buka PowerShell di folder yang berisi `package.json` dan langsung jalankan perintah berikut.

```powershell
npm.cmd ci
npm.cmd start
```

`npm.cmd ci` memasang dependensi sesuai `package-lock.json`. Setelah itu, `npm.cmd start` membangun aplikasi dan membuka jendela Electron. Untuk penggunaan berikutnya, cukup jalankan `npm.cmd start` selama dependensi belum berubah.

## Cara penggunaan

### 1. Atur nama pengelola

Buka **Profil**, isi **Nama pengguna**, lalu klik **Simpan nama**. Nama ini muncul pada sapaan beranda dan aktivitas penyelesaian tugas berikutnya.

### 2. Buat tugas

1. Klik **Tugas Baru** di Beranda atau Daftar Tugas.
2. Isi **Judul tugas**, **Mata kuliah**, dan **Tenggat**. Misalnya, gunakan judul *Revisi Proposal* untuk mata kuliah *PBO*.
3. Pilih prioritas **Rendah**, **Sedang**, atau **Tinggi**. Tambahkan deskripsi bila diperlukan. Estimasi waktu menerima nilai 0 sampai 999 jam.
4. Klik **Buat tugas**. PADU membuka detail tugas dengan status **Belum dikerjakan**.

### 3. Bagi pekerjaan dan catat anggota

- Di **Ringkasan**, isi **Judul subtugas** lalu klik **Tambah**. Ulangi untuk setiap bagian pekerjaan, misalnya *Susun diagram* dan *Tulis kesimpulan*.
- Di **Anggota**, masukkan nama lalu klik **Tambah**. Nama yang sudah terdaftar pada tugas yang sama akan ditolak meskipun kapitalisasinya berbeda.
- Centang pekerjaan yang sudah selesai di **Ringkasan**. Buka **Progres** untuk melihat persentase dan jumlah subtugas yang telah selesai.

### 4. Pantau tenggat

| Menu | Cara menggunakan |
|---|---|
| **Beranda** | Buka **Fokus berikutnya** untuk melihat tugas aktif dengan tenggat paling awal. Pilih tanggal pada **Agenda 7 hari** untuk menyaring tugas. Klik **Semua** untuk kembali ke seluruh agenda minggu tersebut. |
| **Daftar Tugas** | Cari judul atau mata kuliah dan pilih filter status. Klik baris tugas untuk membuka detail. |
| **Kalender** | Gunakan panah untuk berpindah bulan. Klik **Hari ini** untuk kembali ke bulan berjalan. Pilih tugas pada kalender atau agenda di bawahnya. |
| **Notifikasi** | Periksa tenggat tugas yang masih aktif, termasuk yang sudah lewat. Klik tugas untuk membuka detailnya. |

### 5. Selesaikan, ubah, atau hapus tugas

**Progres 100% dan status Selesai adalah dua hal berbeda.** Jika dua dari dua subtugas sudah dicentang, progres mencapai 100%. Klik **Tandai selesai** untuk mengonfirmasi penyelesaian. Jika ada subtugas yang masih terbuka, PADU meminta kamu mencentangnya dahulu. Tugas tanpa subtugas bisa langsung diselesaikan.

- **Aktivitas** menampilkan riwayat anggota bergabung dan tugas diselesaikan.
- **Edit tugas** membuka formulir perubahan. Klik **Simpan perubahan** setelah mengedit. Untuk tugas yang sudah selesai, klik **Buka kembali** terlebih dahulu.
- **Hapus tugas** membuka dialog konfirmasi. Penghapusan juga menghilangkan subtugas dan riwayat aktivitas tugas tersebut. Pilih **Batal** atau tekan **Esc** untuk membatalkan.

## Pengembangan dan pengujian

Jalankan perintah dari folder yang berisi `package.json`. Tutup PADU sebelum mengemas ulang karena proses pengemasan mengganti folder hasil sebelumnya.

| Perintah | Fungsi |
|---|---|
| `npm.cmd run check` | Memeriksa tipe TypeScript. |
| `npm.cmd test` | Menguji aturan domain dan layanan menggunakan penyimpanan di memori. |
| `npm.cmd run dev` | Membuka server pengembangan web. Akses alamat yang tercetak di terminal. |
| `npm.cmd run build` | Memeriksa tipe dan membangun antarmuka serta layanan Electron di `dist/`. |
| `npm.cmd run package:win` | Membuat paket Windows x64 di `release/PADU-win32-x64/`. |
| `npm.cmd run test:desktop` | Menguji paket Windows dengan profil sementara dan memperbarui `preview.jpg`. Jalankan setelah pengemasan. |

Untuk membuat dan menguji paket Windows dari kode terbaru, jalankan kedua perintah ini secara berurutan.

```powershell
npm.cmd run package:win
npm.cmd run test:desktop
```

### Kendala umum

| Kendala | Langkah pemeriksaan |
|---|---|
| PowerShell tidak mengenali `npm.cmd` | Pasang Node.js 24, buka ulang terminal, lalu periksa `node -v` dan `npm.cmd -v`. |
| npm tidak menemukan `package.json` | Pindah ke folder utama proyek. Jika menggunakan ZIP, periksa apakah masih ada satu folder di dalam hasil ekstraksi. |
| `PADU.exe` belum ada setelah clone | Jalankan `npm.cmd start` untuk langsung menggunakan aplikasi atau `npm.cmd run package:win` untuk membuat berkas EXE. |
| Data di browser berbeda dari desktop | Buka kembali mode yang dipakai saat membuat tugas. Browser memakai LocalStorage, sedangkan Electron memakai SQLite. |

## Panduan membaca kode

Mulai dari [kelas domain](src/domain/workspace.ts) untuk memahami aturan tugas. Lanjutkan ke [TaskService](src/application/task-service.ts) untuk melihat cara aplikasi memuat, mengubah, dan menyimpan objek.

Contoh alur **Tandai selesai** dimulai dari [GUI React](src/app.tsx). [Preload](preload.cjs) meneruskan perintah ke [proses utama Electron](desktop.cjs). `TaskService.complete()` memeriksa hak pengelola melalui `change()`, lalu `Task.markCompleted()` memeriksa subtugas dan mencatat aktivitas. Jika berhasil, repository menyimpan hasilnya ke SQLite.

## Stack dan desain

- React menangani layar dan event GUI. Vite membangun aplikasi. TypeScript menjalankan aturan bisnis melalui class dan interface.
- Tailwind CSS menyediakan fondasi CSS. Stylesheet PADU mengatur token warna, layout, dan komponen.
- Electron membuka halaman lokal dengan sandbox dan context isolation. React memanggil operasi melalui `preload.cjs`. Proses utama di `desktop.cjs` memeriksa pengirim dan nama operasi sebelum memanggil `TaskService`. SQLite bawaan Node menyimpan satu dokumen JSON ruang kerja di `userData/padu.sqlite`. Setiap perubahan mengganti satu baris secara atomik. IPC sinkron dan penyimpanan satu dokumen ditujukan untuk data kecil satu pengguna.
- Pratinjau web memakai `LocalStorageTaskRepository` di browser. Data lama di browser tetap terpisah. Belum ada impor otomatis, akun, undangan daring atau sinkronisasi.
- Logo PADU dan Poppins berasal dari versi referensi desktop yang sudah memuat ekspor mark Figma dan font berlisensi SIL OFL. Palet mempergunakan krem `#FBF8EF` dan oranye `#F27136` dari mark, dengan navy `#153A51` dan teal `#226D7C` dari palet prototipe desktop. Referensi Figma asli tidak diubah. Nilai style Figma selain yang dibawa aset tersimpan belum dapat diverifikasi langsung.

ENERGY 2 / RHYTHM 3 / MOTION 2. Navigasi navy membatasi kanvas krem. Sapaan, tombol oranye **Tugas Baru**, dan tenggat berbagi satu bidang biru-teal bermotif PADU. Angka progres memisahkan ringkasan dari daftar tugas. Agenda tujuh hari hanya mencakup tugas aktif mulai hari ini. Tugas terlambat tetap terlihat di fokus dan notifikasi.

GSAP mengurutkan sapaan, motif dan ringkasan. Lenis memakai ticker GSAP dan memperbarui ScrollTrigger. Reduced motion menonaktifkan keduanya. Three.js tidak diperlukan untuk agenda dua dimensi. Ikon Solar oleh 480 Design melalui Iconify, lisensi CC BY 4.0 di public/Solar.txt.

## Class diagram

```mermaid
classDiagram
    direction TB
    class Task {
        -details
        -status
        -subtasks
        -members
        -events
        +calculateProgress()
        +markCompleted()
        +reopen()
    }
    class Subtask {
        -completed
        +setCompleted()
    }
    class User {
        -name
        +rename()
    }
    class TaskMembership {
        +userId
        +role
        +canManageTask()
    }
    class TaskEvent {
        <<abstract>>
        +kind
        +describe()
    }
    class MemberJoined {
        +describe()
    }
    class TaskCompleted {
        +describe()
    }
    Task "1" *-- "0..*" Subtask
    Task "1" -- "1..*" TaskMembership
    TaskMembership "0..*" --> "1" User
    Task "1" *-- "0..*" TaskEvent
    TaskEvent <|-- MemberJoined
    TaskEvent <|-- TaskCompleted
```

| Kelas konkret | State utama | Behavior dan tanggung jawab |
|---|---|---|
| `Task` | Judul, tenggat, status, subtugas, anggota, aktivitas | Memvalidasi metadata dan mengendalikan perubahan status, penyelesaian, serta progres. |
| `Subtask` | Judul dan kondisi centang | Mencatat penyelesaian satu bagian pekerjaan. |
| `User` | ID dan nama | Menjaga identitas pengelola atau anggota. |
| `TaskMembership` | ID pengguna dan peran | Menghubungkan tugas dengan pengguna dan menentukan hak pengelola. |
| `MemberJoined` | ID aktivitas, waktu, dan nama anggota | Menyusun deskripsi ketika anggota ditambahkan. |
| `TaskCompleted` | ID aktivitas, waktu, dan nama pengelola | Menyusun deskripsi ketika tugas diselesaikan. |

## Bukti OOP pada alur aplikasi

| Konsep | Implementasi |
|---|---|
| Encapsulation | Status, checklist, dan riwayat menggunakan field privat pada `Task`. GUI meminta perubahan melalui `TaskService`. |
| Abstraksi dan inheritance | `TaskEvent` merupakan kelas abstrak yang diwarisi `MemberJoined` dan `TaskCompleted`. |
| Polymorphism | Tab Aktivitas merender hasil `Task.activity()`, yang memanggil override `describe()` pada setiap objek di koleksi `TaskEvent[]`. Dua jenis aktivitas dipulihkan sebagai instance kelas masing-masing saat data dibaca kembali. |
| Interface | `TaskRepository` mendefinisikan kontrak `load()` dan `save()`. Implementasi web memakai LocalStorage. |
| Exception handling | `ValidationError` menolak input tak valid, `IncompleteSubtasksError` mencegah penyelesaian tugas, dan `StorageError` menandai kegagalan penyimpanan. GUI menampilkan pesan konkret. |
| Koleksi dinamis | `Subtask[]` menyimpan checklist, `TaskEvent[]` menyimpan aktivitas, dan `Map<string, TaskMembership>` mengindeks anggota secara unik. |
| Relasi objek | `Task` mengomposisikan subtugas dan aktivitas. `TaskMembership` menghubungkan task dengan user yang siklus hidupnya terpisah. |
| Event handling | Tombol Tandai selesai memanggil `TaskService.complete()`. Domain memutuskan apakah tugas dapat diselesaikan dan repository menyimpan hasilnya. |

| Prinsip SOLID | Contoh di kode |
|---|---|
| Single Responsibility | `Task` menangani aturan tugas, `TaskService` menjalankan alur perubahan, dan `LocalStorageTaskRepository` menangani serialisasi dan penyimpanan. |
| Open/Closed | Pemanggil `Task.activity()` memakai kontrak `describe()` sehingga alur penyajian tetap sama untuk turunan baru. Jenis baru yang disimpan memerlukan pemetaan jenis saat pemulihan data. |
| Dependency Inversion | Constructor `TaskService` menerima interface `TaskRepository` sehingga pengujian bisa memakai repository di memori dan versi desktop bisa memasang adapter terpisah. |

## Skenario demo

1. Buat **Revisi Proposal** dan isi mata kuliah, tenggat, estimasi, serta prioritas.
2. Tambahkan dua subtugas, lalu klik **Tandai selesai** sebelum keduanya dicentang. Aplikasi menampilkan pesan validasi.
3. Tambahkan anggota. Centang subtugas satu per satu dan periksa progres 50% lalu 100%.
4. Tandai tugas selesai. Buka tab **Aktivitas** untuk memperlihatkan dua override `describe()`.
5. Tutup PADU, jalankan kembali, lalu buka tugas yang sama dari **Daftar Tugas** untuk memeriksa status dan riwayat yang tersimpan.

## Catatan pengujian versi web sebelumnya

| Pemeriksaan | Hasil |
|---|---|
| Build dan kode | Pemeriksaan tipe TypeScript, build produksi Vite, serta dua pengujian domain dan layanan lulus. |
| Beranda dan navigasi | Logo dan Poppins dimuat lokal. Tombol Tugas Baru membuka dialog dari Beranda dan layar lainnya. Tautan pada Fokus berikutnya membuka detail tugas, dan daftar tugas, kalender serta notifikasi mengarah ke layar tujuan. |
| Form dan dialog | Buat, edit, tutup, batal, dan Escape berhasil. Fokus kembali ke pemicu. Judul kosong ditolak dan pilihan prioritas tersimpan. |
| Detail tugas | Tambah, centang, dan hapus subtugas berhasil. Progres mencapai 50%. Tombol selesai menolak checklist terbuka. Membuka kembali dan menghapus tugas berhasil. |
| Anggota dan aktivitas | Anggota dapat ditambahkan dan duplikat ditolak. Dua jenis aktivitas tampil setelah aplikasi dimuat ulang. |
| Daftar dan kalender | Pencarian, filter status, reset, kontrol bulan, tombol Hari ini, serta tautan agenda berhasil. |
| Profil dan penyimpanan | Nama dapat disimpan, input kosong ditolak, dan data rusak menampilkan pesan dan tombol Coba lagi. |
| Aksesibilitas | Ukuran desktop 1440 px dan mobile 360 px diuji di Chromium. Tampilan mobile tidak mengalami overflow horizontal. Navigasi keyboard, Escape, fokus, dan reduced motion diperiksa. Pasangan warna teks utama, status, dan teks hero memenuhi 4,5:1 pada warna yang dihitung. |
| Identitas dan copy | Motif merupakan logo PADU yang tersimpan. Angka dashboard dihitung dari data. Data awal diberi label tugas contoh. Tidak ada klaim pemasaran, testimoni, foto profil sintetis, atau tautan kosong. |
| Hierarki | Gradasi terbatas pada panel utama, ikon menunjukkan fungsi, dan label berbentuk kotak menandai status. Bayangan menandai dialog. Ukuran teks dan ruang memisahkan ringkasan, daftar, dan agenda. |
| Interaksi dan media | Kontrol berbasis elemen HTML, memiliki label dan fokus yang terlihat. Logo memiliki dimensi. Aplikasi memberi pesan saat memuat, saat data kosong, dan saat operasi gagal. Tema mengikuti palet terang PADU. |

## Lingkup UAS

Lembar Soal UAS PBO Revisi menetapkan desktop GUI. Bukti bagian perancangan (18 poin) ada pada diagram, enam kelas konkret dan tabel SOLID. Bagian OOP (38 poin) dapat didemokan lewat validasi checklist dan pemulihan dua jenis aktivitas. Bagian GUI (14 poin) mencakup Beranda, Daftar Tugas, Detail, Kalender, Notifikasi, Profil dan dialog. Bagian program dan presentasi (30 poin) juga meminta laporan dengan pembagian kerja nyata, slide, dan video demo yang melibatkan seluruh anggota. Kumpulkan source, laporan, slide dan video melalui LeADS paling lambat 18 Desember 2026 pukul 23.59 WIB.

Lihat [verifikasi desktop](VERIFIKASI.md) dan [skenario otomatis](verify-desktop.mjs).

