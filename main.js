const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

let win;

function sendToRenderer(channel, payload) {
  if (win && !win.isDestroyed()) win.webContents.send(channel, payload);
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

  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
