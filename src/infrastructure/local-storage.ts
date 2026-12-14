import type { TaskRepository, WorkspaceRecord } from '../application/task-service.ts';
import { StorageError } from '../domain/workspace.ts';
import type { Priority, Status, TaskRecord } from '../domain/workspace.ts';

export function localDate(date: Date) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function demoWorkspace(): WorkspaceRecord {
  const profile = { id: 'local-owner', name: 'Filbert' };
  const tasks = [
    { title: 'Aplikasi Manajemen Tugas PADU', course: 'Pemrograman Berorientasi Objek', days: 3, priority: 'Tinggi', status: 'Sedang berlangsung', checks: 2,
      items: ['Susun class diagram', 'Siapkan desain halaman utama', 'Hubungkan GUI ke layanan tugas', 'Uji skenario presentasi'],
      description: 'Bangun aplikasi untuk mengelola tugas kelompok, membagi pekerjaan, dan memantau progres.' },
    { title: 'Revisi Proposal Penelitian', course: 'Metode Penelitian', days: 5, priority: 'Sedang', status: 'Sedang berlangsung', checks: 1,
      items: ['Rangkum masukan dosen', 'Perbarui metodologi', 'Periksa sitasi'], description: 'Sesuaikan proposal dengan masukan saat presentasi.' },
    { title: 'Laporan Evaluasi Antarmuka', course: 'Interaksi Manusia dan Komputer', days: 7, priority: 'Sedang', status: 'Belum dikerjakan', checks: 0,
      items: ['Kumpulkan hasil evaluasi', 'Susun rekomendasi'], description: 'Dokumentasikan temuan evaluasi antarmuka dan usulan perbaikan.' },
    { title: 'Rancangan Basis Data', course: 'Basis Data', days: -2, priority: 'Rendah', status: 'Selesai', checks: 2,
      items: ['Susun diagram relasi', 'Validasi skema'], description: 'Susun dan periksa rancangan basis data untuk tugas kelompok.' },
  ].map((sample, index): TaskRecord => {
    const due = new Date();
    due.setDate(due.getDate() + sample.days);
    return {
      id: `contoh-${index + 1}`, title: sample.title, course: sample.course, description: sample.description,
      dueDate: localDate(due), estimate: 3, priority: sample.priority as Priority, status: sample.status as Status,
      subtasks: sample.items.map((title, item) => ({ id: `sub-${index}-${item}`, title, completed: item < sample.checks })),
      members: [{ userId: profile.id, role: 'owner' }], events: [],
    };
  });
  return { profile, users: [], tasks };
}

export class LocalStorageTaskRepository implements TaskRepository {
  constructor(private readonly storage: Storage, private readonly key = 'padu.pbo.workspace.v1') {}

  load(): WorkspaceRecord {
    try {
      const raw = this.storage.getItem(this.key);
      if (raw === null) {
        const workspace = demoWorkspace();
        this.save(workspace);
        return workspace;
      }
      const workspace = JSON.parse(raw) as Partial<WorkspaceRecord>;
      if (!workspace.profile || !Array.isArray(workspace.tasks) || !Array.isArray(workspace.users)) {
        throw new StorageError('Format data PADU tidak dikenali.');
      }
      return workspace as WorkspaceRecord;
    } catch (error) {
      if (error instanceof StorageError) throw error;
      throw new StorageError('Data lokal PADU tidak bisa dibaca. Periksa pengaturan penyimpanan browser.');
    }
  }

  save(workspace: WorkspaceRecord) {
    try {
      this.storage.setItem(this.key, JSON.stringify(workspace));
    } catch {
      throw new StorageError('Perubahan gagal disimpan. Periksa kapasitas dan izin penyimpanan browser.');
    }
  }
}

