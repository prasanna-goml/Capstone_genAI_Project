import React, { useState } from 'react';
import { FileText, ExternalLink, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { SourceInfo } from '../types';

interface SourceCardProps {
  source: SourceInfo;
  index?: number;
  onOpenDocument: (docName: string) => void;
}

export const SourceCard: React.FC<SourceCardProps> = ({ source, onOpenDocument }) => {
  const [expanded, setExpanded] = useState(false);

  // Format relevance score as percentage if present
  const scorePercent = source.score ? Math.round(source.score * 100) : null;

  return (
    <div className="group rounded-xl bg-white/90 dark:bg-slate-800/80 border border-blue-100 dark:border-slate-700/80 p-3.5 shadow-sm hover:shadow-md transition-all hover:border-blue-300 dark:hover:border-blue-500/50 backdrop-blur-md">
      
      {/* Top Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center space-x-2 min-w-0">
          <div className="p-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400 shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <button
              onClick={() => onOpenDocument(source.document)}
              className="text-xs font-semibold text-slate-800 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors text-left truncate flex items-center space-x-1"
              title={`View ${source.document}`}
            >
              <span className="truncate">{source.title || source.document}</span>
              <ExternalLink className="w-3 h-3 shrink-0 opacity-60 group-hover:opacity-100" />
            </button>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 block font-mono">
              {source.document}
            </span>
          </div>
        </div>

        {/* Score Badge */}
        {scorePercent !== null && (
          <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800/60 flex items-center space-x-1">
            <Sparkles className="w-2.5 h-2.5" />
            <span>{scorePercent}% Match</span>
          </span>
        )}
      </div>

      {/* Snippet Preview */}
      <div className="mt-2.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-sans bg-slate-50/70 dark:bg-slate-900/60 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
        <p className={expanded ? '' : 'line-clamp-2'}>
          {source.snippet}
        </p>
      </div>

      {/* Card Footer Actions */}
      <div className="mt-2 flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800/60">
        <button
          onClick={() => setExpanded(!expanded)}
          className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline flex items-center space-x-0.5 font-medium"
        >
          <span>{expanded ? 'Show less' : 'Expand snippet'}</span>
          {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>

        <button
          onClick={() => onOpenDocument(source.document)}
          className="text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 font-medium transition-colors"
        >
          View Doc →
        </button>
      </div>
    </div>
  );
};
