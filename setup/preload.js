const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('setup', {
  testDb: (c) => ipcRenderer.invoke('setup:test', c),
  ping: (u) => ipcRenderer.invoke('setup:ping', u),
  save: (c) => ipcRenderer.invoke('setup:save', c),
});
