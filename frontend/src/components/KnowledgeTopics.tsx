import React, { useState } from 'react';
import { BookOpen, Search, ArrowRight, FileText, X } from 'lucide-react';
import { TopicItem } from '../types';

interface KnowledgeTopicsProps {
  topics: TopicItem[];
  onOpenDocument: (docName: string) => void;
  onAskTopic: (query: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export const KnowledgeTopics: React.FC<KnowledgeTopicsProps> = ({
  topics,
  onOpenDocument,
  onAskTopic,
  isOpen,
  onClose
}) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredTopics = topics.filter(t => 
    t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.document_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.summary.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 overflow-hidden bg-slate-950/60 backdrop-blur-sm flex justify-end transition-opacity">
      <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl animate-in slide-in-from-right duration-300">
        
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="p-2 rounded-lg bg-blue-500/20 text-blue-400">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Knowledge Base</h2>
              <p className="text-xs text-slate-400">
                {topics.length} Indexed IT Documentation Guides
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search Input */}
        <div className="p-4 border-b border-slate-800/80">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search topics, policies, or guides..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl bg-slate-800/90 border border-slate-700 text-white placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Topics List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredTopics.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">
              No matching documents found.
            </div>
          ) : (
            filteredTopics.map((topic, idx) => (
              <div
                key={idx}
                className="group p-3.5 rounded-xl bg-slate-800/60 border border-slate-700/60 hover:border-blue-500/60 hover:bg-slate-800 transition-all shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-blue-500/20 text-blue-300 border border-blue-400/20">
                      {topic.category}
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-slate-400">
                    {topic.document_name}
                  </span>
                </div>

                <h3 className="text-xs font-semibold text-slate-100 mt-2 group-hover:text-blue-300 transition-colors">
                  {topic.title}
                </h3>
                
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                  {topic.summary}
                </p>

                {/* Key Sections Tags */}
                {topic.sections && topic.sections.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {topic.sections.slice(0, 3).map((sec, sIdx) => (
                      <span
                        key={sIdx}
                        className="text-[10px] px-1.5 py-0.5 rounded bg-slate-900/80 text-slate-400 border border-slate-800"
                      >
                        {sec}
                      </span>
                    ))}
                    {topic.sections.length > 3 && (
                      <span className="text-[10px] text-slate-500 self-center">
                        +{topic.sections.length - 3} more
                      </span>
                    )}
                  </div>
                )}

                {/* Actions */}
                <div className="mt-3 pt-2.5 border-t border-slate-700/60 flex items-center justify-between">
                  <button
                    onClick={() => {
                      onOpenDocument(topic.document_name);
                      onClose();
                    }}
                    className="text-[11px] text-blue-400 hover:text-blue-300 font-medium flex items-center space-x-1"
                  >
                    <FileText className="w-3 h-3" />
                    <span>Read Full Guide</span>
                  </button>

                  <button
                    onClick={() => {
                      onAskTopic(`Tell me about ${topic.title}`);
                      onClose();
                    }}
                    className="text-[11px] text-slate-400 hover:text-white flex items-center space-x-1"
                  >
                    <span>Ask AI</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Sidebar Footer */}
        <div className="p-3 border-t border-slate-800 text-center bg-slate-900/90 text-[11px] text-slate-400">
          Loaded from corporate <code className="text-blue-400">/data</code> repository
        </div>
      </div>
    </div>
  );
};
