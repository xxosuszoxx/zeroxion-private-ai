const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const { autoUpdater } = require('electron-updater');

let win;
function createWindow(){
  win = new BrowserWindow({
    width: 1280, height: 820, minWidth: 760, minHeight: 600,
    backgroundColor: '#050505', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  win.loadFile('index.html');
  win.webContents.setWindowOpenHandler(({url})=>{ shell.openExternal(url); return {action:'deny'}; });
}
app.whenReady().then(()=>{
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-available', info=>win?.webContents.send('zx:update-available', info));
  autoUpdater.on('update-downloaded', info=>win?.webContents.send('zx:update-downloaded', info));
  autoUpdater.on('error', err=>win?.webContents.send('zx:update-error', err.message));
  ipcMain.handle('zx:check-updates', async()=>{ try { return await autoUpdater.checkForUpdates(); } catch(e){ win?.webContents.send('zx:update-error',e.message); return null; } });
  ipcMain.handle('zx:download-update', ()=>autoUpdater.downloadUpdate());
  ipcMain.handle('zx:install-update', ()=>autoUpdater.quitAndInstall());
  createWindow();
  app.on('activate',()=>{if(BrowserWindow.getAllWindows().length===0)createWindow();});
});
app.on('window-all-closed',()=>{if(process.platform!=='darwin')app.quit();});
