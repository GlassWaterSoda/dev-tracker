
import React, { useMemo } from 'react';
import { LogEntry, Track } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip as RechartsTooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Clock, Calendar, Zap, Target, Book, Trash2, ExternalLink, Watch, ChevronRight, BarChart3, Info } from 'lucide-react';
import Heatmap from './Heatmap';
import BioRhythmChart from './BioRhythmChart';

interface DashboardProps {
  logs: LogEntry[];
  tracks: Track[];
  targetDate: string;
  onDeleteLog: (id: string) => void;
  onSelectTrack: (id: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ logs, tracks, targetDate, onDeleteLog, onSelectTrack }) => {
  const stats = useMemo(() => {
    const total = logs.reduce((acc, l) => acc + l.duration, 0);
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    const target = new Date(targetDate);
    target.setHours(0, 0, 0, 0);
    
    const diffTime = target.getTime() - now.getTime();
    const daysLeft = Math.max(0, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    
    // Nominal Start Date (14 months before target)
    const nominalStart = new Date(targetDate);
    nominalStart.setMonth(nominalStart.getMonth() - 14);
    
    // Earliest log date
    const earliestLogTime = logs.length > 0 
      ? Math.min(...logs.map(l => new Date(l.date).getTime())) 
      : now.getTime();
    
    // The program started either when it was set (nominal) or at the first log, whichever is earlier
    const programStart = new Date(Math.min(nominalStart.getTime(), earliestLogTime));
    const msElapsed = now.getTime() - programStart.getTime();
    
    // Convert ms to weeks, ensuring at least 1 week to avoid division by zero or inflated stats
    const weeksElapsed = Math.max(1, msElapsed / (1000 * 60 * 60 * 24 * 7));
    const weeklyAverage = parseFloat((total / weeksElapsed).toFixed(1));

    // Pace Evaluation
    let paceLabel = "Starting Out";
    let paceColor = "text-slate-400";
    if (weeklyAverage >= 40) { e: paceLabel = "Elite Pace"; paceColor = "text-emerald-500"; }
    else if (weeklyAverage >= 20) { paceLabel = "High Intensity"; paceColor = "text-blue-500"; }
    else if (weeklyAverage >= 10) { paceLabel = "Moderate Pace"; paceColor = "text-indigo-500"; }
    else if (weeklyAverage > 0) { paceLabel = "Maintenance"; paceColor = "text-amber-500"; }

    // Streak logic
    let streak = 0;
    const sortedDates: string[] = Array.from(new Set<string>(logs.map(l => l.date.split('T')[0]))).sort().reverse();
    let currentCheck = new Date();
    currentCheck.setHours(0, 0, 0, 0);
    
    for(const d of sortedDates) {
      const logDate = new Date(d);
      logDate.setHours(0, 0, 0, 0);
      const diff = Math.floor((currentCheck.getTime() - logDate.getTime()) / (1000 * 3600 * 24));
      
      if (diff <= 1) {
        streak++;
        currentCheck = logDate;
      } else {
        break;
      }
    }

    return { total, daysLeft, streak, weeklyAverage, paceLabel, paceColor };
  }, [logs, targetDate]);

  const chartData = useMemo(() => {
    return tracks.map(track => ({
      id: track.id,
      name: track.name,
      value: logs.filter(l => l.trackId === track.id).reduce((acc, l) => acc + l.duration, 0),
      color: track.color
    })).filter(d => d.value > 0);
  }, [logs, tracks]);

  const weeklyData = useMemo(() => {
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - i);
      return d.toISOString().split('T')[0];
    }).reverse();

    return last7Days.map(date => ({
      date: date.split('-').slice(1).join('/'),
      hours: logs
        .filter(l => l.date.startsWith(date))
        .reduce((acc, l) => acc + l.duration, 0)
    }));
  }, [logs]);

  const progressPercentage = useMemo(() => {
    const start = new Date(targetDate);
    start.setMonth(start.getMonth() - 14);
    const now = new Date();
    
    const totalDuration = new Date(targetDate).getTime() - start.getTime();
    const elapsed = now.getTime() - start.getTime();
    
    return Math.min(100, Math.max(0, Math.round((elapsed / totalDuration) * 100)));
  }, [targetDate]);

  return (
    <div className="space-y-6">
      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        <StatCard 
          icon={<Clock className="text-indigo-500" />} 
          label="Total Hours" 
          value={`${stats.total}h`} 
          sub="Career Investment"
        />
        <StatCard 
          icon={<BarChart3 className="text-blue-500" />} 
          label="Weekly Avg" 
          value={`${stats.weeklyAverage}h`} 
          sub={stats.paceLabel}
          subColor={stats.paceColor}
          info="Calculated since program start or first log entry."
        />
        <StatCard 
          icon={<Zap className="text-orange-500" />} 
          label="Daily Streak" 
          value={`${stats.streak} Days`} 
          sub="Consistency King"
        />
        <StatCard 
          icon={<Target className="text-red-500" />} 
          label="Days Remaining" 
          value={stats.daysLeft.toString()} 
          sub={stats.daysLeft === 0 ? "Goal Reached!" : `Deadline Horizon`}
        />
        <StatCard 
          icon={<Calendar className="text-emerald-500" />} 
          label="This Week" 
          value={`${weeklyData.reduce((a, b) => a + b.hours, 0)}h`} 
          sub="Current Cycle"
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <Heatmap logs={logs} />
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-[400px]">
              <h3 className="text-lg font-bold text-slate-800 mb-6">Recent Momentum</h3>
              <ResponsiveContainer width="100%" height="80%">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#94a3b8' }} />
                  <RechartsTooltip 
                    cursor={{ fill: '#f8fafc' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                  />
                  <Bar dataKey="hours" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <BioRhythmChart logs={logs} />
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Recent Sessions</h3>
            <div className="space-y-4">
              {logs.slice(0, 5).map(log => {
                const track = tracks.find(t => t.id === log.trackId);
                return (
                  <div key={log.id} className="flex items-center justify-between p-4 bg-slate-50 rounded-xl group transition-all hover:bg-white hover:shadow-md hover:ring-1 hover:ring-slate-100">
                    <div className="flex items-center space-x-4">
                      <div 
                        className="w-3 h-3 rounded-full shadow-sm" 
                        style={{ backgroundColor: track?.color || '#cbd5e1' }}
                      />
                      <div>
                        <div className="flex items-center space-x-2">
                           <button 
                            onClick={() => track && onSelectTrack(track.id)}
                            className="font-bold text-slate-900 hover:text-indigo-600 transition-colors"
                           >
                            {track?.name}
                           </button>
                           <span className="text-slate-300">•</span>
                           <span className="text-indigo-600 font-bold">{log.duration}h</span>
                           {(log.startTime || log.endTime) && (
                             <span className="flex items-center space-x-1 text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
                               <Watch size={10} />
                               <span>{log.startTime || '??:??'}{log.endTime ? ` - ${log.endTime}` : ''}</span>
                             </span>
                           )}
                        </div>
                        <div className="text-sm text-slate-500 line-clamp-1 italic">"{log.concepts}"</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      {log.resources && (
                        <a href={log.resources} target="_blank" rel="noopener noreferrer" className="p-2 text-slate-400 hover:text-indigo-600">
                          <ExternalLink size={18} />
                        </a>
                      )}
                      <button onClick={() => onDeleteLog(log.id)} className="p-2 text-slate-400 hover:text-red-600">
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                );
              })}
              {logs.length === 0 && (
                <div className="text-center py-10 text-slate-400">
                  <Book size={48} className="mx-auto mb-4 opacity-20" />
                  <p>No sessions logged yet. Start the marathon!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Components */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Focus Distribution</h3>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                    onClick={(data) => onSelectTrack(data.id)}
                    className="cursor-pointer"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <RechartsTooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="grid grid-cols-1 gap-2 mt-4 pt-4 border-t border-slate-50">
               {chartData.map(d => (
                 <button 
                  key={d.id} 
                  onClick={() => onSelectTrack(d.id)}
                  className="flex items-center justify-between group p-1.5 hover:bg-slate-50 rounded-lg transition-colors text-left"
                 >
                   <div className="flex items-center space-x-2 text-xs text-slate-600">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: d.color }} />
                    <span className="font-bold text-slate-700">{d.name}</span>
                    <span className="text-slate-400">{d.value}h</span>
                   </div>
                   <ChevronRight size={14} className="text-slate-300 group-hover:text-indigo-500 transition-colors" />
                 </button>
               ))}
            </div>
          </div>

          <div className="bg-indigo-900 p-6 rounded-2xl text-white shadow-lg overflow-hidden relative">
            <div className="relative z-10">
              <h3 className="text-lg font-bold mb-2">Marathon Progress</h3>
              <p className="text-indigo-200 text-sm mb-4">You have completed {progressPercentage}% of your marathon cycle.</p>
              <div className="w-full bg-indigo-950 h-3 rounded-full overflow-hidden mb-2">
                <div 
                  className="bg-emerald-400 h-full transition-all duration-1000 ease-out" 
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-xs font-bold text-indigo-300">
                <span>START</span>
                <span>{new Date(targetDate).getFullYear()}</span>
              </div>
            </div>
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Target size={120} />
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
             <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center space-x-2">
                <Zap size={16} className="text-yellow-500" />
                <span>Productivity Tip</span>
             </h3>
             <p className="text-xs text-slate-500 leading-relaxed">
                Based on your bio-rhythm, you log your most difficult sessions between 9:00 AM and 11:00 AM. Aim to schedule your hardest Rust concepts during this window.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ 
  icon: React.ReactNode; 
  label: string; 
  value: string; 
  sub: string; 
  subColor?: string; 
  info?: string 
}> = ({ icon, label, value, sub, subColor = "text-slate-400", info }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-300 transition-colors group relative">
    <div className="flex items-center space-x-3 mb-4">
      <div className="p-2 bg-slate-50 rounded-lg group-hover:bg-indigo-50 transition-colors">{icon}</div>
      <span className="text-sm font-semibold text-slate-400 uppercase tracking-wider">{label}</span>
      {info && (
        <div className="group/info relative ml-auto cursor-help">
          <Info size={14} className="text-slate-300 hover:text-indigo-400" />
          <div className="absolute bottom-full right-0 mb-2 w-48 p-2 bg-slate-900 text-white text-[10px] rounded-lg opacity-0 group-hover/info:opacity-100 transition-opacity pointer-events-none z-20 font-medium">
            {info}
          </div>
        </div>
      )}
    </div>
    <div className="text-3xl font-extrabold text-slate-900 mb-1">{value}</div>
    <div className={`text-xs font-bold uppercase tracking-tighter ${subColor}`}>{sub}</div>
  </div>
);

export default Dashboard;
