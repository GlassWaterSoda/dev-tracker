
import React, { useMemo } from 'react';
import { Track, LogEntry } from '../types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, Cell, LabelList } from 'recharts';
import { Target, Book, Github as GithubIcon, Clock, TrendingUp, Star, LayoutGrid, Trash2, ExternalLink, BrainCircuit, AlertCircle, Medal, Trophy, Crown, Sparkles, Watch, Zap } from 'lucide-react';

interface TrackDetailProps {
  track: Track;
  logs: LogEntry[];
  onDeleteLog: (id: string) => void;
}

/**
 * Mastery Levels adjusted to a logarithmic-style scale (Growth Factor ~2.5x - 3x per level)
 * This ensures that while early levels feel achievable, higher levels represent 
 * a significant commitment of hundreds or thousands of hours.
 */
const MASTERY_LEVELS = [
  { level: 0, name: "Initiate", hours: 0, icon: <Sparkles size={14} /> },
  { level: 1, name: "Novice", hours: 10, icon: <Book size={14} /> },
  { level: 2, name: "Apprentice", hours: 50, icon: <Medal size={14} /> },
  { level: 3, name: "Practitioner", hours: 200, icon: <Target size={14} /> },
  { level: 4, name: "Expert", hours: 600, icon: <Trophy size={14} /> },
  { level: 5, name: "Grandmaster", hours: 1500, icon: <Crown size={14} /> },
  { level: 6, name: "Legend", hours: 4000, icon: <Zap size={14} /> }
];

const TrackDetail: React.FC<TrackDetailProps> = ({ track, logs, onDeleteLog }) => {
  const totalHours = useMemo(() => 
    logs.reduce((acc, log) => acc + log.duration, 0), 
    [logs]
  );

  const mastery = useMemo(() => {
    let current = MASTERY_LEVELS[0];
    let next = MASTERY_LEVELS[1];
    
    for (let i = 0; i < MASTERY_LEVELS.length; i++) {
      if (totalHours >= MASTERY_LEVELS[i].hours) {
        current = MASTERY_LEVELS[i];
        next = MASTERY_LEVELS[i + 1] || null;
      } else {
        break;
      }
    }
    
    const range = next ? (next.hours - current.hours) : 1;
    const progress = next 
      ? Math.min(100, Math.max(0, Math.round(((totalHours - current.hours) / range) * 100)))
      : 100;

    return { current, next, progress };
  }, [totalHours]);

  const dedicationData = useMemo(() => {
    const last30Days = Array.from({ length: 30 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (29 - i));
      return d.toISOString().split('T')[0];
    });

    return last30Days.map(date => ({
      date: date.split('-').slice(1).join('/'),
      hours: logs
        .filter(l => l.date.startsWith(date))
        .reduce((acc, l) => acc + l.duration, 0)
    }));
  }, [logs]);

  const conceptStats = useMemo(() => {
    const stats: Record<string, { name: string; count: number; totalDifficulty: number }> = {};
    logs.forEach(log => {
      const tags = log.concepts.split(/[,;]+/).map(t => t.trim().toLowerCase()).filter(t => t.length > 2);
      tags.forEach(t => {
        if (!stats[t]) {
          stats[t] = { name: t, count: 0, totalDifficulty: 0 };
        }
        stats[t].count += 1;
        stats[t].totalDifficulty += log.difficulty;
      });
    });
    
    return Object.values(stats)
      .map(s => ({
        ...s,
        avgDifficulty: parseFloat((s.totalDifficulty / s.count).toFixed(1))
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }, [logs]);

  const getDifficultyColor = (diff: number) => {
    if (diff >= 9) return '#991b1b'; 
    if (diff >= 7.5) return '#ef4444'; 
    if (diff >= 6) return '#f97316'; 
    if (diff >= 4) return '#eab308'; 
    return track.color; 
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* Mastery Header */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden relative">
        <div className="p-8 pb-4 relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <div className="w-4 h-4 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.1)]" style={{ backgroundColor: track.color }} />
              <h3 className="text-4xl font-black text-slate-900 tracking-tight">{track.name}</h3>
              <div className="flex items-center space-x-1.5 px-3 py-1 bg-slate-900 text-white rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg">
                {mastery.current.icon}
                <span>Level {mastery.current.level}</span>
              </div>
            </div>
            <p className="text-slate-500 font-medium">
              Investment: <span className="text-slate-900 font-bold">{totalHours} Hours</span> logged in this track.
            </p>
          </div>
          
          <div className="w-full md:w-96 space-y-3">
            <div className="flex justify-between items-end">
              <span className="text-xs font-black uppercase tracking-widest text-slate-400">Mastery Progress</span>
              <span className="text-lg font-black text-slate-900">{mastery.progress}%</span>
            </div>
            <div className="h-4 bg-slate-100 rounded-full overflow-hidden shadow-inner border border-slate-200 p-0.5">
              <div 
                className="h-full rounded-full transition-all duration-1000 ease-out shadow-[0_0_15px_rgba(0,0,0,0.1)] relative group"
                style={{ width: `${mastery.progress}%`, backgroundColor: track.color }}
              >
                <div className="absolute inset-0 bg-white/20 skew-x-[-20deg] translate-x-[-100%] group-hover:translate-x-[200%] transition-transform duration-1000" />
              </div>
            </div>
            <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
              <span>{mastery.current.name}</span>
              {mastery.next && (
                <span>Next: {mastery.next.name} ({mastery.next.hours - totalHours}h to go)</span>
              )}
            </div>
          </div>
        </div>

        {/* Level Roadmap Timeline */}
        <div className="px-8 pb-10 pt-6 border-t border-slate-50 mt-4 bg-slate-50/50">
           <div className="relative">
              <div className="absolute top-1/2 left-0 w-full h-1 bg-slate-200 -translate-y-1/2 rounded-full" />
              <div 
                className="absolute top-1/2 left-0 h-1 -translate-y-1/2 rounded-full transition-all duration-1000"
                style={{ 
                  width: `${(mastery.current.level / (MASTERY_LEVELS.length - 1)) * 100}%`,
                  backgroundColor: track.color 
                }}
              />

              <div className="relative flex justify-between items-center w-full">
                {MASTERY_LEVELS.map((level) => {
                  const isCompleted = totalHours >= level.hours;
                  const isCurrent = mastery.current.level === level.level;
                  
                  return (
                    <div key={level.level} className="flex flex-col items-center group relative">
                      <div 
                        className={`w-8 h-8 rounded-full border-4 flex items-center justify-center transition-all duration-500 z-10 ${
                          isCompleted ? 'border-white shadow-md' : 'border-slate-100 bg-slate-200'
                        } ${isCurrent ? 'scale-125 animate-pulse' : ''}`}
                        style={{ backgroundColor: isCompleted ? track.color : undefined }}
                      >
                        <div className={`transition-colors ${isCompleted ? 'text-white' : 'text-slate-400'}`}>
                          {level.icon}
                        </div>
                      </div>
                      <div className="absolute -bottom-8 whitespace-nowrap text-center">
                        <span className={`text-[9px] font-black uppercase tracking-tighter block ${isCurrent ? 'text-slate-900' : 'text-slate-400'}`}>
                          {level.name}
                        </span>
                        <span className="text-[8px] text-slate-400 block font-bold">{level.hours}h</span>
                      </div>
                    </div>
                  );
                })}
              </div>
           </div>
        </div>
        
        <div className="absolute top-0 right-0 p-4 opacity-[0.02] pointer-events-none translate-x-1/4 -translate-y-1/4">
          <LayoutGrid size={240} style={{ color: track.color }} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Dedication Graph */}
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Dedication Trend</h3>
              <p className="text-sm text-slate-500">Volume distribution over last 30 days.</p>
            </div>
            <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dedicationData}>
                <defs>
                  <linearGradient id="colorHours" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor={track.color} stopOpacity={0.3}/>
                    <stop offset="95%" stopColor={track.color} stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="date" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 10, fill: '#94a3b8' }}
                  interval={4}
                />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: '#94a3b8' }} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)' }}
                />
                <Area type="monotone" dataKey="hours" stroke={track.color} strokeWidth={3} fillOpacity={1} fill="url(#colorHours)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Neural Concept Map */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center space-x-2">
              <BrainCircuit size={18} className="text-indigo-600" />
              <span>Neural Concept Map</span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">Intensity represents cognitive load (Avg. Difficulty).</p>
          </div>
          
          <div className="h-[300px]">
            {conceptStats.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={conceptStats} layout="vertical" margin={{ left: -20, right: 20 }}>
                  <XAxis type="number" hide />
                  <YAxis 
                    type="category" 
                    dataKey="name" 
                    width={80} 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 600, fill: '#64748b' }} 
                  />
                  <Tooltip 
                    cursor={{ fill: 'transparent' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        const difficultyColor = getDifficultyColor(data.avgDifficulty);
                        return (
                          <div className="bg-slate-900 text-white p-4 rounded-xl text-xs shadow-2xl border border-slate-800">
                            <p className="font-black mb-2 uppercase tracking-widest text-indigo-400 border-b border-slate-800 pb-1">{data.name}</p>
                            <div className="space-y-1.5 font-bold">
                              <div className="flex justify-between items-center space-x-6">
                                <span className="text-slate-400">Frequency:</span>
                                <span>{data.count} Sessions</span>
                              </div>
                              <div className="flex justify-between items-center space-x-6">
                                <span className="text-slate-400">Avg Intensity:</span>
                                <span style={{ color: difficultyColor }}>{data.avgDifficulty}/10</span>
                              </div>
                            </div>
                            {data.avgDifficulty > 7 && (
                              <div className="mt-3 flex items-center space-x-1.5 text-orange-400 bg-orange-500/10 p-2 rounded-lg border border-orange-500/20">
                                <AlertCircle size={12} />
                                <span className="font-black uppercase tracking-tighter">High Cognitive Load</span>
                              </div>
                            )}
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]} barSize={20}>
                    {conceptStats.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={getDifficultyColor(entry.avgDifficulty)} />
                    ))}
                    <LabelList dataKey="count" position="right" style={{ fontSize: 10, fill: '#94a3b8', fontWeight: 'bold' }} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex flex-col items-center justify-center h-full text-slate-400 space-y-4">
                <Book size={48} className="opacity-10" />
                <p className="text-xs text-center px-8">Log sessions with concepts to map your neural progress.</p>
              </div>
            )}
          </div>
          
          <div className="mt-4 pt-4 border-t border-slate-50 flex flex-wrap gap-4 items-center text-[9px] font-bold uppercase tracking-widest text-slate-400">
             <div className="flex items-center space-x-1">
               <div className="w-2 h-2 rounded-full" style={{ backgroundColor: track.color }} />
               <span>Flow</span>
             </div>
             <div className="flex items-center space-x-1">
               <div className="w-2 h-2 rounded-full bg-yellow-500" />
               <span>Effort</span>
             </div>
             <div className="flex items-center space-x-1">
               <div className="w-2 h-2 rounded-full bg-orange-500" />
               <span>Stress</span>
             </div>
             <div className="flex items-center space-x-1">
               <div className="w-2 h-2 rounded-full bg-red-500" />
               <span>Critical</span>
             </div>
             <div className="flex items-center space-x-1">
               <div className="w-2 h-2 rounded-full bg-red-800" />
               <span>Burnout Risk</span>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Project Association */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center space-x-2">
            <GithubIcon size={18} className="text-slate-900" />
            <span>Associated Projects</span>
          </h3>
          <div className="space-y-3">
            {track.projectUrl ? (
              <a 
                href={track.projectUrl} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-between p-4 bg-slate-50 border border-slate-100 rounded-xl group hover:border-indigo-200 hover:bg-white transition-all"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-white rounded-lg border border-slate-100 shadow-sm text-slate-400 group-hover:text-indigo-600">
                    <GithubIcon size={20} />
                  </div>
                  <div>
                    <span className="text-sm font-bold text-slate-900 block">{track.name} Main Project</span>
                    <span className="text-xs text-slate-400 line-clamp-1">{track.projectUrl}</span>
                  </div>
                </div>
                <ExternalLink size={16} className="text-slate-300 group-hover:text-indigo-500" />
              </a>
            ) : (
              <div className="p-8 text-center border-2 border-dashed border-slate-100 rounded-2xl text-slate-400">
                <p className="text-sm">No GitHub project linked to this track.</p>
              </div>
            )}
            
            {Array.from(new Set(logs.map(l => l.resources).filter(Boolean))).slice(0, 5).map((url, idx) => (
              <a 
                key={idx}
                href={url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex items-center justify-between p-3 bg-white border border-slate-100 rounded-xl group hover:border-indigo-200 transition-all"
              >
                <div className="flex items-center space-x-3">
                  <ExternalLink size={16} className="text-slate-300" />
                  <span className="text-xs text-slate-600 truncate max-w-xs">{url}</span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Recent Session History */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-6 flex items-center space-x-2">
            <Clock size={18} className="text-indigo-500" />
            <span>Track Timeline</span>
          </h3>
          <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
            {logs.map(log => (
              <div key={log.id} className="flex items-start justify-between p-4 bg-slate-50 rounded-xl group">
                <div className="flex items-start space-x-3">
                  <div className="mt-1 flex flex-col items-center">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: track.color }} />
                    <div className="w-0.5 h-full bg-slate-200 min-h-[20px]" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2 mb-1 flex-wrap gap-y-1">
                      <span className="font-bold text-slate-900">{log.duration}h session</span>
                      <span className="text-xs text-slate-400 font-medium">{new Date(log.date).toLocaleDateString()}</span>
                      {(log.startTime || log.endTime) && (
                        <span className="flex items-center space-x-1 text-[10px] text-slate-400 bg-white px-2 py-0.5 rounded-full border border-slate-100 shadow-sm">
                          <Watch size={10} />
                          <span>{log.startTime || '??:??'}{log.endTime ? ` - ${log.endTime}` : ''}</span>
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-slate-500 italic mb-2">"{log.concepts}"</p>
                    <div className="flex items-center space-x-2">
                      <span 
                        className="text-[10px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded"
                        style={{ 
                          backgroundColor: `${getDifficultyColor(log.difficulty)}10`, 
                          color: getDifficultyColor(log.difficulty) 
                        }}
                      >
                        Intensity: {log.difficulty}/10
                      </span>
                    </div>
                  </div>
                </div>
                <button 
                  onClick={() => onDeleteLog(log.id)}
                  className="p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TrackDetail;
