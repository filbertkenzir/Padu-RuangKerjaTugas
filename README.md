# PADU Desktop

PADU membantu mahasiswa membuat tugas kelompok, membagi pekerjaan menjadi subtugas, mencatat anggota, dan memantau tenggat serta progres. Aplikasi dimulai dengan empat tugas contoh yang dapat diedit atau dihapus.

## Jalankan di Windows

Buka `release/PADU-win32-x64/PADU.exe`. Saat memindahkan aplikasi, salin seluruh folder PADU-win32-x64 bersama resources dan DLL. Versi ini untuk Windows x64 dan tidak memerlukan server web.

Untuk membangun dari source dengan Node.js 24 di folder ini, jalankan perintah berikut. Tutup PADU sebelum mengemas ulang karena direktori hasil build akan diganti.

```powershell
npm.cmd ci
npm.cmd start
npm.cmd test
npm.cmd run package:win
npm.cmd run test:desktop
```

Untuk pratinjau web saja, jalankan perintah berikut.

```powershell
npm.cmd run dev
```

`npm.cmd run build` memeriksa tipe TypeScript dan membangun aplikasi untuk produksi. `npm.cmd test` menjalankan pengujian domain dan layanan dengan test runner bawaan Node.js.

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
5. Muat ulang halaman. Buka tugas yang sama dan periksa status serta riwayat yang tersimpan.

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

