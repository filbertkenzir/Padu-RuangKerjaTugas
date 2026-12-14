const { app, BrowserWindow, ipcMain } = require('electron');
const { DatabaseSync } = require('node:sqlite');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

class SQLiteTaskRepository {
  constructor(file, seed) {
    this.db = new DatabaseSync(file);
    this.db.exec('CREATE TABLE IF NOT EXISTS workspace (id INTEGER PRIMARY KEY CHECK(id=1), data TEXT NOT NULL)');
    if (!this.db.prepare('SELECT id FROM workspace').get()) this.save(seed());
  }
  load() {
    return JSON.parse(this.db.prepare('SELECT data FROM workspace WHERE id=1').get().data);
  }
  save(record) {
    this.db.prepare('INSERT OR REPLACE INTO workspace VALUES (1, ?)').run(JSON.stringify(record));
  }
  close() { this.db.close(); }
}

async function launch() {
  const { TaskService, demoWorkspace } = await import('./dist/service/desktop.js');
  const page = pathToFileURL(path.join(__dirname, 'dist/index.html')).href;
  const win = new BrowserWindow({
    width: 1360, height: 880, minWidth: 360, minHeight: 560,
    backgroundColor: '#fbf8ef', show: false,
    webPreferences: { sandbox: true, contextIsolation: true, nodeIntegration: false,
      preload: path.join(__dirname, 'preload.cjs') }
  });
  win.removeMenu();
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', event => event.preventDefault());
  const methods = new Set(['list','create','update','delete','addMember','addSubtask',
    'removeSubtask','setSubtask','complete','reopen','renameProfile']);
  let repository, service;
  ipcMain.on('padu:task', (event, method, args) => {
    try {
      if (event.senderFrame !== win.webContents.mainFrame ||
          event.senderFrame.url.split('#')[0] !== page || !methods.has(method)) {
        throw new Error('Permintaan tidak dikenali.');
      }
      if (!service) {
        repository = new SQLiteTaskRepository(path.join(app.getPath('userData'), 'padu.sqlite'), demoWorkspace);
        service = new TaskService(repository);
      }
      event.returnValue = { value: service[method](...args) };
    } catch (error) {
      event.returnValue = { error: error.message };
    }
  });
  app.once('will-quit', () => repository?.close());
  win.once('ready-to-show', () => win.show());
  await win.loadURL(page);
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => {
    const win = BrowserWindow.getAllWindows()[0];
    win?.restore();
    win?.focus();
  });
  app.on('window-all-closed', () => app.quit());
  app.whenReady().then(launch).catch(error => {
    require('electron').dialog.showErrorBox('PADU gagal dibuka', error.message);
    app.quit();
  });
}
