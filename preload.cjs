const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('padu', (method, args) => {
  const result = ipcRenderer.sendSync('padu:task', method, args);
  if (result.error) throw new Error(result.error);
  return result.value;
});
