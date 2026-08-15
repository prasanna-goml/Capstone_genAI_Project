import React, { useState } from 'react';
import { ShieldCheck, Cpu, Database, RefreshCw, BookOpen, CheckCircle2 } from 'lucide-react';
import { HealthStatus } from '../types';
import { triggerReingest } from '../api';

interface HeaderProps {
  health: HealthStatus | null;
  onRefreshHealth: () => void;
  onOpenTopics: () => void;
  topicsCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  health,
  onRefreshHealth,
  onOpenTopics,
  topicsCount
}) => {
  const [reindexing, setReindexing] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleReindex = async () => {
    try {
      setReindexing(true);
      const res = await triggerReingest();
      setToastMessage(`Indexed ${res.total_chunks} chunks successfully!`);
      onRefreshHealth();
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err: any) {
      setToastMessage(`Error: ${err.message}`);
      setTimeout(() => setToastMessage(null), 4000);
    } finally {
      setReindexing(false);
    }
  };

  const isOnline = health && health.status !== 'offline';

  return (
    <header className="sticky top-0 z-30 w-full border-b border-blue-500/20 bg-slate-900/80 backdrop-blur-xl transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Left: Brand Identity */}
        <div className="flex items-center space-x-3">
          <div className="relative">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <ShieldCheck className="w-6 h-6 text-white" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-900 ring-2 ring-emerald-500/20 animate-pulse"></span>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold bg-gradient-to-r from-white via-blue-100 to-blue-300 bg-clip-text text-transparent">
                IT Helpdesk AI
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-semibold tracking-wider uppercase rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300">
                RAG + Tools
              </span>
            </div>
            <p className="text-xs text-slate-400 font-normal">
              Grounded Enterprise Knowledge Assistant
            </p>
          </div>
        </div>

        {/* Right: Status Indicators & Actions */}
        <div className="flex items-center space-x-3">
          
          {/* Topics Quick Link */}
          <button
            onClick={onOpenTopics}
            className="hidden md:flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700/80 border border-slate-700/80 text-xs font-medium text-slate-200 transition-all hover:border-blue-500/50 hover:shadow-md hover:shadow-blue-500/10"
          >
            <BookOpen className="w-3.5 h-3.5 text-blue-400" />
            <span>Knowledge Base</span>
            <span className="ml-1 px-1.5 py-0.2 rounded-full bg-blue-500/20 text-blue-300 text-[10px]">
              {topicsCount}
            </span>
          </button>

          {/* Qdrant Status Badge */}
          <div className="hidden sm:flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-slate-800/60 border border-slate-700/60 text-[11px] text-slate-300">
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span>Qdrant Local:</span>
            <span className="font-semibold text-cyan-300">
              {health?.indexed_chunks ?? 0} Chunks
            </span>
          </div>

          {/* Groq Model Badge */}
          <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1 rounded-md bg-slate-800/60 border border-slate-700/60 text-[11px] text-slate-300">
            <Cpu className="w-3.5 h-3.5 text-indigo-400" />
            <span>LLM:</span>
            <span className="font-medium text-indigo-300 truncate max-w-[120px]">
              {health?.groq_model || 'Groq Llama-3.3'}
            </span>
          </div>

          {/* Backend Status Dot */}
          <div className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-[11px]">
            {isOnline ? (
              <>
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span className="text-emerald-400 font-medium">Online</span>
              </>
            ) : (
              <>
                <span className="w-2 h-2 rounded-full bg-rose-400 animate-ping"></span>
                <span className="text-rose-400 font-medium">Connecting...</span>
              </>
            )}
          </div>

          {/* Re-index Button */}
          <button
            onClick={handleReindex}
            disabled={reindexing}
            title="Re-index Knowledge Base documents"
            className={`p-2 rounded-lg bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/30 text-blue-400 transition-all ${
              reindexing ? 'opacity-50 cursor-not-allowed' : 'hover:border-blue-400'
            }`}
          >
            <RefreshCw className={`w-4 h-4 ${reindexing ? 'animate-spin text-blue-300' : ''}`} />
          </button>
        </div>
      </div>

      {/* Reindex Toast Banner */}
      {toastMessage && (
        <div className="w-full bg-blue-600 text-white text-xs py-1.5 px-4 text-center font-medium shadow-md flex items-center justify-center space-x-2 transition-all">
          <CheckCircle2 className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}
    </header>
  );
};
