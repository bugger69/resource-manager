import osUtils from 'os-utils';
import os from 'os';
import fs from 'fs';
import { BrowserWindow} from 'electron';
import { ipcWebContentsSend } from './util.js';

const POLLING_INTERVAL = 500;

interface storageInfo {
    total: number,
    usage: number
}

export function pollResources(mainWindow : BrowserWindow) {
    // console.log("pollResources(): Starting resource polling...");
    setInterval(async () => {
        //console.log("Calling getCpuUsage() from setInterval callback...");
        const cpuUsage : number = await getCpuUsage();
        const ramUsage : number = getRamUsage();
        const storageUsage : storageInfo = getStorageUsage();
        console.log('CPU Usage: ', cpuUsage * 100);
        console.log('RAM Usage: ', ramUsage * 100);
        console.log('Storage Usage: ', storageUsage.usage * 100, '% of', storageUsage.total, 'GB');
        ipcWebContentsSend(mainWindow.webContents, 'statistics', {
            cpuUsage,
            ramUsage,
            storageUsage : storageUsage.usage
        });
    }, POLLING_INTERVAL);
}

export function getStaticData() {
    const totalStorage = getStorageUsage().total;
    const cpuModel = os.cpus()[0].model;
    const totalMemoryGB = Math.floor(osUtils.totalmem()/1024/1024/1024);
    return {
        cpuModel: cpuModel,
        totalMemoryGB: totalMemoryGB,
        totalStorage: totalStorage
    };
}

function getCpuUsage() : Promise<number> {
    //console.log("getCpuUsage(): Fetching CPU usage...");
    return new Promise((resolve) => {
        osUtils .cpuUsage((resolve));
    });
}

function getRamUsage() : number {
    return 1 - osUtils .freememPercentage();
}

function getStorageUsage() : storageInfo {
    const stats = fs.statfsSync(process.platform === 'win32' ? 'C:\\' : '/');
    const total = stats.bsize * stats.blocks;
    const free = stats.bsize * stats.bfree;
    return {
        total : Math.floor(total/1_000_000_000), // Convert to GB
        usage : (total - free) / total
    };
}