
import React, { useState } from 'react';
import { Track } from '../types';
import { Plus, X, Tag, Github, Link } from 'lucide-react';

interface TrackManagerProps {
  tracks: Track[];
  onAdd: (name: string, color: string, projectUrl?: string) => void;
  onRemove: (id: string) => void;
  onSelect?: (id: string) => void;
  selectedId?: string | null;
}

const COLORS = [
  '#f97316', '#3b82f6', '#a855f7', '#10b981', '#ef4444', '#f59e0b', '#6366f1', '#ec4899'
];

const TrackManager: React.FC<TrackManagerProps> = ({ tracks, onAdd, onRemove, onSelect, selectedId }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [projectUrl, setProjectUrl] = useState('');
  const [color, setColor] = useState(COLORS[0]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAdd(name.trim(), color, projectUrl.trim() || undefined);
      setName('');
      setProjectUrl('');
      setIsAdding(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest">Your Tracks</h3>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="p-1 hover:bg-slate-800 rounded text-slate-400 transition-colors"
        >
          <Plus size={16} />
        </button>
      </div>

      <div className="space-y-2">
        {tracks.map(track => (
          <div 
            key={track.id} 
            onClick={() => onSelect?.(track.id)}
            className={`flex items-center justify-between group px-2 py-2 rounded-lg cursor-pointer transition-all ${selectedId === track.id ? 'bg-slate-800 text-white shadow-lg' : 'hover:bg-slate-800/50'}`}
          >
            <div className="flex items-center space-x-3">
              <div className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: track.color }} />
              <div className="flex flex-col">
                <span className="text-sm font-medium">{track.name}</span>
                {track.projectUrl && <Github size={10} className="text-slate-500" />}
              </div>
            </div>
            <button 
              onClick={(e) => { e.stopPropagation(); onRemove(track.id); }}
              className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-red-400 transition-all p-1"
            >
              <X size={14} />
            </button>
          </div>
        ))}
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="p-4 bg-slate-800 rounded-xl space-y-4 mt-2 border border-slate-700 animate-in fade-in slide-in-from-top-2">
          <div className="space-y-3">
            <input
              autoFocus
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="Track name (e.g. Rust)"
              className="w-full bg-slate-900 text-white text-sm px-3 py-2 rounded-lg border border-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
            <div className="relative">
              <Github size={14} className="absolute left-3 top-2.5 text-slate-500" />
              <input
                type="url"
                value={projectUrl}
                onChange={e => setProjectUrl(e.target.value)}
                placeholder="GitHub Project URL"
                className="w-full bg-slate-900 text-white text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
          </div>
          
          <div className="flex flex-wrap gap-1.5">
            {COLORS.map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                className={`w-5 h-5 rounded-full border-2 transition-transform hover:scale-110 ${color === c ? 'border-white' : 'border-transparent'}`}
                style={{ backgroundColor: c }}
              />
            ))}
          </div>
          <div className="flex space-x-2 pt-1">
            <button 
              type="submit" 
              className="flex-1 bg-indigo-600 text-white text-xs font-bold py-2.5 rounded-lg hover:bg-indigo-500 transition-colors"
            >
              CREATE
            </button>
            <button 
              type="button" 
              onClick={() => setIsAdding(false)}
              className="flex-1 bg-slate-700 text-slate-300 text-xs font-bold py-2.5 rounded-lg hover:bg-slate-600 transition-colors"
            >
              CANCEL
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default TrackManager;
