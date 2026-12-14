import { useEffect, useRef, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { TaskService } from './application/task-service.ts';
import type { TaskView, Workspace } from './application/task-service.ts';
import { priorities, statuses } from './domain/workspace.ts';
import type { Priority, Status, TaskInput } from './domain/workspace.ts';
import { LocalStorageTaskRepository, localDate } from './infrastructure/local-storage.ts';
import { Empty, formatDate, Icon, markUrl, Progress, StatusLabel } from './ui.tsx';
import { useMotion } from './motion';

type Commands = Pick<TaskService, keyof TaskService>;
declare global {
  interface Window { padu?: (method: string, args: unknown[]) => unknown }
}

function connect(): Commands {
  const call = window.padu;
  if (!call) return new TaskService(new LocalStorageTaskRepository(window.localStorage));
  return new Proxy({} as Commands, {
    get: (_, method: string) => (...args: unknown[]) => call(method, args)
  });
}

const navigation = [
  { key: 'beranda', label: 'Beranda', icon: 'home' },
  { key: 'tugas', label: 'Daftar Tugas', icon: 'tasks' },
  { key: 'kalender', label: 'Kalender', icon: 'calendar' },
  { key: 'notifikasi', label: 'Notifikasi', icon: 'bell' },
  { key: 'profil', label: 'Profil', icon: 'user' },
] as const;

type Page = typeof navigation[number]['key'];
type TaskTab = 'Ringkasan' | 'Anggota' | 'Aktivitas' | 'Progres';
type DialogState = { action: 'edit'; task?: TaskView } | { action: 'delete'; task: TaskView };
type RunAction = (action: (service: Commands) => void, success?: string) => string;

function readLocation() {
  const [page, task] = (location.hash.slice(1) || 'beranda').split('/');
  const active = navigation.find(item => item.key === page)?.key ?? 'beranda';
  return { page: active, id: active === 'tugas' ? task : undefined };
}
const taskHref = (id: string) => '#tugas/' + id;

function deadlines(tasks: TaskView[]) {
  return tasks.filter(task => task.status !== 'Selesai');
}

function dueLabel(date: string) {
  const today = localDate(new Date());
  if (date < today) return 'Lewat tenggat';
  if (date === today) return 'Hari ini';
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return date === localDate(tomorrow) ? 'Besok' : formatDate(date);
}

export function App() {
  const service = useRef<Commands | null>(null);
  const [workspace, setWorkspace] = useState<Workspace>();
  const [loadError, setLoadError] = useState('');
  const [route, setRoute] = useState(readLocation);
  const [dialog, setDialog] = useState<DialogState>();
  const [notice, setNotice] = useState('');
  const main = useRef<HTMLElement>(null);
  useMotion(route, !!workspace);

  function refresh() {
    try {
      service.current ??= connect();
      setWorkspace(service.current.list());
      setLoadError('');
    } catch (error) {
      setLoadError(message(error));
    }
  }

  useEffect(() => {
    refresh();
    const onRoute = () => {
      setRoute(readLocation());
      main.current?.focus({ preventScroll: true });
      window.scrollTo({ top: 0 });
    };
    const onStorage = () => refresh();
    window.addEventListener('hashchange', onRoute);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('hashchange', onRoute);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 3400);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const run: RunAction = (action, success) => {
    setNotice('');
    try {
      if (!service.current) return 'Penyimpanan belum siap.';
      action(service.current);
      setWorkspace(service.current.list());
      if (success) setNotice(success);
      return '';
    } catch (error) {
      return message(error);
    }
  };

  const task = workspace?.tasks.find(item => item.id === route.id);
  const openForm = () => setDialog({ action: 'edit' });
  const pageLabel = navigation.find(nav => nav.key === route.page)!.label;
  const unread = workspace ? deadlines(workspace.tasks).filter(item => dueLabel(item.dueDate) !== formatDate(item.dueDate)).length : 0;

  return <div className="app-shell">
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); main.current?.focus(); }}>Ke konten utama</a>
    <aside className="sidebar">
      <a className="brand" href="#beranda" aria-label="PADU, kembali ke Beranda">
        <img src={markUrl} alt="" width="33" height="33" /><span>PADU<span className="brand-caption">Ruang kerja tugas</span></span>
      </a>
      <nav aria-label="Navigasi utama">
        {navigation.map(item => <a key={item.key} className="nav-link" href={'#' + item.key}
          aria-current={route.page === item.key ? 'page' : undefined}><Icon name={item.icon} size={19} /><span>{item.label}</span></a>)}
      </nav>
      <footer className="local-indicator"><Icon name="monitor" size={17} /><span>{window.padu ? 'Lokal di komputer ini' : 'Lokal di browser ini'}</span></footer>
    </aside>
    <div className="app-body">
      <header className="topbar">
        <div className="breadcrumbs"><span>Ruang kerja</span><Icon name="right" size={13} /><strong>{pageLabel}</strong>{task && <><Icon name="right" size={13} /><span className="crumb-detail">Detail</span></>}</div>
        <div className="top-actions">
          {workspace && <a className="profile-link" href="#profil"><Icon name="user" />{workspace.profile.name}</a>}
          <a className="icon-button notification-button" href="#notifikasi" aria-label={unread ? `Notifikasi, ${unread} tenggat dekat atau terlambat` : 'Notifikasi'}>
            <Icon name="bell" size={19} />{unread > 0 && <i aria-hidden="true" />}
          </a>
        </div>
      </header>
      <main id="main-content" ref={main} tabIndex={-1} className="main-content">
        {loadError ? <section className="surface padded"><h1>Penyimpanan belum bisa dibuka</h1><p className="error" role="alert">{loadError}</p><button className="button primary" onClick={refresh}>Coba lagi</button></section>
          : !workspace ? <p role="status">Memuat ruang kerja…</p>
          : <div key={route.page + (route.id ?? '')} className="view">
            {route.page === 'beranda' && <Dashboard workspace={workspace} onCreate={openForm} />}
            {route.page === 'tugas' && !route.id && <TaskList tasks={workspace.tasks} onCreate={openForm} />}
            {route.page === 'tugas' && route.id && (task
              ? <TaskDetail task={task} run={run} onCreate={openForm} onEdit={() => setDialog({ action: 'edit', task })} onDelete={() => setDialog({ action: 'delete', task })} />
              : <section className="surface padded"><Empty title="Tugas tidak ditemukan"><a className="button secondary" href="#tugas">Kembali ke daftar</a><CreateTaskButton onCreate={openForm} /></Empty></section>)}
            {route.page === 'kalender' && <Calendar tasks={workspace.tasks} onCreate={openForm} />}
            {route.page === 'notifikasi' && <Notifications tasks={workspace.tasks} onCreate={openForm} />}
            {route.page === 'profil' && <Profile name={workspace.profile.name} run={run} onCreate={openForm} />}
          </div>}
      </main>
    </div>
    <div className={notice ? 'toast' : 'toast hidden-toast'} role="status">{notice && <><Icon name="circleCheck" />{notice}</>}</div>
    {dialog && <TaskDialog state={dialog} run={run} onClose={() => setDialog(undefined)} />}
  </div>;
}

function message(error: unknown) {
  return error instanceof Error ? error.message : 'Terjadi kesalahan saat memproses perubahan.';
}

function CreateTaskButton({ onCreate, featured = false }: { onCreate: () => void; featured?: boolean }) {
  return <button type="button" className={`button create-task${featured ? ' create-task-featured' : ''}`} onClick={onCreate}>
    <span className="create-icon"><Icon name="plus" size={19} /></span>Tugas Baru
  </button>;
}

function Dashboard({ workspace, onCreate }: { workspace: Workspace; onCreate: () => void }) {
  const { tasks, profile } = workspace;
  const open = deadlines(tasks);
  const completed = tasks.length - open.length;
  const overall = tasks.length ? Math.round(tasks.reduce((sum, task) => sum + task.progress, 0) / tasks.length) : 0;
  const today = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(new Date());
  const active = open.filter(task => task.status === 'Sedang berlangsung').length;
  const next = open[0];
  return <>
    <section className="hero" aria-labelledby="greeting">
      <div className="hero-main"><p className="hero-date"><Icon name="calendar" size={17} />{today}</p>
        <h1 id="greeting" aria-label={'Halo, ' + profile.name.split(' ')[0]}><span aria-hidden="true">Halo,</span> <span aria-hidden="true">{profile.name.split(' ')[0]}<b>.</b></span></h1>
        <p className="hero-copy">{open.length ? <>Ada <strong>{open.length} tugas aktif</strong> di ruang kerjamu.</> : 'Belum ada tugas aktif di ruang kerjamu.'}</p>
        <div className="hero-actions">
          <CreateTaskButton onCreate={onCreate} featured />
          <a className="hero-link" href="#tugas">Lihat daftar tugas <Icon name="right" size={16} /></a>
        </div>
      </div>
      <div className="hero-focus">
        <img className="hero-mark" src={markUrl} width="350" height="350" alt="" fetchPriority="high" />
        <div className="focus-heading"><h2>Fokus berikutnya</h2><span className="focus-symbol"><Icon name="clock" size={19} /></span></div>
        {next ? <>
          <p className="focus-date"><time dateTime={next.dueDate}>{formatDate(next.dueDate, {weekday:'short', day:'numeric', month:'short'})}</time>{dueLabel(next.dueDate) !== formatDate(next.dueDate) && <span>{dueLabel(next.dueDate)}</span>}</p>
          <div className="focus-task">
            <div><h3>{next.title}</h3><p>{next.course} · {next.progress}% selesai</p></div>
            <a className="focus-link" href={taskHref(next.id)} aria-label={`Buka tugas ${next.title}`}><Icon name="right" size={20} /></a>
          </div>
        </> : <p className="focus-empty">Belum ada tenggat aktif.</p>}
      </div>
    </section>
    <div className="stats" aria-label="Ringkasan tugas">
      <Stat icon="layers" label="Tugas aktif" count={open.length} />
      <Stat icon="clock" label="Sedang berlangsung" count={active} />
      <Stat icon="circleCheck" label="Tugas selesai" count={completed} />
      <div className="workspace-progress"><div><span>Progres keseluruhan</span><strong>{overall}%</strong></div>
        <Progress value={overall} label="Progres keseluruhan" />
      </div>
    </div>
    <div className="dashboard-columns">
      <section className="surface dashboard-panel dashboard-tasks">
        <div className="section-heading"><div><h2>Tugas aktif</h2><p>Diurutkan berdasarkan tenggat.</p></div><a className="text-link" href="#tugas">Lihat semua <Icon name="right" size={15} /></a></div>
        {open.length ? <div className="task-rows">{open.slice(0, 4).map(task => <TaskRow key={task.id} task={task} />)}</div>
          : <Empty title="Belum ada tugas aktif" />}
      </section>
      <section className="surface dashboard-panel deadline-panel">
        <Week tasks={open} />
        <a className="calendar-link" href="#kalender"><Icon name="calendar" size={17} />Buka kalender <Icon name="right" size={16} /></a>
      </section>
    </div>
    {tasks.some(task => task.id.startsWith('contoh-')) && <p className="demo-note">Ruang kerja ini memuat tugas contoh yang bisa diedit atau dihapus.</p>}
  </>;
}

function Week({ tasks }: { tasks: TaskView[] }) {
  const [selected, select] = useState('');
  const days = Array.from({length: 7}, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return localDate(date);
  });
  const agenda = tasks.filter(task => selected ? task.dueDate === selected : days.includes(task.dueDate));
  return <>
    <div className="section-heading"><h2>Agenda 7 hari</h2>
      <button className="text-link" disabled={!selected} onClick={() => select('')}>Semua</button></div>
    <div className="week">{days.map(day => {
      const count = tasks.filter(task => task.dueDate === day).length;
      return <button key={day} aria-pressed={selected === day} aria-label={formatDate(day) + ', ' + count + ' tugas'}
        onClick={() => select(day === selected ? '' : day)}>
        {formatDate(day, {weekday:'short'})}<strong>{Number(day.slice(-2))}</strong>{count > 0 && <i />}
      </button>;
    })}</div>
    <div aria-live="polite">{agenda.length ? <DeadlineRows tasks={agenda} /> : <p className="no-due">Tidak ada tenggat {selected ? formatDate(selected) : 'dalam 7 hari ke depan'}.</p>}</div>
  </>;
}

function Stat({ icon, label, count }: { icon: 'layers' | 'clock' | 'circleCheck'; label: string; count: number }) {
  return <div className="stat"><span className={'stat-icon ' + icon}><Icon name={icon} size={22} /></span><div><span>{label}</span><strong>{count}</strong></div></div>;
}

function TaskRow({ task }: { task: TaskView }) {
  return <a className="task-row" href={taskHref(task.id)}>
    <span className="task-icon"><Icon name="tasks" size={21} /></span>
    <div className="task-info"><strong>{task.title}</strong><small>{task.course} · <time dateTime={task.dueDate}>{formatDate(task.dueDate)}</time> · {task.members.length} anggota</small></div>
    <div className="task-progress"><span>{task.progress}%</span><Progress value={task.progress} label={'Progres ' + task.title} /></div>
    <StatusLabel status={task.status} />
    <Icon name="right" size={17} />
  </a>;
}

function DeadlineRows({ tasks }: { tasks: TaskView[] }) {
  if (!tasks.length) return <Empty title="Belum ada tenggat aktif" />;
  return <div className="deadline-rows">{tasks.map(task => <a key={task.id} className="deadline-row" href={taskHref(task.id)}>
    <span className="date-chip"><strong>{formatDate(task.dueDate, { day: 'numeric' })}</strong><small>{formatDate(task.dueDate, { month: 'short' })}</small></span>
    <span className="deadline-info"><strong>{task.title}</strong><small className={dueLabel(task.dueDate) === 'Lewat tenggat' ? 'overdue' : ''}>{dueLabel(task.dueDate)} · {task.priority}</small></span>
    <Icon name="right" size={16} />
  </a>)}</div>;
}

function PageHeading({ title, children, onCreate }: { title: string; children?: ReactNode; onCreate: () => void }) {
  return <div className="page-heading"><div><h1>{title}</h1>{children && <p>{children}</p>}</div><CreateTaskButton onCreate={onCreate} /></div>;
}

function TaskList({ tasks, onCreate }: { tasks: TaskView[]; onCreate: () => void }) {
  const [filter, setFilter] = useState<Status | 'Semua'>('Semua');
  const [query, setQuery] = useState('');
  const matching = tasks.filter(task => (filter === 'Semua' || task.status === filter) &&
    (task.title + ' ' + task.course).toLocaleLowerCase('id-ID').includes(query.trim().toLocaleLowerCase('id-ID')));
  return <>
    <PageHeading title="Daftar tugas" onCreate={onCreate}>Kelola tugas dan pantau progres pekerjaan kelompok.</PageHeading>
    <section className="surface padded">
      <div className="list-controls"><div className="segmented" aria-label="Filter status">
        {(['Semua', ...statuses] as const).map(status => <button key={status} aria-pressed={status === filter}
          onClick={() => setFilter(status)}>{status}</button>)}
      </div><label className="search"><Icon name="search" size={18} /><span>Cari tugas</span><input type="search" value={query}
        onChange={event => setQuery(event.target.value)} /></label></div>
      {matching.length ? <div className="task-rows">{matching.map(task => <TaskRow key={task.id} task={task} />)}</div> : <Empty
        title={tasks.length ? 'Tidak ada tugas yang cocok' : 'Belum ada tugas'}>
        {tasks.length ? <button className="button secondary" onClick={() => { setQuery(''); setFilter('Semua'); }}>Reset filter</button>
          : <button className="button secondary" onClick={onCreate}>Buat tugas pertama</button>}
      </Empty>}
    </section>
  </>;
}

function TaskDetail({ task, run, onCreate, onEdit, onDelete }: { task: TaskView; run: RunAction; onCreate: () => void; onEdit: () => void; onDelete: () => void }) {
  const [tab, setTab] = useState<TaskTab>('Ringkasan');
  const [error, setError] = useState('');
  const closed = task.status === 'Selesai';
  const done = task.subtasks.filter(item => item.completed).length;
  function submitText(event: FormEvent<HTMLFormElement>, action: (service: Commands, value: string) => void, success: string) {
    event.preventDefault();
    const form = event.currentTarget;
    const value = String(new FormData(form).get('text') ?? '');
    const result = run(service => action(service, value), success);
    setError(result);
    if (!result) form.reset();
  }

  return <>
    <div className="detail-toolbar"><a className="back-link" href="#tugas"><Icon name="back" size={19} />Daftar tugas</a><CreateTaskButton onCreate={onCreate} /></div>
    <section className="detail-banner">
      <div><p>{task.course}</p><h1>{task.title}</h1><StatusLabel status={task.status} /></div>
      <div className="detail-actions">
        {!closed && <button className="button secondary" onClick={onEdit}><Icon name="edit" size={17} />Edit tugas</button>}
        <button className="button primary" onClick={() => setError(run(service => closed ? service.reopen(task.id) : service.complete(task.id),
          closed ? 'Tugas dibuka kembali.' : 'Tugas ditandai selesai.'))}><Icon name="check" size={18} />{closed ? 'Buka kembali' : 'Tandai selesai'}</button>
      </div>
    </section>
    {error && <p className="error detail-error" role="alert">{error}</p>}
    <div className="detail-layout">
      <section className="surface padded">
        <div className="segmented detail-tabs" aria-label="Bagian detail tugas">
          {(['Ringkasan', 'Anggota', 'Aktivitas', 'Progres'] as const).map(item => <button key={item} aria-pressed={tab === item}
            onClick={() => { setTab(item); setError(''); }}>{item}</button>)}
        </div>
        {tab === 'Ringkasan' && <>
          <h2>Deskripsi</h2><p className="description">{task.description || 'Deskripsi belum ditambahkan.'}</p>
          <div className="section-heading checklist-heading"><h2>Subtugas</h2><span>{done}/{task.subtasks.length} selesai</span></div>
          {task.subtasks.length ? <ul className="checklist">{task.subtasks.map(item => <li key={item.id}>
            <label><input type="checkbox" checked={item.completed} disabled={closed}
              onChange={event => setError(run(service => service.setSubtask(task.id, item.id, event.target.checked)))} />
              <span>{item.title}</span></label>
            {!closed && <button type="button" className="icon-button remove" aria-label={'Hapus subtugas ' + item.title}
              onClick={() => setError(run(service => service.removeSubtask(task.id, item.id), 'Subtugas dihapus.'))}><Icon name="trash" size={17} /></button>}
          </li>)}</ul> : <p className="description">Belum ada subtugas.</p>}
          {!closed && <form className="inline-form" noValidate onSubmit={event => submitText(event,
            (service, name) => service.addSubtask(task.id, name), 'Subtugas ditambahkan.')}>
            <label>Judul subtugas<input name="text" placeholder="Contoh: Susun class diagram" maxLength={120} /></label>
            <button className="button secondary"><Icon name="plus" size={17} />Tambah</button>
          </form>}
        </>}
        {tab === 'Anggota' && <>
          <h2>Anggota tugas</h2>
          <ul className="plain-list">{task.members.map(member => <li key={member.userId}><Icon name="user" />
            <strong>{member.name}</strong><small>{member.role === 'owner' ? 'Pengelola' : 'Anggota'}</small></li>)}</ul>
          {!closed && <form className="inline-form" noValidate onSubmit={event => submitText(event,
            (service, name) => service.addMember(task.id, name), 'Anggota ditambahkan.')}>
            <label>Nama anggota<input name="text" maxLength={70} /></label><button className="button secondary"><Icon name="plus" size={17} />Tambah</button>
          </form>}
        </>}
        {tab === 'Aktivitas' && <>
          <h2>Riwayat aktivitas</h2>
          {task.activity.length ? <ul className="plain-list activity-list">{task.activity.map(item => <li key={item.id}>
            <Icon name={item.kind === 'joined' ? 'user' : 'circleCheck'} /><div><strong>{item.description}</strong>
              <small>{formatDate(item.date, { dateStyle: 'medium', timeStyle: 'short' })}</small></div></li>)}</ul> : <Empty title="Belum ada aktivitas" />}
        </>}
        {tab === 'Progres' && <>
          <h2>Progres tugas</h2><p className="detail-percentage">{task.progress}%</p>
          <Progress value={task.progress} label="Progres tugas" /><p className="description">{done} dari {task.subtasks.length} subtugas selesai.</p>
        </>}
      </section>
      <aside className="surface padded detail-meta">
        <h2>Informasi tugas</h2><dl><div><dt>Tenggat</dt><dd>{formatDate(task.dueDate, { dateStyle: 'long' })}</dd></div>
          <div><dt>Prioritas</dt><dd>{task.priority}</dd></div><div><dt>Estimasi</dt><dd>{task.estimate} jam</dd></div></dl>
        <button className="button danger-outline" onClick={onDelete}><Icon name="trash" size={17} />Hapus tugas</button>
      </aside>
    </div>
  </>;
}

function TaskDialog({ state, run, onClose }: { state: DialogState; run: RunAction; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [error, setError] = useState('');
  const task = state.task;
  const deleting = state.action === 'delete';
  useEffect(() => {
    const element = ref.current;
    const previousFocus = document.activeElement;
    element?.showModal();
    element?.querySelector<HTMLElement>(deleting ? '.dialog-actions button' : 'input[name=title]')?.focus();
    return () => {
      element?.close();
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [deleting]);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    let target = '';
    const data = new FormData(event.currentTarget);
    const estimate = event.currentTarget.elements.namedItem('estimate');
    const input: TaskInput = {
      title: String(data.get('title') ?? ''), course: String(data.get('course') ?? ''),
      description: String(data.get('description') ?? ''), dueDate: String(data.get('dueDate') ?? ''),
      estimate: estimate instanceof HTMLInputElement && estimate.validity.badInput ? NaN : Number(data.get('estimate') || 0),
      priority: String(data.get('priority')) as Priority,
    };
    const result = run(service => {
      if (deleting) service.delete(state.task.id);
      else if (task) service.update(task.id, input);
      else target = service.create(input);
    }, deleting ? 'Tugas dihapus.' : task ? 'Perubahan disimpan.' : 'Tugas baru dibuat.');
    if (result) { setError(result); return; }
    onClose();
    if (deleting) location.hash = 'tugas';
    if (target) location.hash = taskHref(target);
  }

  return <dialog ref={ref} className="task-dialog" aria-labelledby="dialog-title" onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="section-heading"><h2 id="dialog-title">{deleting ? 'Hapus tugas?' : task ? 'Edit tugas' : 'Tugas baru'}</h2>
      <button className="icon-button" type="button" aria-label="Tutup dialog" onClick={onClose}><Icon name="cross" /></button></div>
    <form noValidate onSubmit={submit}>
      {deleting ? <p className="description">Tugas <strong>{state.task.title}</strong> beserta subtugas dan riwayat aktivitasnya akan dihapus.</p> : <>
        <label>Judul tugas<input name="title" maxLength={90} required defaultValue={task?.title} /></label>
        <label>Mata kuliah<input name="course" maxLength={70} required defaultValue={task?.course} /></label>
        <label>Deskripsi <small>(opsional)</small><textarea name="description" rows={3} maxLength={1500} defaultValue={task?.description} /></label>
        <div className="form-columns">
          <label>Tenggat<input type="date" name="dueDate" required defaultValue={task?.dueDate} /></label>
          <label>Estimasi (jam)<input type="number" name="estimate" min={0} max={999} step="any" defaultValue={task?.estimate ?? 0} /></label>
        </div>
        <label>Prioritas<select name="priority" defaultValue={task?.priority ?? 'Sedang'}>{priorities.map(item => <option key={item}>{item}</option>)}</select></label>
      </>}
      {error && <p className="error" role="alert">{error}</p>}
      <div className="dialog-actions"><button type="button" className="button secondary" onClick={onClose}>Batal</button>
        <button className={'button ' + (deleting ? 'danger' : 'primary')}>{deleting ? 'Hapus tugas' : task ? 'Simpan perubahan' : 'Buat tugas'}</button>
      </div>
    </form>
  </dialog>;
}

function Calendar({ tasks, onCreate }: { tasks: TaskView[]; onCreate: () => void }) {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const year = month.getFullYear(), index = month.getMonth();
  const offset = (month.getDay() + 6) % 7;
  const length = new Date(year, index + 1, 0).getDate();
  const current = localDate(new Date());
  const days = Array.from({ length: Math.ceil((offset + length) / 7) * 7 }, (_, position) => position - offset + 1);
  const monthTasks = tasks.filter(task => task.dueDate.slice(0, 7) === localDate(month).slice(0, 7));
  const monthName = formatDate(localDate(month), { month: 'long', year: 'numeric' });
  return <>
    <PageHeading title="Kalender" onCreate={onCreate}>Lihat jadwal tenggat tugas per bulan.</PageHeading>
    <section className="surface padded">
      <div className="section-heading calendar-heading"><h2>{monthName}</h2><div className="calendar-controls">
        <button className="icon-button" aria-label="Bulan sebelumnya" onClick={() => setMonth(new Date(year, index - 1, 1))}><Icon name="left" /></button>
        <button className="button secondary" onClick={() => setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1))}>Hari ini</button>
        <button className="icon-button" aria-label="Bulan berikutnya" onClick={() => setMonth(new Date(year, index + 1, 1))}><Icon name="right" /></button>
      </div></div>
      <div className="calendar-grid" aria-label={'Kalender ' + monthName}>
        {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(day => <span className="week-day" key={day}>{day}</span>)}
        {days.map(day => {
          if (day < 1 || day > length) return <span key={day} className="calendar-blank" aria-hidden="true" />;
          const date = localDate(new Date(year, index, day));
          return <div key={day} className={'calendar-day' + (date === current ? ' calendar-today' : '')}>
            <time dateTime={date}>{day}</time>
            {monthTasks.filter(task => task.dueDate === date).map(task => <a key={task.id} href={taskHref(task.id)} title={task.title}>{task.title}</a>)}
          </div>;
        })}
      </div>
      <div className="calendar-agenda"><h3>Agenda bulan ini</h3><DeadlineRows tasks={monthTasks} /></div>
    </section>
  </>;
}

function Notifications({ tasks, onCreate }: { tasks: TaskView[]; onCreate: () => void }) {
  return <><PageHeading title="Notifikasi" onCreate={onCreate}>Pengingat tenggat untuk tugas yang belum selesai.</PageHeading>
    <section className="surface padded"><h2>Tenggat tugas</h2><DeadlineRows tasks={deadlines(tasks)} /></section></>;
}

function Profile({ name, run, onCreate }: { name: string; run: RunAction; onCreate: () => void }) {
  const [value, setValue] = useState(name);
  const [error, setError] = useState('');
  return <><PageHeading title="Profil" onCreate={onCreate}>Atur nama yang tampil di ruang kerja dan riwayat aktivitas.</PageHeading>
    <section className="surface padded profile-panel"><div className="profile-header"><span className="section-icon"><Icon name="user" size={24} /></span>
      <div><h2>Profil lokal</h2><p>{window.padu ? 'Data tersimpan di SQLite pada komputer ini.' : 'Data tersimpan di browser ini.'}</p></div></div>
      <form noValidate onSubmit={event => { event.preventDefault(); setError(run(service => service.renameProfile(value), 'Nama profil disimpan.')); }}>
        <label>Nama pengguna<input value={value} maxLength={70} onChange={event => setValue(event.target.value)} /></label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="button primary">Simpan nama</button>
      </form>
    </section></>;
}

