import { useState ,useEffect } from 'react';

export function useStatistics(dataPointCount: number) : Statistics[] {
    const [statistics, setStatistics] = useState<Statistics[]>([]);
    useEffect(() => {
            const unsubscribe = window.electron.subscribeStatistics((statistics: Statistics) => {
                setStatistics((prev) => {
                    const newData = [...prev, statistics];
                    newData.length > dataPointCount ? newData.shift() : null;
                    return newData;
                });
            })
        return unsubscribe;
    }, [dataPointCount]);
    return statistics;
}