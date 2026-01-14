
import React, { useState, useEffect, useMemo } from 'react';
import { Layout, Terminal, Flame, Calendar, PlusCircle, LogOut, Github, ChevronRight, Activity, BookOpen, Clock, Settings, Zap, FileOutput, ArrowLeft } from 'lucide-react';
import { Track, LogEntry, UserStats } from './types';
import Dashboard from './components/Dashboard';
import TrackManager from './components/TrackManager';
import LogForm from './components/LogForm';
import SaturdayReport from './components/SaturdayReport';
import FocusMode from './components/FocusMode';
import TrackDetail from './components/TrackDetail';

const STORAGE_KEYS = {
  TRACKS: 'dev_marathon_tracks',
  LOGS: 'dev_marathon_logs',
  USER_CONFIG: 'dev_marathon_user'
};

const INITIAL_TRACKS: Track[] = [
  { id: '1', name: 'Rust', color: '#f97316', projectUrl: 'https://github.com/rust-lang/rust' },
  { id: '2', name: 'MERN', color: '#3b82f6' },
  { id: '3', name: 'AI/ML', color: '#a855f7' },
];

const App: React.FC = () => {
  const [tracks, setTracks] = useState<Track[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.TRACKS);
    return saved ? JSON.parse(saved) : INITIAL_TRACKS;
  });

  const [logs, setLogs] = useState<LogEntry[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.LOGS);
    return saved ? JSON.parse(saved) : [];
  });

  const [targetDate, setTargetDate] = useState<string>(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.USER_CONFIG);
    if (saved) {
      try {
        const config = JSON.parse(saved);
        if (config.targetDate) return config.targetDate;
      } catch (e) {
        console.error("Failed to parse user config", e);
      }
    }
    const d = new Date();
    d.setMonth(d.getMonth() + 14);
    return d.toISOString().split('T')[0];
  });

  const [showLogForm, setShowLogForm] = useState(false);
  const [showSaturdayReport, setShowSaturdayReport] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [selectedTrackId, setSelectedTrackId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRACKS, JSON.stringify(tracks));
  }, [tracks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER_CONFIG, JSON.stringify({ targetDate }));
  }, [targetDate]);

  const addLog = (log: Omit<LogEntry, 'id'>) => {
    const newLog = { ...log, id: Math.random().toString(36).substr(2, 9) };
    setLogs(prev => [newLog, ...prev]);
    setShowLogForm(false);
  };

  const deleteLog = (id: string) => {
    setLogs(prev => prev.filter(l => l.id !== id));
  };

  const addTrack = (name: string, color: string, projectUrl?: string) => {
    const newTrack = { id: Math.random().toString(36).substr(2, 9), name, color, projectUrl };
    setTracks(prev => [...prev, newTrack]);
  };

  const removeTrack = (id: string) => {
    setTracks(prev => prev.filter(t => t.id !== id));
    setLogs(prev => prev.filter(l => l.trackId !== id));
    if (selectedTrackId === id) setSelectedTrackId(null);
  };

  const streak = useMemo(() => {
    const sortedDates: string[] = Array.from(new Set<string>(logs.map(l => l.date.split('T')[0]))).sort().reverse();
    let currentStreak = 0;
    let checkDate = new Date();
    checkDate.setHours(0, 0, 0, 0);

    for (const d of sortedDates) {
      const logDate = new Date(d);
      logDate.setHours(0, 0, 0, 0);
      const diff = Math.floor((checkDate.getTime() - logDate.getTime()) / (1000 * 3600 * 24));
      
      if (diff <= 1) {
        currentStreak++;
        checkDate = logDate;
      } else {
        break;
      }
    }
    return currentStreak;
  }, [logs]);

  const activeTrack = useMemo(() => 
    tracks.find(t => t.id === selectedTrackId) || null,
    [tracks, selectedTrackId]
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Sidebar - Desktop */}
      <aside className="w-full lg:w-64 bg-slate-900 text-white flex flex-col p-6 space-y-8 sticky top-0 h-auto lg:h-screen">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-600 rounded-lg">
            <Terminal size={24} />
          </div>
          <h1 className="text-xl font-bold tracking-tight">DevMarathon</h1>
        </div>

        <nav className="flex-1 space-y-1">
          <button 
            onClick={() => setSelectedTrackId(null)}
            className={`flex items-center w-full space-x-3 px-3 py-2 rounded-md transition-all ${!selectedTrackId ? 'bg-slate-800 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-white'}`}
          >
            <Activity size={18} />
            <span>Dashboard</span>
          </button>
          <button onClick={() => setShowLogForm(true)} className="flex items-center w-full space-x-3 px-3 py-2 text-slate-400 rounded-md transition-all hover:bg-slate-800 hover:text-white">
            <PlusCircle size={18} />
            <span>Log Session</span>
          </button>
          <button onClick={() => setIsFocusMode(true)} className="flex items-center w-full space-x-3 px-3 py-2 text-slate-400 rounded-md transition-all hover:bg-slate-800 hover:text-white group">
            <Zap size={18} className="group-hover:text-yellow-400" />
            <span>Focus Mode</span>
          </button>
          <button onClick={() => setShowSaturdayReport(true)} className="flex items-center w-full space-x-3 px-3 py-2 text-slate-400 rounded-md transition-all hover:bg-slate-800 hover:text-white group">
            <FileOutput size={18} className="group-hover:text-purple-400" />
            <span>Mentor Export</span>
          </button>
        </nav>

        <div className="pt-8 border-t border-slate-800">
           <TrackManager 
            tracks={tracks} 
            onAdd={addTrack} 
            onRemove={removeTrack} 
            onSelect={setSelectedTrackId}
            selectedId={selectedTrackId}
           />
        </div>

        <div className="mt-auto space-y-4">
           <div className="bg-slate-800 p-4 rounded-xl border border-slate-700">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-slate-400 font-medium uppercase tracking-wider">Streak</span>
                <Flame size={16} className={`${streak > 0 ? 'text-orange-500 fill-orange-500 animate-pulse' : 'text-slate-600'}`} />
              </div>
              <div className="text-2xl font-bold">{streak} Days</div>
           </div>

           <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700/50">
              <div className="flex items-center space-x-2 mb-2 text-slate-400">
                <Settings size={14} />
                <span className="text-xs font-medium uppercase tracking-wider">Goal Date</span>
              </div>
              <input 
                type="date" 
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
           </div>

           <button className="flex items-center w-full space-x-3 px-3 py-2 text-slate-400 transition-all hover:text-red-400">
             <LogOut size={18} />
             <span>Sign Out</span>
           </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 bg-slate-50 p-4 lg:p-8 overflow-y-auto">
        <header className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            {selectedTrackId && activeTrack ? (
              <div className="flex items-center space-x-4">
                <button 
                  onClick={() => setSelectedTrackId(null)}
                  className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors shadow-sm"
                >
                  <ArrowLeft size={20} />
                </button>
                <div>
                  <h2 className="text-2xl font-bold text-slate-900">{activeTrack.name} Deep-Dive</h2>
                  <p className="text-slate-500">Track Mastery & Progress Analytics</p>
                </div>
              </div>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-slate-900">Marathon Overview</h2>
                <p className="text-slate-500">Tracking mastery journey until {new Date(targetDate).toLocaleDateString()}.</p>
              </>
            )}
          </div>
          <div className="flex space-x-3">
            <button 
              onClick={() => setIsFocusMode(true)}
              className="px-4 py-2 bg-slate-900 text-white rounded-lg font-semibold flex items-center space-x-2 hover:bg-black transition-all shadow-md active:scale-95"
            >
              <Zap size={20} className="text-yellow-400" />
              <span>Deep Work</span>
            </button>
            <button 
              onClick={() => setShowLogForm(true)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold flex items-center space-x-2 hover:bg-indigo-700 transition-all shadow-md active:scale-95 shadow-indigo-200"
            >
              <PlusCircle size={20} />
              <span>Log Hours</span>
            </button>
          </div>
        </header>

        {selectedTrackId && activeTrack ? (
          <TrackDetail 
            track={activeTrack} 
            logs={logs.filter(l => l.trackId === activeTrack.id)} 
            onDeleteLog={deleteLog}
          />
        ) : (
          <Dashboard 
            logs={logs} 
            tracks={tracks} 
            targetDate={targetDate} 
            onDeleteLog={deleteLog} 
            onSelectTrack={setSelectedTrackId}
          />
        )}

        {/* Modals */}
        {showLogForm && (
          <LogForm tracks={tracks} onClose={() => setShowLogForm(false)} onSubmit={addLog} />
        )}
        {showSaturdayReport && (
          <SaturdayReport logs={logs} tracks={tracks} onClose={() => setShowSaturdayReport(false)} />
        )}
        {isFocusMode && (
          <FocusMode tracks={tracks} onClose={() => setIsFocusMode(false)} />
        )}
      </main>
    </div>
  );
};

export default App;
