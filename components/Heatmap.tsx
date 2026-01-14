
import React from 'react';
import { LogEntry } from '../types';

interface HeatmapProps {
  logs: LogEntry[];
}

const Heatmap: React.FC<HeatmapProps> = ({ logs }) => {
  // Generate last 365 days
  const days = Array.from({ length: 365 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (364 - i));
    return d.toISOString().split('T')[0];
  });

  const logsByDate = logs.reduce((acc, log) => {
    const dateStr = log.date.split('T')[0];
    acc[dateStr] = (acc[dateStr] || 0) + log.duration;
    return acc;
  }, {} as Record<string, number>);

  const getColor = (hours: number) => {
    if (!hours) return 'bg-slate-100';
    if (hours < 2) return 'bg-emerald-200';
    if (hours < 4) return 'bg-emerald-400';
    if (hours < 6) return 'bg-emerald-600';
    return 'bg-emerald-800';
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold text-slate-800">The Grind Map</h3>
        <div className="flex items-center space-x-2 text-xs text-slate-400">
          <span>Less</span>
          <div className="w-3 h-3 bg-slate-100 rounded-sm"></div>
          <div className="w-3 h-3 bg-emerald-200 rounded-sm"></div>
          <div className="w-3 h-3 bg-emerald-400 rounded-sm"></div>
          <div className="w-3 h-3 bg-emerald-600 rounded-sm"></div>
          <div className="w-3 h-3 bg-emerald-800 rounded-sm"></div>
          <span>More</span>
        </div>
      </div>
      
      <div className="overflow-x-auto pb-2">
        <div className="grid grid-flow-col grid-rows-7 gap-1.5 min-w-max">
          {days.map((day) => (
            <div
              key={day}
              className={`w-3.5 h-3.5 rounded-sm transition-transform hover:scale-125 hover:z-10 cursor-pointer ${getColor(logsByDate[day] || 0)}`}
              title={`${day}: ${logsByDate[day] || 0} hours`}
            />
          ))}
        </div>
      </div>
      
      <div className="mt-4 flex justify-between text-xs text-slate-400 px-1">
        <span>Jan</span>
        <span>Mar</span>
        <span>May</span>
        <span>Jul</span>
        <span>Sep</span>
        <span>Nov</span>
      </div>
    </div>
  );
};

export default Heatmap;
