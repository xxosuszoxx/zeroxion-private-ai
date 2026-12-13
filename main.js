const { app, BrowserWindow, ipcMain, shell, dialog, session } = require('electron');
const path = require('path');
const fs = require('fs');
const { autoUpdater } = require('electron-updater');

let win;
let downloadDirectory = '';
const activeDownloads = new Map();
let nextDownloadId = 1;

function sendToRenderer(channel, payload) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
}

function safeFileName(name) {
  const cleaned = path.basename(String(name || 'download'))
    .replace(/[<>:"/\\|?*\x00-\x1F]/g, '_')
    .trim();
  return cleaned || 'download';
}

function uniqueDownloadPath(directory, fileName) {
  const safeName = safeFileName(fileName);
  const ext = path.extname(safeName);
  const base = path.basename(safeName, ext);
  let target = path.join(directory, safeName);
  let suffix = 1;
  while (fs.existsSync(target)) {
    target = path.join(directory, `${base} (${suffix++})${ext}`);
  }
  return target;
}

function getDownloadDirectory() {
  if (!downloadDirectory) downloadDirectory = app.getPath('downloads');
  return downloadDirectory;
}

function publishDownload(item, id, state) {
  const total = item.getTotalBytes();
  const received = item.getReceivedBytes();
  sendToRenderer('zx:download-progress', {
    id,
    filename: path.basename(item.getSavePath() || item.getFilename()),
    savePath: item.getSavePath(),
    received,
    total,
    percent: total > 0 ? Math.min(100, Math.round((received / total) * 100)) : 0,
    state
  });
}

function installDownloadHandling() {
  session.defaultSession.on('will-download', (_event, item) => {
    const id = String(nextDownloadId++);
    const target = uniqueDownloadPath(getDownloadDirectory(), item.getFilename());
    item.setSavePath(target);

    const record = { id, item, savePath: target, state: 'downloading' };
    activeDownloads.set(id, record);

    sendToRenderer('zx:download-started', {
      id,
      filename: path.basename(target),
      savePath: target,
      received: 0,
      total: item.getTotalBytes(),
      percent: 0,
      state: 'downloading'
    });

    item.on('updated', (_event, state) => {
      record.state = item.isPaused() ? 'paused' : (state === 'interrupted' ? 'interrupted' : 'downloading');
      publishDownload(item, id, record.state);
    });

    item.once('done', (_event, state) => {
      record.state = state;
      publishDownload(item, id, state);
      sendToRenderer('zx:download-done', {
        id,
        filename: path.basename(target),
        savePath: target,
        state,
        received: item.getReceivedBytes(),
        total: item.getTotalBytes()
      });
      if (state !== 'progress') activeDownloads.delete(id);
    });
  });
}

function createWindow() {
  win = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 760,
    minHeight: 600,
    backgroundColor: '#050505',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  win.loadFile('index.html');
  win.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
  win.on('closed', () => { win = null; });
}

app.whenReady().then(() => {
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-available', info => sendToRenderer('zx:update-available', info));
  autoUpdater.on('update-downloaded', info => sendToRenderer('zx:update-downloaded', info));
  autoUpdater.on('error', err => sendToRenderer('zx:update-error', err.message));

  ipcMain.handle('zx:check-updates', async () => {
    try { return await autoUpdater.checkForUpdates(); }
    catch (e) { sendToRenderer('zx:update-error', e.message); return null; }
  });
  ipcMain.handle('zx:download-update', () => autoUpdater.downloadUpdate());
  ipcMain.handle('zx:install-update', () => autoUpdater.quitAndInstall());

  ipcMain.handle('zx:download-pause', (_event, id) => {
    const record = activeDownloads.get(String(id));
    if (!record || record.state !== 'downloading') return false;
    record.item.pause();
    record.state = 'paused';
    publishDownload(record.item, record.id, 'paused');
    return true;
  });

  ipcMain.handle('zx:download-resume', (_event, id) => {
    const record = activeDownloads.get(String(id));
    if (!record || !record.item.isPaused()) return false;
    record.item.resume();
    record.state = 'downloading';
    publishDownload(record.item, record.id, 'downloading');
    return true;
  });

  ipcMain.handle('zx:download-cancel', (_event, id) => {
    const record = activeDownloads.get(String(id));
    if (!record) return false;
    record.item.cancel();
    record.state = 'cancelled';
    activeDownloads.delete(String(id));
    sendToRenderer('zx:download-done', {
      id: record.id,
      filename: path.basename(record.savePath),
      savePath: record.savePath,
      state: 'cancelled'
    });
    return true;
  });

  ipcMain.handle('zx:download-choose-folder', async () => {
    const result = await dialog.showOpenDialog(win, {
      title: 'Pilih folder download Zeroxion',
      properties: ['openDirectory', 'createDirectory']
    });
    if (result.canceled || !result.filePaths[0]) return { canceled: true, path: getDownloadDirectory() };
    downloadDirectory = result.filePaths[0];
    return { canceled: false, path: downloadDirectory };
  });

  ipcMain.handle('zx:download-open-folder', async () => {
    const folder = getDownloadDirectory();
    await fs.promises.mkdir(folder, { recursive: true });
    return shell.openPath(folder);
  });

  ipcMain.handle('zx:download-open-file', async (_event, filePath) => {
    if (typeof filePath !== 'string' || !filePath) return 'Invalid file path';
    const recordPath = [...activeDownloads.values()].find(x => x.savePath === filePath)?.savePath;
    const candidate = recordPath || filePath;
    return shell.openPath(candidate);
  });

  installDownloadHandling();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
