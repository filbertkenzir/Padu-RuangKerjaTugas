import assert from 'node:assert/strict';
import test from 'node:test';
import { TaskService } from '../src/application/task-service.ts';
import { IncompleteSubtasksError, ValidationError } from '../src/domain/workspace.ts';

class MemoryRepository {
  #record = { profile: { id: 'owner', name: 'Pengelola Demo' }, users: [], tasks: [] };
  load() { return structuredClone(this.#record); }
  save(record) { this.#record = structuredClone(record); }
}

const input = {
  title: 'Revisi Proposal', course: 'PBO', description: '',
  dueDate: '2026-12-18', priority: 'Sedang', estimate: 3,
};

test('status terkunci sampai checklist tuntas, aktivitas pulih sebagai objek polymorphic', () => {
  const repository = new MemoryRepository();
  const service = new TaskService(repository);
  const id = service.create(input);
  assert.equal(service.list().tasks[0].status, 'Belum dikerjakan');
  service.addSubtask(id, 'Susun diagram');
  service.addSubtask(id, 'Tulis kesimpulan');
  assert.throws(() => service.complete(id), IncompleteSubtasksError);
  assert.equal(service.list().tasks[0].status, 'Sedang berlangsung');

  const [first, second] = service.list().tasks[0].subtasks;
  service.setSubtask(id, first.id, true);
  assert.equal(service.list().tasks[0].progress, 50);
  service.addMember(id, 'Anggota Demo');
  assert.throws(() => service.addMember(id, 'anggota demo'), ValidationError);
  service.setSubtask(id, second.id, true);
  service.complete(id);

  const restored = new TaskService(repository).list().tasks[0];
  assert.equal(restored.progress, 100);
  assert.equal(restored.status, 'Selesai');
  assert.equal(restored.members.length, 2);
  assert.deepEqual(restored.activity.map(event => event.description), [
    'Pengelola Demo menandai tugas sebagai selesai.',
    'Anggota Demo bergabung sebagai anggota tugas.',
  ]);
});

test('tanggal tidak valid dan input kosong tidak membentuk data parsial', () => {
  const service = new TaskService(new MemoryRepository());
  assert.throws(() => service.create({ ...input, dueDate: '2026-02-30' }), ValidationError);
  assert.throws(() => service.create({ ...input, title: ' ' }), ValidationError);
  assert.equal(service.list().tasks.length, 0);
});

