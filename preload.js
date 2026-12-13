const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('zxDesktop', {
  checkForUpdates: () => ipcRenderer.invoke('zx:check-updates'),
  downloadUpdate: () => ipcRenderer.invoke('zx:download-update'),
  installUpdate: () => ipcRenderer.invoke('zx:install-update'),
  onUpdateAvailable: callback => ipcRenderer.on('zx:update-available', (_event, info) => callback({version:info.version, releaseNotes:info.releaseNotes})),
  onUpdateDownloaded: callback => ipcRenderer.on('zx:update-downloaded', (_event, info) => callback({version:info.version, releaseNotes:info.releaseNotes})),
  onUpdateError: callback => ipcRenderer.on('zx:update-error', (_event, message) => callback(message))
});
