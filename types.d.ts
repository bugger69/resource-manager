type staticData = {
    cpuModel: string,
    totalMemoryGB: number,
    totalStorage: number
}

type Statistics = {
    cpuUsage: number,
    ramUsage: number,
    storageUsage: number
}

type View = "CPU" | "RAM" | "STORAGE";

type FrameWindowAction = 'CLOSE' | 'MINIMIZE' | 'MAXIMIZE';

type EventPayloadMapping = {
    statistics: Statistics,
    getStaticData: staticData,
    changeView: View,
    frameWindowAction: FrameWindowAction
}

type UnsubscribeFunction = () => void;

interface Window {
    electron: {
        subscribeStatistics: (callback: (statistics: Statistics) => void) => UnsubscribeFunction;
        getStaticData: () => Promise<staticData>;
        subscribeChangeView: (callback: (view: View) => void) => UnsubscribeFunction;
        sendFrameWindowAction: (action: FrameWindowAction) => void;
    }
}