import React, { useMemo } from 'react';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from 'recharts';

/**
 * Visualizes the correlation between two RSSI streams
 * Overlays two students' signal data to visually demonstrate "lockstep" movement
 */
const CorrelationChart = ({ data1, data2, student1, student2 }) => {
    // Merge and align data by timestamp for the chart
    const chartData = useMemo(() => {
        const combined = [];
        const map = new Map();

        // Add first student data
        data1.forEach(d => {
            const time = new Date(d.timestamp).getTime();
            // Round to nearest 5 seconds to align roughly for visualization
            const alignedTime = Math.round(time / 5000) * 5000;
            map.set(alignedTime, {
                time: alignedTime,
                timestamp: new Date(alignedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                [student1]: d.rssi,
            });
        });

        // Add second student data
        data2.forEach(d => {
            const time = new Date(d.timestamp).getTime();
            const alignedTime = Math.round(time / 5000) * 5000;

            const existing = map.get(alignedTime) || {
                time: alignedTime,
                timestamp: new Date(alignedTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            };

            existing[student2] = d.rssi;
            map.set(alignedTime, existing);
        });

        return Array.from(map.values()).sort((a, b) => a.time - b.time);
    }, [data1, data2, student1, student2]);

    if (!data1 || !data2 || chartData.length === 0) {
        return <div className="text-xs text-gray-400 text-center p-4">Not enough data for visualization</div>;
    }

    return (
        <div className="h-48 w-full bg-white rounded-lg border border-gray-100 p-2 mt-2">
            <p className="text-xs font-semibold text-gray-600 mb-2 pl-2">RSSI Signal Overlap</p>
            <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
                    <XAxis
                        dataKey="timestamp"
                        tick={{ fontSize: 10 }}
                        interval="preserveStartEnd"
                        minTickGap={30}
                    />
                    <YAxis
                        domain={[-100, -40]}
                        tick={{ fontSize: 10 }}
                        label={{ value: 'dBm', angle: -90, position: 'insideLeft', fontSize: 10 }}
                    />
                    <Tooltip
                        contentStyle={{ fontSize: '12px', borderRadius: '8px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Line
                        type="monotone"
                        dataKey={student1}
                        stroke="#ef4444"
                        dot={false}
                        strokeWidth={2}
                        activeDot={{ r: 4 }}
                    />
                    <Line
                        type="monotone"
                        dataKey={student2}
                        stroke="#3b82f6"
                        dot={false}
                        strokeWidth={2}
                        activeDot={{ r: 4 }}
                    />
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default CorrelationChart;
