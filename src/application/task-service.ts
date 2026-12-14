import { NotFoundError, Task, User, ValidationError } from '../domain/workspace.ts';
import type { TaskInput, TaskRecord, UserRecord } from '../domain/workspace.ts';

export interface WorkspaceRecord {
  profile: UserRecord;
  users: UserRecord[];
  tasks: TaskRecord[];
}

export interface TaskRepository {
  load(): WorkspaceRecord;
  save(record: WorkspaceRecord): void;
}

export class TaskService {
  constructor(private readonly repository: TaskRepository) {}

  list() {
    const workspace = this.repository.load();
    const users = new Map([workspace.profile, ...workspace.users].map(record => [record.id, new User(record)]));
    return {
      profile: users.get(workspace.profile.id)!.toRecord(),
      users: workspace.users,
      tasks: workspace.tasks.map(record => {
        const task = new Task(record);
        return {
          ...task.toRecord(), progress: task.calculateProgress(), activity: task.activity(),
          members: record.members.map(member => ({
            ...member, name: users.get(member.userId)?.name ?? 'Anggota',
          })),
        };
      }).sort((first, second) => first.dueDate.localeCompare(second.dueDate)),
    };
  }

  create(input: TaskInput) {
    const workspace = this.repository.load();
    const id = crypto.randomUUID();
    const task = new Task({
      ...input, id, status: 'Belum dikerjakan', subtasks: [], events: [],
      members: [{ userId: workspace.profile.id, role: 'owner' }],
    });
    workspace.tasks.push(task.toRecord());
    this.repository.save(workspace);
    return id;
  }

  update(id: string, input: TaskInput) { this.change(id, task => task.update(input)); }
  addSubtask(id: string, title: string) { this.change(id, task => task.addSubtask(crypto.randomUUID(), title)); }
  setSubtask(id: string, subtaskId: string, checked: boolean) {
    this.change(id, task => task.setSubtaskCompleted(subtaskId, checked));
  }
  removeSubtask(id: string, subtaskId: string) { this.change(id, task => task.removeSubtask(subtaskId)); }

  addMember(id: string, name: string) {
    this.change(id, (task, workspace) => {
      const candidate = new User({ id: crypto.randomUUID(), name });
      const existing = [workspace.profile, ...workspace.users].find(
        user => user.name.toLocaleLowerCase('id-ID') === candidate.name.toLocaleLowerCase('id-ID'),
      );
      const member = existing ? new User(existing) : candidate;
      task.addMember(member, crypto.randomUUID(), new Date().toISOString());
      if (!existing) workspace.users.push(member.toRecord());
    });
  }

  complete(id: string) {
    this.change(id, (task, workspace) => {
      task.markCompleted(new User(workspace.profile), crypto.randomUUID(), new Date().toISOString());
    });
  }

  reopen(id: string) { this.change(id, task => task.reopen()); }

  delete(id: string) {
    const workspace = this.repository.load();
    const index = this.indexOf(workspace, id);
    this.ensureOwner(new Task(workspace.tasks[index]), workspace.profile.id);
    workspace.tasks.splice(index, 1);
    this.repository.save(workspace);
  }

  renameProfile(name: string) {
    const workspace = this.repository.load();
    const user = new User(workspace.profile);
    user.rename(name);
    if (workspace.users.some(member => member.name.toLocaleLowerCase('id-ID') === user.name.toLocaleLowerCase('id-ID'))) {
      throw new ValidationError('Nama ini sudah dipakai anggota lain.');
    }
    workspace.profile = user.toRecord();
    this.repository.save(workspace);
  }

  private indexOf(workspace: WorkspaceRecord, id: string) {
    const index = workspace.tasks.findIndex(item => item.id === id);
    if (index === -1) throw new NotFoundError('Tugas tidak ditemukan.');
    return index;
  }

  private ensureOwner(task: Task, userId: string) {
    if (!task.canManage(userId)) throw new ValidationError('Hanya pengelola yang dapat mengubah tugas.');
  }

  private change(id: string, perform: (task: Task, workspace: WorkspaceRecord) => void) {
    const workspace = this.repository.load();
    const index = this.indexOf(workspace, id);
    const task = new Task(workspace.tasks[index]);
    this.ensureOwner(task, workspace.profile.id);
    perform(task, workspace);
    workspace.tasks[index] = task.toRecord();
    this.repository.save(workspace);
  }
}

export type Workspace = ReturnType<TaskService['list']>;
export type TaskView = Workspace['tasks'][number];

