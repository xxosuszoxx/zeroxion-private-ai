const { contextBridge, ipcRenderer } = require('electron');

function subscribe(channel, callback) {
  if (typeof callback !== 'function') return () => {};
  const listener = (_event, payload) => callback(payload);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('zxDesktop', {
  // Existing update center API
  checkForUpdates: () => ipcRenderer.invoke('zx:check-updates'),
  downloadUpdate: () => ipcRenderer.invoke('zx:download-update'),
  installUpdate: () => ipcRenderer.invoke('zx:install-update'),
  onUpdateAvailable: callback => subscribe('zx:update-available', info => callback({
    version: info.version,
    releaseNotes: info.releaseNotes
  })),
  onUpdateDownloaded: callback => subscribe('zx:update-downloaded', info => callback({
    version: info.version,
    releaseNotes: info.releaseNotes
  })),
  onUpdateError: callback => subscribe('zx:update-error', callback),

  // Download Manager API
  pauseDownload: id => ipcRenderer.invoke('zx:download-pause', id),
  resumeDownload: id => ipcRenderer.invoke('zx:download-resume', id),
  cancelDownload: id => ipcRenderer.invoke('zx:download-cancel', id),
  chooseDownloadFolder: () => ipcRenderer.invoke('zx:download-choose-folder'),
  openDownloadFolder: () => ipcRenderer.invoke('zx:download-open-folder'),
  openDownloadedFile: filePath => ipcRenderer.invoke('zx:download-open-file', filePath),
  onDownloadStarted: callback => subscribe('zx:download-started', callback),
  onDownloadProgress: callback => subscribe('zx:download-progress', callback),
  onDownloadDone: callback => subscribe('zx:download-done', callback)
});
