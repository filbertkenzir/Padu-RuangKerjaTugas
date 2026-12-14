export class ValidationError extends Error {}
export class IncompleteSubtasksError extends Error {}
export class NotFoundError extends Error {}
export class StorageError extends Error {}

export const priorities = ['Rendah', 'Sedang', 'Tinggi'] as const;
export const statuses = ['Belum dikerjakan', 'Sedang berlangsung', 'Selesai'] as const;
export type Priority = typeof priorities[number];
export type Status = typeof statuses[number];

export interface TaskInput {
  title: string;
  course: string;
  description: string;
  dueDate: string;
  estimate: number;
  priority: Priority;
}

export function required(value: string, label: string, max: number) {
  const text = value.trim();
  if (!text || text.length > max) {
    throw new ValidationError(`${label} harus berisi 1 sampai ${max} karakter.`);
  }
  return text;
}

function validateTask(input: TaskInput): TaskInput {
  const title = required(input.title, 'Judul tugas', 90);
  const course = required(input.course, 'Mata kuliah', 70);
  const due = new Date(input.dueDate + 'T12:00:00Z');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate) || !Number.isFinite(due.getTime()) ||
      due.toISOString().slice(0, 10) !== input.dueDate) {
    throw new ValidationError('Pilih tanggal tenggat yang valid.');
  }
  if (!Number.isFinite(input.estimate) || input.estimate < 0 || input.estimate > 999) {
    throw new ValidationError('Estimasi harus di antara 0 dan 999 jam.');
  }
  if (!priorities.includes(input.priority)) throw new ValidationError('Pilih prioritas yang valid.');
  if (input.description.trim().length > 1500) throw new ValidationError('Deskripsi maksimal 1.500 karakter.');
  return {
    title,
    course,
    description: input.description.trim(),
    dueDate: input.dueDate,
    estimate: input.estimate,
    priority: input.priority,
  };
}

export interface UserRecord { id: string; name: string }
export class User {
  readonly id: string;
  #name: string;

  constructor(record: UserRecord) {
    this.id = record.id;
    this.#name = required(record.name, 'Nama', 70);
  }

  get name() { return this.#name; }

  rename(name: string) {
    this.#name = required(name, 'Nama', 70);
  }

  toRecord(): UserRecord { return { id: this.id, name: this.name }; }
}

export interface SubtaskRecord { id: string; title: string; completed: boolean }
export class Subtask {
  readonly id: string;
  readonly title: string;
  #completed: boolean;

  constructor(record: SubtaskRecord) {
    this.id = record.id;
    this.title = required(record.title, 'Subtugas', 120);
    this.#completed = record.completed;
  }

  get completed() { return this.#completed; }
  setCompleted(completed: boolean) { this.#completed = completed; }
  toRecord(): SubtaskRecord { return { id: this.id, title: this.title, completed: this.completed }; }
}

export interface MembershipRecord { userId: string; role: 'owner' | 'member' }
export class TaskMembership {
  constructor(readonly userId: string, readonly role: MembershipRecord['role']) {}
  canManageTask() { return this.role === 'owner'; }
  toRecord(): MembershipRecord { return { userId: this.userId, role: this.role }; }
}

export interface EventRecord {
  id: string;
  date: string;
  actor: string;
  kind: 'joined' | 'completed';
}
export abstract class TaskEvent {
  protected constructor(readonly id: string, readonly date: string, protected readonly actor: string) {}
  abstract readonly kind: EventRecord['kind'];
  abstract describe(): string;
  toRecord(): EventRecord { return { id: this.id, date: this.date, actor: this.actor, kind: this.kind }; }

  static restore(record: EventRecord): TaskEvent {
    switch (record.kind) {
      case 'joined': return new MemberJoined(record.id, record.date, record.actor);
      case 'completed': return new TaskCompleted(record.id, record.date, record.actor);
      default: throw new StorageError('Jenis aktivitas yang tersimpan tidak dikenali.');
    }
  }
}

export class MemberJoined extends TaskEvent {
  override readonly kind = 'joined';
  constructor(id: string, date: string, actor: string) { super(id, date, actor); }
  override describe() { return `${this.actor} bergabung sebagai anggota tugas.`; }
}

export class TaskCompleted extends TaskEvent {
  override readonly kind = 'completed';
  constructor(id: string, date: string, actor: string) { super(id, date, actor); }
  override describe() { return `${this.actor} menandai tugas sebagai selesai.`; }
}

export interface TaskRecord extends TaskInput {
  id: string;
  status: Status;
  subtasks: SubtaskRecord[];
  members: MembershipRecord[];
  events: EventRecord[];
}

export class Task {
  readonly id: string;
  #details: TaskInput;
  #status: Status;
  #subtasks: Subtask[];
  #members: Map<string, TaskMembership>;
  #events: TaskEvent[];

  constructor(record: TaskRecord) {
    this.id = record.id;
    this.#details = validateTask(record);
    if (!statuses.includes(record.status)) throw new StorageError('Status tugas yang tersimpan tidak dikenal.');
    this.#status = record.status;
    this.#subtasks = record.subtasks.map(item => new Subtask(item));
    this.#members = new Map(record.members.map(item => [item.userId, new TaskMembership(item.userId, item.role)]));
    this.#events = record.events.map(TaskEvent.restore);
  }

  get status() { return this.#status; }
  get dueDate() { return this.#details.dueDate; }

  private ensureOpen() {
    if (this.status === 'Selesai') throw new ValidationError('Buka kembali tugas untuk mengubah pekerjaan.');
  }

  update(input: TaskInput) {
    this.ensureOpen();
    this.#details = validateTask(input);
  }

  addSubtask(id: string, title: string) {
    this.ensureOpen();
    this.#subtasks.push(new Subtask({ id, title, completed: false }));
    this.#status = 'Sedang berlangsung';
  }

  setSubtaskCompleted(id: string, completed: boolean) {
    this.ensureOpen();
    const subtask = this.#subtasks.find(item => item.id === id);
    if (!subtask) throw new NotFoundError('Subtugas tidak ditemukan.');
    subtask.setCompleted(completed);
    this.#status = 'Sedang berlangsung';
  }

  removeSubtask(id: string) {
    this.ensureOpen();
    const index = this.#subtasks.findIndex(item => item.id === id);
    if (index < 0) throw new NotFoundError('Subtugas tidak ditemukan.');
    this.#subtasks.splice(index, 1);
  }

  calculateProgress() {
    if (this.status === 'Selesai') return 100;
    if (this.#subtasks.length === 0) return 0;
    const completed = this.#subtasks.filter(item => item.completed).length;
    return Math.round(completed * 100 / this.#subtasks.length);
  }

  canManage(userId: string) { return this.#members.get(userId)?.canManageTask() ?? false; }

  addMember(user: User, eventId: string, date: string) {
    this.ensureOpen();
    if (this.#members.has(user.id)) throw new ValidationError('Pengguna sudah menjadi anggota tugas.');
    this.#members.set(user.id, new TaskMembership(user.id, 'member'));
    this.#events.push(new MemberJoined(eventId, date, user.name));
  }

  markCompleted(actor: User, eventId: string, date: string) {
    this.ensureOpen();
    if (this.#subtasks.some(item => !item.completed)) {
      throw new IncompleteSubtasksError('Centang semua subtugas sebelum menandai tugas selesai.');
    }
    this.#status = 'Selesai';
    this.#events.push(new TaskCompleted(eventId, date, actor.name));
  }

  reopen() {
    if (this.status !== 'Selesai') throw new ValidationError('Tugas ini masih terbuka.');
    this.#status = this.#subtasks.length ? 'Sedang berlangsung' : 'Belum dikerjakan';
  }

  activity() {
    return this.#events.map(event => ({
      id: event.id, date: event.date, kind: event.kind, description: event.describe(),
    })).reverse();
  }

  toRecord(): TaskRecord {
    return {
      ...this.#details, id: this.id, status: this.status,
      subtasks: this.#subtasks.map(item => item.toRecord()),
      members: [...this.#members.values()].map(item => item.toRecord()),
      events: this.#events.map(item => item.toRecord()),
    };
  }
}
