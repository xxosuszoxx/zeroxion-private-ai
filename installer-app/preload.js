const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('zxInstaller', {
  defaultFolder: () => ipcRenderer.invoke('zx:default-folder'),
  chooseFolder: () => ipcRenderer.invoke('zx:choose-folder'),
  install: folder => ipcRenderer.invoke('zx:install', folder),
  launch: exe => ipcRenderer.invoke('zx:launch', exe),
  minimize: () => ipcRenderer.invoke('zx:minimize'),
  close: () => ipcRenderer.invoke('zx:close')
});
