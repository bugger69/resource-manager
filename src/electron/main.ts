import { app, BrowserWindow } from 'electron';
import { ipcMainHandle, ipcMainOn, isDev } from './util.js';
import { pollResources, getStaticData } from './resourceManager.js';
import { getPreloadPath, getUIPath, getAssetsPath } from './pathResolver.js';
import { createTray } from './tray.js';
import { createMenu } from './menu.js';

// Menu.setApplicationMenu(null);

let mainWindow: BrowserWindow | null = null;

function handleAppClose(mainWindow: BrowserWindow) {
    let willclose = false;
    mainWindow.on('close', (e) => {
        if(willclose) {
            return;
        }
        if (process.env.PLAYWRIGHT_TEST) return;
        e.preventDefault();
        mainWindow.hide();
        if(app.dock) {
            app.dock.hide();
        }
    });
    app.on('before-quit', () => {
        willclose = true;
    });

    mainWindow.on('show', () => {
        willclose = true;
    });
}



app.on('ready', () => {
    const mainWindow = new BrowserWindow({
        height: 800,
        width: 600,
        webPreferences: {
            preload: getPreloadPath(),
        },
        frame: false
    });
    
    if(isDev()) {
        // console.log("Running in development mode, loading from localhost...");
        mainWindow.loadURL('http://localhost:5123');
    } else {
        mainWindow.loadFile(getUIPath());
    }

    pollResources(mainWindow);
    ipcMainHandle('getStaticData', () => {
        return getStaticData();
    });

    ipcMainOn('frameWindowAction', (payload) => {
        switch (payload) {
        case 'CLOSE':
            mainWindow.close();
            break;
        case 'MAXIMIZE':
            mainWindow.maximize();
            break;
        case 'MINIMIZE':
            mainWindow.minimize();
            break;
        }
    });

    createTray(mainWindow);

    handleAppClose(mainWindow);

    createMenu(mainWindow);
});