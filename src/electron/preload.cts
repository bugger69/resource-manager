const electron = require('electron');

function ipcInvoke<Key extends keyof EventPayloadMapping>(Key : Key) : Promise<EventPayloadMapping[Key]> {
    return electron.ipcRenderer.invoke(Key);
}

function ipcOn<Key extends keyof EventPayloadMapping>(Key : Key, callback : (payload : EventPayloadMapping[Key]) => void) {
    const cb = (_ : Electron.IpcRendererEvent, payload: any) => callback(payload);
    electron.ipcRenderer.on(Key, cb);
    return () => electron.ipcRenderer.off(Key, cb);
}

function ipcSend<Key extends keyof EventPayloadMapping>(Key : Key, payload : EventPayloadMapping[Key]) {
    electron.ipcRenderer.send(Key, payload);
}


electron.contextBridge.exposeInMainWorld("electron", {
    subscribeStatistics: (callback) => {
        return ipcOn('statistics', callback);
    },
    getStaticData: () => {
        return ipcInvoke('getStaticData');
    },
    subscribeChangeView: (callback) => {
        return ipcOn('changeView', callback);
    },
    sendFrameWindowAction: (action) => {
       return ipcSend('frameWindowAction', action);
    }
} satisfies Window['electron']);

