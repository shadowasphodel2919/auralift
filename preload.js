const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
    getSettings: () => ipcRenderer.invoke('get-settings'),
    saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
    setIgnoreMouseEvents: (ignore, options) => ipcRenderer.send('set-ignore-mouse-events', ignore, options),
    setWindowSize: (width, height) => ipcRenderer.send('set-window-size', { width, height }),
    toggleResizable: (resizable) => ipcRenderer.send('toggle-resizable', resizable),
    getWindowSize: () => ipcRenderer.invoke('get-window-size'),
    minimizeToTray: () => ipcRenderer.send('minimize-to-tray'),
    onClickThroughChanged: (callback) => ipcRenderer.on('click-through-changed', (event, value) => callback(value))
});
