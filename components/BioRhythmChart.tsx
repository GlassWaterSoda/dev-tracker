
import React, { useMemo } from 'react';
import { LogEntry } from '../types';
import { ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface BioRhythmChartProps {
  logs: LogEntry[];
}

const BioRhythmChart: React.FC<BioRhythmChartProps> = ({ logs }) => {
  const data = useMemo(() => {
    const hourlyData = Array.from({ length: 24 }, (_, i) => ({
      hour: i,
      label: `${i}:00`,
      totalHours: 0,
      avgDifficulty: 0,
      count: 0
    }));

    logs.forEach(log => {
      if (log.startTime) {
        const hour = parseInt(log.startTime.split(':')[0]);
        if (hour >= 0 && hour < 24) {
          hourlyData[hour].totalHours += log.duration;
          hourlyData[hour].avgDifficulty += log.difficulty;
          hourlyData[hour].count += 1;
        }
      }
    });

    return hourlyData.map(h => ({
      ...h,
      avgDifficulty: h.count > 0 ? parseFloat((h.avgDifficulty / h.count).toFixed(1)) : 0
    }));
  }, [logs]);

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-[400px]">
      <div className="mb-6">
        <h3 className="text-lg font-bold text-slate-800">Bio-Rhythm Analysis</h3>
        <p className="text-sm text-slate-500">Hourly distribution of volume and intensity.</p>
      </div>
      <ResponsiveContainer width="100%" height="80%">
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
          <XAxis 
            dataKey="hour" 
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 10, fill: '#94a3b8' }}
            interval={2}
          />
          <YAxis 
            yAxisId="left"
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 10, fill: '#94a3b8' }} 
            label={{ value: 'Hours', angle: -90, position: 'insideLeft', style: { fill: '#94a3b8', fontSize: 10 } }}
          />
          <YAxis 
            yAxisId="right"
            orientation="right"
            axisLine={false} 
            tickLine={false} 
            tick={{ fontSize: 10, fill: '#f97316' }} 
            label={{ value: 'Difficulty', angle: 90, position: 'insideRight', style: { fill: '#f97316', fontSize: 10 } }}
            domain={[0, 10]}
          />
          <Tooltip 
            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
          />
          <Legend wrapperStyle={{ paddingTop: '20px' }} />
          <Bar yAxisId="left" dataKey="totalHours" name="Log Volume (h)" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
          <Line yAxisId="right" type="monotone" dataKey="avgDifficulty" name="Avg Intensity" stroke="#f97316" strokeWidth={3} dot={{ r: 4, fill: '#f97316' }} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BioRhythmChart;
