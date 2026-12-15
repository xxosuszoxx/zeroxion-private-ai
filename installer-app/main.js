const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn } = require('child_process');

const PRODUCT = 'Zeroxion Private AI';
const APP_VERSION = app.getVersion();
const EXE_NAME = `${PRODUCT}.exe`;
const NATIVE_SETUP_NAME = `Zeroxion_Private_AI_V${APP_VERSION}_windowsx64.exe`;

let win;
let installInProgress = false;

function getLocalAppData() {
  const local = process.env.LOCALAPPDATA;
  if (local && path.isAbsolute(local)) return local;
  return path.join(os.homedir(), 'AppData', 'Local');
}

function getDefaultFolder() {
  return path.join(getLocalAppData(), 'Programs', PRODUCT);
}

function validateInstallDirectory(requestedDir) {
  if (typeof requestedDir !== 'string' || !requestedDir.trim() || !path.isAbsolute(requestedDir)) {
    throw new Error('Folder instalasi tidak valid.');
  }

  const targetDir = path.resolve(requestedDir);
  const normalized = targetDir.toLowerCase();
  const profile = path.resolve(os.homedir()).toLowerCase();

  if (normalized === profile) throw new Error('Jangan instal langsung ke folder profil Windows.');
  if (normalized === path.parse(targetDir).root.toLowerCase()) throw new Error('Tidak boleh instal langsung ke root drive.');
  return targetDir;
}

function findNativeSetup() {
  const candidates = [
    path.join(process.resourcesPath, 'payload', NATIVE_SETUP_NAME),
    path.join(path.dirname(process.execPath), 'resources', 'payload', NATIVE_SETUP_NAME),
    path.join(path.dirname(process.execPath), 'payload', NATIVE_SETUP_NAME),
    path.join(__dirname, 'payload', NATIVE_SETUP_NAME)
  ];

  for (const candidate of candidates) {
    try {
      if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate;
    } catch (_) {
      // Continue to the next packaged location.
    }
  }

  throw new Error(
    'Installer Windows bawaan tidak ditemukan di dalam paket.\n\nLokasi yang diperiksa:\n' + candidates.join('\n')
  );
}

function createWindow() {
  win = new BrowserWindow({
    width: 760,
    height: 560,
    minWidth: 700,
    minHeight: 520,
    resizable: false,
    center: true,
    frame: false,
    autoHideMenuBar: true,
    backgroundColor: '#101014',
    title: 'Zeroxion Setup',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  win.loadFile(path.join(__dirname, 'index.html'));
  win.on('close', event => {
    if (installInProgress) {
      event.preventDefault();
      dialog.showMessageBox(win, {
        type: 'info',
        title: 'Installation in progress',
        message: 'Tunggu sampai instalasi selesai sebelum menutup setup.'
      });
    }
  });
}

ipcMain.handle('zx:default-folder', () => getDefaultFolder());

ipcMain.handle('zx:choose-folder', async () => {
  const result = await dialog.showOpenDialog(win, {
    title: 'Choose installation folder',
    properties: ['openDirectory', 'createDirectory']
  });
  return result.canceled ? null : result.filePaths[0];
});

ipcMain.handle('zx:install', async (_event, requestedDir) => {
  if (process.platform !== 'win32') throw new Error('Installer ini hanya mendukung Windows.');
  if (installInProgress) throw new Error('Proses instalasi sedang berjalan.');

  const targetDir = validateInstallDirectory(requestedDir);
  const nativeSetup = findNativeSetup();
  installInProgress = true;

  try {
    await fs.promises.mkdir(path.dirname(targetDir), { recursive: true });

    const exitCode = await new Promise((resolve, reject) => {
      const child = spawn(nativeSetup, ['/S', `/D=${targetDir}`], {
        windowsHide: true,
        stdio: 'ignore'
      });

      child.once('error', reject);
      child.once('close', code => resolve(code));
    });

    if (exitCode !== 0) {
      throw new Error(`Windows installer gagal dengan kode keluar ${exitCode}.`);
    }

    const installedExe = path.join(targetDir, EXE_NAME);
    const installedAsar = path.join(targetDir, 'resources', 'app.asar');

    if (!fs.existsSync(installedExe) || !fs.statSync(installedExe).isFile()) {
      throw new Error('Installer selesai, tetapi file Zeroxion Private AI.exe tidak ditemukan di folder tujuan.');
    }

    if (!fs.existsSync(installedAsar) || !fs.statSync(installedAsar).isFile()) {
      throw new Error('Installer selesai, tetapi resources/app.asar tidak ditemukan sebagai file.');
    }

    return { ok: true, exe: installedExe };
  } finally {
    installInProgress = false;
  }
});

ipcMain.handle('zx:launch', async (_event, exe) => {
  if (typeof exe !== 'string' || !fs.existsSync(exe) || !fs.statSync(exe).isFile()) {
    throw new Error('File aplikasi tidak ditemukan.');
  }
  const error = await shell.openPath(exe);
  if (error) throw new Error(error);
  return true;
});

ipcMain.handle('zx:minimize', () => win?.minimize());
ipcMain.handle('zx:close', () => {
  if (!installInProgress) app.quit();
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
