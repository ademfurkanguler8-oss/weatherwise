// electron/preload.js — Güvenli köprü (contextBridge)
const { contextBridge, ipcRenderer } = require('electron');

// Yalnızca ihtiyaç duyulan API'leri güvenli şekilde aç
contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  versions: {
    electron: process.versions.electron,
    node: process.versions.node,
    chrome: process.versions.chrome,
  },
});
