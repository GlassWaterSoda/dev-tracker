
import React, { useState } from 'react';
import { Track, LogEntry } from '../types';
import { X, Clock, Brain, Star, Link as LinkIcon, Watch } from 'lucide-react';

interface LogFormProps {
  tracks: Track[];
  onClose: () => void;
  onSubmit: (log: Omit<LogEntry, 'id'>) => void;
}

const LogForm: React.FC<LogFormProps> = ({ tracks, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    trackId: tracks[0]?.id || '',
    duration: 1.5,
    date: new Date().toISOString().split('T')[0],
    startTime: new Date().toTimeString().slice(0, 5),
    endTime: '',
    concepts: '',
    difficulty: 5,
    resources: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      date: new Date(formData.date).toISOString()
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div className="flex items-center space-x-3">
             <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
                <Watch size={20} />
             </div>
             <h3 className="text-xl font-bold text-slate-900">Log Study Session</h3>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Track</label>
              <select
                value={formData.trackId}
                onChange={e => setFormData({ ...formData, trackId: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
                {tracks.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700">Date</label>
              <input
                type="date"
                value={formData.date}
                onChange={e => setFormData({ ...formData, date: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
              <Clock size={16} />
              <span>Duration (h)</span>
            </label>
            <input
              type="number"
              step="0.5"
              min="0.5"
              max="24"
              value={formData.duration}
              onChange={e => setFormData({ ...formData, duration: parseFloat(e.target.value) })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                <Watch size={16} />
                <span>Start Time</span>
              </label>
              <input
                type="time"
                value={formData.startTime}
                onChange={e => setFormData({ ...formData, startTime: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                <Watch size={16} />
                <span>End Time (Optional)</span>
              </label>
              <input
                type="time"
                value={formData.endTime}
                onChange={e => setFormData({ ...formData, endTime: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
              <Brain size={16} />
              <span>Concepts Learned</span>
            </label>
            <textarea
              required
              rows={3}
              value={formData.concepts}
              onChange={e => setFormData({ ...formData, concepts: e.target.value })}
              placeholder="What did you tackle today?"
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                  <Star size={16} />
                  <span>Difficulty: {formData.difficulty}/10</span>
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={formData.difficulty}
                  onChange={e => setFormData({ ...formData, difficulty: parseInt(e.target.value) })}
                  className="w-full accent-indigo-600"
                />
             </div>
             <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 flex items-center space-x-2">
                  <LinkIcon size={16} />
                  <span>Resource Link</span>
                </label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={formData.resources}
                  onChange={e => setFormData({ ...formData, resources: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
             </div>
          </div>

          <button
            type="submit"
            className="w-full bg-indigo-600 text-white font-bold py-4 rounded-xl shadow-lg shadow-indigo-200 hover:bg-indigo-700 transition-all active:scale-[0.98]"
          >
            LOG SESSION
          </button>
        </form>
      </div>
    </div>
  );
};

export default LogForm;
