
import React, { useState } from 'react';
import { LogEntry, Track } from '../types';
import { GoogleGenAI } from '@google/genai';
import { X, Copy, Check, Sparkles, Loader2, FileOutput } from 'lucide-react';

interface SaturdayReportProps {
  logs: LogEntry[];
  tracks: Track[];
  onClose: () => void;
}

const SaturdayReport: React.FC<SaturdayReportProps> = ({ logs, tracks, onClose }) => {
  const [report, setReport] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const generateReport = async () => {
    setLoading(true);
    try {
      const last7DaysLogs = logs.filter(log => {
        const logDate = new Date(log.date);
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        return logDate >= sevenDaysAgo;
      });

      const logsContext = last7DaysLogs.map(l => {
        const track = tracks.find(t => t.id === l.trackId)?.name;
        return `- ${track}: ${l.duration}h on ${new Date(l.date).toLocaleDateString()}. Focus: ${l.concepts}. Difficulty: ${l.difficulty}/10. Start Time: ${l.startTime || 'Not recorded'}.`;
      }).join('\n');

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `You are a professional mentor for a rigorous developer self-study program. Generate a "Saturday Mentor Report" in Markdown based on the provided logs from the last 7 days.
        
        REQUIRED FORMAT:
        **Week X Report: [TOTAL_HOURS]**
        - **[Track Name]:** [Total Hours for this track] (Topics: [List summarized concepts])
        - **[Track Name]:** [Total Hours for this track] (Topics: [List summarized concepts])
        - **Blockers:** Summarize any high-difficulty sessions or patterns of struggle.
        - **Bio-Rhythm Note:** Note if the user is logging most hours early or late based on Start Times.
        
        Logs:
        ${logsContext}`,
        config: { temperature: 0.7 }
      });

      setReport(response.text || 'Failed to generate report.');
    } catch (error) {
      console.error(error);
      setReport('Error generating AI report. Please check API key configuration.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(report);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
      <div className="bg-white w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-slate-100">
          <div className="flex items-center space-x-3">
             <div className="p-2 bg-purple-100 text-purple-600 rounded-lg">
                <FileOutput size={20} />
             </div>
             <div>
                <h3 className="text-xl font-bold text-slate-900">Mentor Export</h3>
                <p className="text-sm text-slate-500">Automated accountability for your mentor chat.</p>
             </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {!report && !loading && (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
                <Sparkles size={32} />
              </div>
              <h4 className="text-lg font-bold text-slate-800 mb-2">Ready to export?</h4>
              <p className="text-slate-500 mb-8 max-w-sm mx-auto">I'll format your last 7 days of grind into a perfect Markdown summary for your mentor session.</p>
              <button
                onClick={generateReport}
                className="bg-indigo-600 text-white font-bold px-8 py-3 rounded-xl hover:bg-indigo-700 transition-shadow shadow-lg shadow-indigo-100"
              >
                Generate Mentor Report
              </button>
            </div>
          )}

          {loading && (
            <div className="text-center py-20">
              <Loader2 className="animate-spin mx-auto text-indigo-600 mb-4" size={48} />
              <p className="text-slate-600 font-medium">Analyzing cycles and bio-rhythms...</p>
            </div>
          )}

          {report && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                 <span className="text-xs font-bold text-slate-400 uppercase">Mentor-Ready Markdown</span>
                 <button 
                  onClick={copyToClipboard}
                  className="flex items-center space-x-2 text-sm font-semibold text-indigo-600 hover:text-indigo-700"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                  <span>{copied ? 'Copied!' : 'Copy Markdown'}</span>
                </button>
              </div>
              <div className="bg-slate-900 text-slate-100 p-6 rounded-xl font-mono text-sm whitespace-pre-wrap border border-slate-800 leading-relaxed shadow-inner">
                {report}
              </div>
              <div className="flex justify-between">
                <button 
                  onClick={() => setReport('')}
                  className="text-sm text-slate-500 hover:text-slate-700"
                >
                  ← Recalculate
                </button>
                <div className="flex items-center space-x-1 text-xs text-emerald-600 font-medium">
                   <Check size={12} />
                   <span>Accountability automated</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SaturdayReport;
