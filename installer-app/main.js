
const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile } = require('child_process');

const PRODUCT = 'Zeroxion Private AI';
const APP_VERSION = '5.2.0';
const EXE_NAME = `${PRODUCT}.exe`;

let win;

function psQuote(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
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
}

function runPowerShell(script) {
  return new Promise((resolve, reject) => {
    execFile(
      'powershell.exe',
      [
        '-NoProfile',
        '-NonInteractive',
        '-ExecutionPolicy',
        'Bypass',
        '-Command',
        script
      ],
      { windowsHide: true },
      (err, stdout, stderr) => {
        if (err) {
          reject(new Error(stderr || err.message));
        } else {
          resolve(stdout.trim());
        }
      }
    );
  });
}

function validateInstallDirectory(targetDir) {
  if (typeof targetDir !== 'string' || !targetDir.trim()) {
    throw new Error('Folder instalasi tidak valid.');
  }

  if (!path.isAbsolute(targetDir)) {
    throw new Error('Folder instalasi harus menggunakan path absolut.');
  }

  const resolved = path.resolve(targetDir);
  const userProfile = path.resolve(os.homedir());

  const normalized = resolved.toLowerCase();
  const normalizedProfile = userProfile.toLowerCase();

  if (normalized === normalizedProfile) {
    throw new Error(
      'Folder instalasi tidak boleh menggunakan folder profil Windows. Gunakan folder default Zeroxion.'
    );
  }

  const root = path.parse(resolved).root;

  if (normalized === root.toLowerCase()) {
    throw new Error(
      'Tidak boleh menginstal aplikasi langsung ke root drive.'
    );
  }

  return resolved;
}

function copyPayload(payload, targetDir) {
  const fail = (stage, error, extra = '') => {
    const detail = [
      `Tahap: ${stage}`,
      `Payload: ${payload}`,
      `Tujuan: ${targetDir}`,
      extra,
      `Error: ${error.message}`,
      `Kode: ${error.code || 'unknown'}`,
      `Path: ${error.path || 'unknown'}`,
      `Syscall: ${error.syscall || 'unknown'}`
    ].filter(Boolean).join('\n');

    throw new Error(detail);
  };

  try {
    if (!fs.existsSync(payload)) {
      throw new Error(`Payload tidak ditemukan: ${payload}`);
    }

    if (!fs.statSync(payload).isDirectory()) {
      throw new Error('Payload bukan sebuah folder.');
    }

    if (!fs.existsSync(path.join(payload, EXE_NAME))) {
      throw new Error(`File ${EXE_NAME} tidak ditemukan di payload.`);
    }

    if (
      fs.existsSync(targetDir) &&
      !fs.statSync(targetDir).isDirectory()
    ) {
      throw new Error('Lokasi instalasi bukan sebuah folder.');
    }

    fs.mkdirSync(targetDir, { recursive: true });

    let entries;

    try {
      entries = fs.readdirSync(payload);
    } catch (error) {
      fail('Membaca isi payload', error);
    }

    for (const entry of entries) {
      const source = path.join(payload, entry);
      const destination = path.join(targetDir, entry);

      try {
        const sourceStat = fs.lstatSync(source);

        if (fs.existsSync(destination)) {
          const destinationStat = fs.lstatSync(destination);

          if (
            sourceStat.isDirectory() !==
            destinationStat.isDirectory()
          ) {
            fs.rmSync(destination, {
              recursive: true,
              force: true
            });
          }
        }

        fs.cpSync(source, destination, {
          recursive: true,
          force: true,
          errorOnExist: false,
          dereference: true
        });
      } catch (error) {
        fail(
          'Menyalin item payload',
          error,
          `Item: ${entry}\nSumber: ${source}\nTujuan item: ${destination}`
        );
      }
    }

    const installedExe = path.join(targetDir, EXE_NAME);

    if (!fs.existsSync(installedExe)) {
      throw new Error(
        'Penyalinan selesai, tetapi file aplikasi tidak ditemukan.'
      );
    }

    return installedExe;
  } catch (error) {
    if (error.message.includes('Tahap:')) {
      throw error;
    }

    fail('Persiapan penyalinan', error);
  }
}

ipcMain.handle('zx:default-folder', () => {
  return path.join(
    app.getPath('localAppData'),
    'Programs',
    PRODUCT
  );
});

ipcMain.handle('zx:choose-folder', async () => {
  const result = await dialog.showOpenDialog(win, {
    title: 'Choose installation folder',
    properties: [
      'openDirectory',
      'createDirectory'
    ]
  });

  return result.canceled ? null : result.filePaths[0];
});

ipcMain.handle('zx:install', async (_event, requestedDir) => {
  if (process.platform !== 'win32') {
    throw new Error('Installer ini hanya mendukung Windows.');
  }

  const targetDir = validateInstallDirectory(requestedDir);

  const payload = path.join(
    process.resourcesPath,
    'payload'
  );

  const appExe = copyPayload(payload, targetDir);

  const appData = process.env.APPDATA;
  const userProfile = os.homedir();

  if (!appData) {
    throw new Error('Folder APPDATA Windows tidak ditemukan.');
  }

  const startMenu = path.join(
    appData,
    'Microsoft',
    'Windows',
    'Start Menu',
    'Programs'
  );

  const desktop = path.join(
    userProfile,
    'Desktop'
  );

  fs.mkdirSync(startMenu, { recursive: true });
  fs.mkdirSync(desktop, { recursive: true });

  const startShortcut = path.join(
    startMenu,
    `${PRODUCT}.lnk`
  );

  const desktopShortcut = path.join(
    desktop,
    `${PRODUCT}.lnk`
  );

  const shortcutScript = `
    $ErrorActionPreference = 'Stop'

    $W = New-Object -ComObject WScript.Shell

    $S = $W.CreateShortcut(${psQuote(startShortcut)})
    $S.TargetPath = ${psQuote(appExe)}
    $S.WorkingDirectory = ${psQuote(targetDir)}
    $S.Save()

    $D = $W.CreateShortcut(${psQuote(desktopShortcut)})
    $D.TargetPath = ${psQuote(appExe)}
    $D.WorkingDirectory = ${psQuote(targetDir)}
    $D.Save()
  `;

  await runPowerShell(shortcutScript);

  const uninstallDir = path.join(
    app.getPath('localAppData'),
    'Zeroxion',
    'Uninstaller'
  );

  fs.mkdirSync(uninstallDir, { recursive: true });

  const psPath = path.join(
    uninstallDir,
    'uninstall.ps1'
  );

  const uninstallScript = `
    $ErrorActionPreference = 'SilentlyContinue'

    $Install = ${psQuote(targetDir)}
    $StartShortcut = ${psQuote(startShortcut)}
    $DesktopShortcut = ${psQuote(desktopShortcut)}
    $UninstallDir = ${psQuote(uninstallDir)}

    Remove-Item -LiteralPath $Install -Recurse -Force
    Remove-Item -LiteralPath $StartShortcut -Force
    Remove-Item -LiteralPath $DesktopShortcut -Force

    Remove-Item -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\ZeroxionPrivateAI' -Recurse -Force

    Start-Sleep -Milliseconds 500
    Remove-Item -LiteralPath $UninstallDir -Recurse -Force
  `;

  fs.writeFileSync(psPath, uninstallScript, 'utf8');

  const uninstallCmd =
    `powershell.exe -NoProfile -ExecutionPolicy Bypass -File "${psPath}"`;

  const registryScript = `
    $ErrorActionPreference = 'Stop'

    $Key = 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\ZeroxionPrivateAI'

    New-Item -Path $Key -Force | Out-Null

    Set-ItemProperty -Path $Key -Name DisplayName -Value ${psQuote(PRODUCT)}
    Set-ItemProperty -Path $Key -Name DisplayVersion -Value ${psQuote(APP_VERSION)}
    Set-ItemProperty -Path $Key -Name Publisher -Value 'Zeroxion'
    Set-ItemProperty -Path $Key -Name UninstallString -Value ${psQuote(uninstallCmd)}
    Set-ItemProperty -Path $Key -Name NoModify -Value 1 -Type DWord
    Set-ItemProperty -Path $Key -Name NoRepair -Value 1 -Type DWord
  `;

  await runPowerShell(registryScript);

  return {
    ok: true,
    exe: appExe
  };
});

ipcMain.handle('zx:launch', async (_event, exe) => {
  if (
    typeof exe === 'string' &&
    fs.existsSync(exe)
  ) {
    const error = await shell.openPath(exe);

    if (error) {
      throw new Error(error);
    }
  }
});

ipcMain.handle('zx:minimize', () => {
  if (win) {
    win.minimize();
  }
});

ipcMain.handle('zx:close', () => {
  app.quit();
});

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  app.quit();
});
