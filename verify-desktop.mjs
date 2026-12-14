import { _electron as electron } from 'playwright-core';
import { mkdtemp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';

const dir = await mkdtemp(join(tmpdir(), 'padu-test-'));
const errors = [];
let app, page;
async function open(expected = '.hero') {
  app = await electron.launch({
    executablePath: resolve('release/PADU-win32-x64/PADU.exe'),
    args: ['--user-data-dir=' + dir], timeout: 16000
  });
  page = await app.firstWindow();
  page.setDefaultTimeout(4500);
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  await page.waitForSelector(expected);
  assert.equal(await page.evaluate(() => typeof window.padu), 'function');
  assert.equal(await page.evaluate(() => typeof window.require), 'undefined');
}
const at = selector => page.locator(selector).first();
const click = selector => at(selector).click();
const press = name => page.getByRole('button', {name, exact:true}).click();
async function nav(key) {
  await click('.nav-link[href="#' + key + '"]');
  await at('.nav-link[aria-current][href="#' + key + '"]').waitFor();
}
async function layout() {
  await page.evaluate(() => document.fonts.ready);
  assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url());
}
try {
  await open();
  await page.keyboard.press('Tab');
  assert(await page.locator(':focus-visible').count());
  await page.keyboard.press('Enter');
  await layout();
  await page.evaluate(() => window.scrollTo(0,0));
  await page.screenshot({path:'preview.jpg',type:'jpeg',quality:90,scale:'css'});
  await click('.text-link');
  await at('.search').waitFor();
  await nav('beranda');
  for (let i=0;i<7;i++) {
    const day = page.locator('.week button').nth(i);
    await day.click();
    assert.equal(await day.getAttribute('aria-pressed'), 'true');
  }
  await press('Semua');
  await click('.deadline-row');
  await click('.brand');
  await click('.focus-link');
  await click('.back-link');
  for (const status of await page.locator('.segmented button').all()) await status.click();
  await at('input[type=search]').fill('zzz-test');
  await press('Reset filter');
  await click('.task-row');
  await nav('beranda');
  await click('.calendar-link');
  await at('.calendar-grid').waitFor();
  await press('Bulan berikutnya');
  await press('Bulan sebelumnya');
  await press('Hari ini');
  if (!await page.locator('.calendar-day a').count()) await press('Bulan berikutnya');
  await click('.calendar-day a');
  await nav('kalender');
  await at('.calendar-grid').waitFor();
  if (!await page.locator('.calendar-agenda a').count()) await press('Bulan berikutnya');
  await click('.calendar-agenda a');
  await click('.notification-button');
  await click('.deadline-row');
  await click('.profile-link');
  await at('main input').fill('');
  await press('Simpan nama');
  await at('.error').waitFor();
  await at('main input').fill('Uji PADU');
  await press('Simpan nama');
  await nav('beranda');
  await click('.hero-link');
  await press('Tugas Baru');
  await page.keyboard.press('Escape');
  await page.waitForSelector('dialog',{state:'detached'});
  await press('Tugas Baru');
  await press('Tutup dialog');
  await press('Tugas Baru');
  await press('Buat tugas');
  await at('dialog .error').waitFor();
  for (const [name,value] of Object.entries({ title:'Tes lokal',course:'PBO',dueDate:'2027-02-14',estimate:'2',description:'Uji simpan' }))
    await at('[name='+name+']').fill(value);
  await at('select').selectOption('Tinggi');
  await press('Buat tugas');
  await press('Edit tugas');
  await at('[name=title]').fill('Tes perubahan');
  await press('Simpan perubahan');
  for (const title of ['Satu','Dua']) {
    await at('[name=text]').fill(title);
    await press('Tambah');
  }
  await press('Hapus subtugas Dua');
  await press('Tandai selesai');
  await at('.detail-error').waitFor();
  await click('input[type=checkbox]');
  await press('Anggota');
  for (let i=0; i<2; i++) {
    await at('[name=text]').fill('Anggota uji');
    await press('Tambah');
  }
  await at('.detail-error').waitFor();
  await press('Progres');
  assert.equal(await at('.detail-percentage').innerText(),'100%');
  await press('Ringkasan');
  await press('Tandai selesai');
  await press('Aktivitas');
  assert.equal(await page.locator('.activity-list li').count(),2);
  await app.close();
  await open();
  await page.emulateMedia({reducedMotion:'reduce'});
  await app.evaluate(({BrowserWindow}) => BrowserWindow.getAllWindows()[0].setContentSize(360,740));
  console.log('Viewport', page.viewportSize(), await page.evaluate(() => innerWidth));
  assert.equal(await at('#greeting').textContent(),'Halo, Uji.');
  for (const key of ['beranda','kalender','notifikasi','profil','tugas']) {
    await nav(key);
    await page.waitForFunction(k => document.querySelector('[aria-current=page]').hash==='#'+k,key);
    await layout();
    await press('Tugas Baru');
    await layout();
    await press('Batal');
  }
  await page.getByText('Tes perubahan',{exact:true}).click();
  await layout();
  await press('Aktivitas');
  assert.equal(await page.locator('.activity-list li').count(),2);
  await press('Buka kembali');
  await press('Hapus tugas');
  await click('dialog .danger');
  await at('.search').waitFor();
  assert.equal(await page.getByText('Tes perubahan').count(),0);
  for (let i=0; i<4; i++) {
    await click('.task-row');
    await press('Hapus tugas');
    await click('dialog .danger');
    await at('.search').waitFor();
  }
  await press('Buat tugas pertama');
  await press('Batal');
  await nav('beranda');
  await at('.focus-empty').waitFor();
  await app.close();
  const db = new DatabaseSync(join(dir,'padu.sqlite'));
  try {
    const saved = db.prepare('SELECT data FROM workspace').get().data;
    db.exec("UPDATE workspace SET data='invalid'");
    await open('.error');
    db.prepare('UPDATE workspace SET data=?').run(saved);
    await press('Coba lagi');
    await at('.focus-empty').waitFor();
  } finally { db.close(); }
  assert.deepEqual(errors,[]);
  console.log('PASS Electron, SQLite, GUI, keyboard, responsive, console');
} catch (error) {
  console.error(errors, await page?.locator('body').innerText().catch(()=>'')); throw error;
} finally {
  await app?.close();
}
