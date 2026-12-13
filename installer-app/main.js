const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFile } = require('child_process');

const PRODUCT = 'Zeroxion Private AI';
const APP_VERSION = '5.2.0';
let win;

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
    execFile('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script], { windowsHide: true }, (err, stdout, stderr) => {
      if (err) reject(new Error(stderr || err.message));
      else resolve(stdout.trim());
    });
  });
}

ipcMain.handle('zx:default-folder', () => path.join(app.getPath('localAppData'), 'Programs', PRODUCT));

ipcMain.handle('zx:choose-folder', async () => {
  const result = await dialog.showOpenDialog(win, {
    title: 'Choose installation folder',
    properties: ['openDirectory', 'createDirectory']
  });
  return result.canceled ? null : result.filePaths[0];
});

ipcMain.handle('zx:install', async (_event, targetDir) => {
  if (process.platform !== 'win32') throw new Error('This installer currently supports Windows only.');
  if (typeof targetDir !== 'string' || !path.isAbsolute(targetDir)) throw new Error('Installation folder is invalid.');

  const payload = path.join(process.resourcesPath, 'payload');
  const exeName = `${PRODUCT}.exe`;
  if (!fs.existsSync(path.join(payload, exeName))) {
    throw new Error('Application payload is missing. Build the setup using npm run dist first.');
  }

  fs.mkdirSync(targetDir, { recursive: true });
  fs.cpSync(payload, targetDir, { recursive: true, force: true });

  const appExe = path.join(targetDir, exeName);
  const startMenu = path.join(process.env.APPDATA, 'Microsoft', 'Windows', 'Start Menu', 'Programs');
  const desktop = path.join(os.homedir(), 'Desktop');
  const shortcutScript = `$W=New-Object -ComObject WScript.Shell; $S=$W.CreateShortcut('${path.join(startMenu, PRODUCT + '.lnk').replace(/'/g, "''")}'); $S.TargetPath='${appExe.replace(/'/g, "''")}'; $S.WorkingDirectory='${targetDir.replace(/'/g, "''")}'; $S.Save(); $D=$W.CreateShortcut('${path.join(desktop, PRODUCT + '.lnk').replace(/'/g, "''")}'); $D.TargetPath='${appExe.replace(/'/g, "''")}'; $D.WorkingDirectory='${targetDir.replace(/'/g, "''")}'; $D.Save()`;
  await runPowerShell(shortcutScript);

  const uninstallDir = path.join(process.env.LOCALAPPDATA, 'Zeroxion', 'Uninstaller');
  fs.mkdirSync(uninstallDir, { recursive: true });
  const psPath = path.join(uninstallDir, 'uninstall.ps1');
  const ps = `$ErrorActionPreference='SilentlyContinue'\n$Install='${targetDir.replace(/'/g, "''")}'\nRemove-Item -LiteralPath $Install -Recurse -Force\nRemove-Item -LiteralPath '$env:APPDATA\\Microsoft\\Windows\\Start Menu\\Programs\\Zeroxion Private AI.lnk' -Force\nRemove-Item -LiteralPath '$env:USERPROFILE\\Desktop\\Zeroxion Private AI.lnk' -Force\nRemove-Item -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\ZeroxionPrivateAI' -Recurse -Force\nRemove-Item -LiteralPath '${uninstallDir.replace(/'/g, "''")}' -Recurse -Force`;
  fs.writeFileSync(psPath, ps, 'utf8');
  const uninstallCmd = `powershell.exe -NoProfile -ExecutionPolicy Bypass -File "${psPath}"`;
  const regScript = `New-Item -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\ZeroxionPrivateAI' -Force | Out-Null; Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\ZeroxionPrivateAI' -Name DisplayName -Value '${PRODUCT}'; Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\ZeroxionPrivateAI' -Name DisplayVersion -Value '${APP_VERSION}'; Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\ZeroxionPrivateAI' -Name Publisher -Value 'Zeroxion'; Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\ZeroxionPrivateAI' -Name UninstallString -Value '${uninstallCmd.replace(/'/g, "''")}'; Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\ZeroxionPrivateAI' -Name NoModify -Value 1 -Type DWord; Set-ItemProperty -Path 'HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\ZeroxionPrivateAI' -Name NoRepair -Value 1 -Type DWord`;
  await runPowerShell(regScript);
  return { ok: true, exe: appExe };
});

ipcMain.handle('zx:launch', async (_event, exe) => {
  if (typeof exe === 'string' && fs.existsSync(exe)) await shell.openPath(exe);
});
ipcMain.handle('zx:minimize', () => win && win.minimize());
ipcMain.handle('zx:close', () => app.quit());

app.whenReady().then(createWindow);
app.on('window-all-closed', () => app.quit());
