
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
    getNotes: () => ipcRenderer.invoke('get-notes'),
    saveNotes: (notes) => ipcRenderer.invoke('save-notes', notes),
    searchNotes: (query) => ipcRenderer.invoke('search-notes', query),
    deleteNote: (id) => ipcRenderer.invoke('delete-note', id),
    // Example IPC
    send: (channel, data) => {
        // whitelist channels
        let validChannels = ["toMain"];
        if (validChannels.includes(channel)) {
            ipcRenderer.send(channel, data);
        }
    },
    receive: (channel, func) => {
        let validChannels = ["fromMain"];
        if (validChannels.includes(channel)) {
            // Deliberately strip event as it includes `sender` 
            ipcRenderer.on(channel, (event, ...args) => func(...args));
        }
    }
});
