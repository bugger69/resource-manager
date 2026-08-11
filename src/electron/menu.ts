import { app , Menu, BrowserWindow } from 'electron';
import { ipcWebContentsSend, isDev } from './util.js';

export function createMenu(mainWindow: BrowserWindow) {
    Menu.setApplicationMenu(Menu.buildFromTemplate([
        {
            label: process.platform === 'darwin' ? undefined : 'App',
            type: 'submenu',
            submenu: [
                {
                    label: 'Dev Tools',
                    click: () => mainWindow.webContents.openDevTools(),
                    visible: isDev(),
                },
                {
                    label: 'Quit',
                    click: app.quit
                },
            ],
        },
        {
            label: 'View',
            type: 'submenu',
            submenu: [
                {
                    label: 'CPU',
                    click: () => ipcWebContentsSend(mainWindow.webContents, 'changeView', 'CPU'),
                },
                {
                    label: 'RAM',
                    click: () => ipcWebContentsSend(mainWindow.webContents, 'changeView', 'RAM'),
                },
                {
                    label: 'DISK',
                    click: () => ipcWebContentsSend(mainWindow.webContents, 'changeView', 'STORAGE')
                },
            ],
        },
    ]));
}