
import React, { useState, useEffect, useRef } from 'react';
import { X, Play, Pause, RotateCcw, Volume2, VolumeX, Brain, Coffee, ShieldAlert, Target, ChevronRight, Settings2 } from 'lucide-react';
import { Track } from '../types';

interface FocusModeProps {
  tracks: Track[];
  onClose: () => void;
}

const FOCUS_PRESETS = [25, 45, 60, 90, 120];
const REST_PRESETS = [5, 10, 15, 20, 30];

const FocusMode: React.FC<FocusModeProps> = ({ tracks, onClose }) => {
  const [mode, setMode] = useState<'work' | 'rest'>('work');
  const [duration, setDuration] = useState(90); // minutes
  const [timeLeft, setTimeLeft] = useState(90 * 60);
  const [isActive, setIsActive] = useState(false);
  const [isBossMode, setIsBossMode] = useState(false);
  const [selectedTrackId, setSelectedTrackId] = useState<string>(tracks[0]?.id || '');
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const selectedTrack = tracks.find(t => t.id === selectedTrackId);

  useEffect(() => {
    let interval: any = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((time) => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      setIsActive(false);
      const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3');
      audio.play().catch(() => {});
      alert(mode === 'work' ? "Focus session complete! Time to decompress." : "Rest complete. Ready to return to the grind?");
    }
    return () => clearInterval(interval);
  }, [isActive, timeLeft, mode]);

  const toggleTimer = () => setIsActive(!isActive);
  
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(duration * 60);
  };

  const handleModeSwitch = (newMode: 'work' | 'rest') => {
    setMode(newMode);
    const newDuration = newMode === 'work' ? 90 : 20;
    setDuration(newDuration);
    setTimeLeft(newDuration * 60);
    setIsActive(false);
  };

  const updateDuration = (mins: number) => {
    setDuration(mins);
    setTimeLeft(mins * 60);
    setIsActive(false);
    setShowSettings(false);
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`fixed inset-0 z-[100] flex flex-col items-center justify-center p-6 transition-colors duration-1000 ${
      mode === 'work' ? 'bg-slate-950' : 'bg-slate-900'
    } text-white`}>
      
      {/* Header Controls */}
      <div className={`absolute top-8 left-8 right-8 flex justify-between items-center transition-opacity duration-500 ${isBossMode ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
        <div className="flex items-center space-x-4">
          <div className="p-3 bg-slate-900 rounded-2xl border border-slate-800 flex items-center space-x-3">
             <div className="w-2 h-2 rounded-full animate-pulse bg-indigo-500" />
             <span className="text-xs font-bold tracking-widest text-slate-400 uppercase">Boss Mode Active</span>
          </div>
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="p-3 bg-slate-900 hover:bg-slate-800 rounded-2xl border border-slate-800 text-slate-400 hover:text-white transition-all"
          >
            <Settings2 size={20} />
          </button>
        </div>
        
        <button 
          onClick={onClose}
          className="p-3 bg-slate-900 hover:bg-red-900/40 rounded-full transition-all text-slate-400 hover:text-red-400 border border-slate-800"
        >
          <X size={24} />
        </button>
      </div>

      {/* Main Focus Area */}
      <div className="max-w-4xl w-full flex flex-col items-center space-y-8">
        
        {/* Track Selection & Mode Toggle */}
        <div className={`flex flex-col items-center space-y-6 transition-all duration-700 ${isBossMode ? 'scale-75 opacity-50' : 'scale-100'}`}>
          <div className="flex bg-slate-900/50 p-1.5 rounded-2xl border border-slate-800">
            <button 
              onClick={() => handleModeSwitch('work')}
              className={`px-8 py-3 rounded-xl font-bold transition-all text-sm ${mode === 'work' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' : 'text-slate-500 hover:text-slate-300'}`}
            >
              FOCUS
            </button>
            <button 
              onClick={() => handleModeSwitch('rest')}
              className={`px-8 py-3 rounded-xl font-bold transition-all text-sm ${mode === 'rest' ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' : 'text-slate-500 hover:text-slate-300'}`}
            >
              REST
            </button>
          </div>

          {!isBossMode && (
            <div className="flex items-center space-x-3">
              <Target size={18} className="text-slate-500" />
              <select 
                value={selectedTrackId}
                onChange={(e) => setSelectedTrackId(e.target.value)}
                className="bg-transparent text-slate-300 font-bold focus:outline-none cursor-pointer hover:text-white transition-colors"
              >
                {tracks.map(t => (
                  <option key={t.id} value={t.id} className="bg-slate-900">{t.name.toUpperCase()}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* The Clock */}
        <div className="relative group">
          <div className={`text-[14rem] md:text-[18rem] font-black tracking-tighter tabular-nums leading-none select-none transition-all duration-1000 ${
            isActive ? (mode === 'work' ? 'text-white' : 'text-emerald-400') : 'text-slate-700'
          }`}>
            {formatTime(timeLeft)}
          </div>
          
          {/* Progress Ring (Conceptual Glow) */}
          <div className={`absolute inset-0 -m-12 blur-[100px] rounded-full opacity-20 transition-all duration-1000 ${
            isActive ? (mode === 'work' ? 'bg-indigo-600' : 'bg-emerald-600') : 'bg-transparent'
          }`} />
        </div>

        {/* Active Task for Boss Mode */}
        {isBossMode && selectedTrack && (
          <div className="animate-pulse">
            <span className="text-2xl font-black tracking-[0.5em] text-slate-500 uppercase">{selectedTrack.name}</span>
          </div>
        )}

        {/* Timer Controls */}
        <div className="flex items-center justify-center space-x-12 z-10">
           <button 
             onClick={resetTimer}
             className={`p-5 bg-slate-900 rounded-3xl hover:bg-slate-800 transition-all active:scale-90 border border-slate-800 text-slate-500 ${isBossMode ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
           >
             <RotateCcw size={28} />
           </button>
           
           <button 
             onClick={toggleTimer}
             className={`p-12 rounded-full transition-all active:scale-95 shadow-2xl ${
               isActive 
               ? 'bg-slate-800 text-white border-4 border-slate-700' 
               : 'bg-white text-slate-950 hover:scale-105'
             }`}
           >
             {isActive ? <Pause size={56} fill="currentColor" /> : <Play size={56} fill="currentColor" className="ml-2" />}
           </button>

           <div className={`flex flex-col items-center space-y-4 ${isBossMode ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
              <button 
                onClick={() => setIsAudioPlaying(!isAudioPlaying)}
                className={`p-5 rounded-3xl transition-all active:scale-90 border border-slate-800 ${isAudioPlaying ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-500'}`}
              >
                {isAudioPlaying ? <Volume2 size={28} /> : <VolumeX size={28} />}
              </button>
           </div>
        </div>

        {/* Immersion Switch (Boss Mode) */}
        <div className={`pt-12 flex items-center space-x-4 transition-opacity duration-500 ${showSettings ? 'opacity-0' : 'opacity-100'}`}>
           <span className={`text-xs font-bold tracking-widest uppercase transition-colors ${isBossMode ? 'text-indigo-400' : 'text-slate-500'}`}>
             {isBossMode ? 'IMMERSION ACTIVE' : 'BOSS MODE'}
           </span>
           <button 
             onClick={() => setIsBossMode(!isBossMode)}
             className={`w-14 h-7 rounded-full transition-all relative ${isBossMode ? 'bg-indigo-600' : 'bg-slate-800'}`}
           >
             <div className={`absolute top-1 w-5 h-5 bg-white rounded-full transition-all ${isBossMode ? 'left-8' : 'left-1'}`} />
           </button>
        </div>
      </div>

      {/* Settings Panel Overlay */}
      {showSettings && (
        <div className="fixed inset-0 z-[110] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-6 animate-in fade-in zoom-in-95 duration-200">
           <div className="bg-slate-900 border border-slate-800 p-8 rounded-3xl max-w-md w-full space-y-8">
              <div className="flex justify-between items-center">
                <h4 className="text-xl font-bold">Timer Settings</h4>
                <button onClick={() => setShowSettings(false)} className="text-slate-500 hover:text-white"><X /></button>
              </div>

              <div className="space-y-6">
                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Focus Duration (mins)</label>
                  <div className="grid grid-cols-5 gap-2">
                    {FOCUS_PRESETS.map(p => (
                      <button 
                        key={p} 
                        onClick={() => updateDuration(p)}
                        className={`py-2 rounded-lg text-xs font-bold transition-all ${duration === p && mode === 'work' ? 'bg-indigo-600' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest">Rest Duration (mins)</label>
                  <div className="grid grid-cols-5 gap-2">
                    {REST_PRESETS.map(p => (
                      <button 
                        key={p} 
                        onClick={() => { setMode('rest'); updateDuration(p); }}
                        className={`py-2 rounded-lg text-xs font-bold transition-all ${duration === p && mode === 'rest' ? 'bg-emerald-600' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4">
                 <button 
                  onClick={() => setShowSettings(false)}
                  className="w-full py-4 bg-white text-slate-950 font-bold rounded-2xl hover:bg-slate-200 transition-colors"
                 >
                   DONE
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Background Ambience UI */}
      <div className="absolute inset-0 pointer-events-none opacity-10 overflow-hidden">
         <div className={`absolute top-1/4 left-1/4 w-[500px] h-[500px] blur-[160px] rounded-full animate-pulse transition-colors duration-1000 ${
           mode === 'work' ? 'bg-indigo-600' : 'bg-emerald-600'
         }`}></div>
         <div className={`absolute bottom-1/4 right-1/4 w-[500px] h-[500px] blur-[160px] rounded-full animate-pulse delay-1000 transition-colors duration-1000 ${
           mode === 'work' ? 'bg-blue-600' : 'bg-teal-600'
         }`}></div>
      </div>
    </div>
  );
};

export default FocusMode;
