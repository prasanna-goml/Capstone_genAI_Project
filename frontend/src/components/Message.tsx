import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  User, 
  Bot, 
  Wrench, 
  Clock, 
  Copy, 
  Check, 
  BookMarked, 
  AlertTriangle
} from 'lucide-react';
import { MessageType } from '../types';
import { SourceCard } from './SourceCard';

interface MessageProps {
  message: MessageType;
  onOpenDocument: (docName: string) => void;
}

export const Message: React.FC<MessageProps> = ({ message, onOpenDocument }) => {
  const [copied, setCopied] = useState(false);
  const [showSources, setShowSources] = useState(true);

  const isUser = message.role === 'user';
  const hasSources = message.sources && message.sources.length > 0;
  const hasTools = message.tools_used && message.tools_used.length > 0;
  const isFallback = message.content.includes("I couldn't find this information in the knowledge base");

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} py-2`}>
      <div className={`flex max-w-3xl w-full space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className="shrink-0 mt-1">
          {isUser ? (
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <User className="w-4 h-4" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20">
              <Bot className="w-4 h-4" />
            </div>
          )}
        </div>

        {/* Message Content Bubble */}
        <div className="flex-1 min-w-0">
          
          {/* User Message */}
          {isUser ? (
            <div className="rounded-2xl rounded-tr-sm bg-gradient-to-r from-blue-600 to-indigo-600 text-white p-4 shadow-md shadow-blue-600/10">
              <p className="text-sm leading-relaxed whitespace-pre-wrap font-medium">
                {message.content}
              </p>
              <div className="mt-1.5 flex justify-end">
                <span className="text-[10px] text-blue-200/80">{message.timestamp}</span>
              </div>
            </div>
          ) : (
            
            /* AI Assistant Message */
            <div className="rounded-2xl rounded-tl-sm glass-panel dark:glass-panel-dark p-5 shadow-lg border border-slate-200/80 dark:border-slate-700/80 backdrop-blur-xl">
              
              {/* Tool Calling Trace Pills */}
              {hasTools && (
                <div className="mb-3.5 pb-3 border-b border-slate-200/60 dark:border-slate-700/60">
                  <div className="flex items-center space-x-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                    <Wrench className="w-3 h-3 text-blue-500" />
                    <span>Agent Tool Executions</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {message.tools_used!.map((tool, idx) => (
                      <div
                        key={idx}
                        className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-lg bg-blue-50/80 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/60 text-xs text-blue-700 dark:text-blue-300 font-mono"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                        <span className="font-semibold">{tool.tool_name}</span>
                        {tool.arguments.query && (
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[180px]">
                            ("{tool.arguments.query}")
                          </span>
                        )}
                        <span className="text-[10px] px-1.5 py-0.2 rounded bg-blue-200/60 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200 font-sans">
                          {tool.result_summary}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Strict Grounding Fallback Alert */}
              {isFallback && (
                <div className="mb-3 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs flex items-start space-x-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Knowledge Boundary Active</p>
                    <p className="mt-0.5 text-amber-700 dark:text-amber-400/90 text-[11px]">
                      The AI assistant is strictly restricted to company IT documents. This topic was not found in the indexed knowledge base.
                    </p>
                  </div>
                </div>
              )}

              {/* Rendered Answer Body */}
              <div className="prose-it text-slate-800 dark:text-slate-100 text-sm">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {message.content}
                </ReactMarkdown>
              </div>

              {/* Source References Section */}
              {hasSources && (
                <div className="mt-4 pt-3.5 border-t border-slate-200/70 dark:border-slate-700/70">
                  <div className="flex items-center justify-between mb-2.5">
                    <button
                      onClick={() => setShowSources(!showSources)}
                      className="flex items-center space-x-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      <BookMarked className="w-3.5 h-3.5 text-blue-500" />
                      <span>Retrieved Sources ({message.sources!.length})</span>
                      <span className="text-[10px] text-slate-400">
                        {showSources ? '▼' : '▶'}
                      </span>
                    </button>
                    <span className="text-[10px] text-slate-400">
                      Grounded in IT Knowledge Base
                    </span>
                  </div>

                  {showSources && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-2">
                      {message.sources!.map((source, sIdx) => (
                        <SourceCard
                          key={sIdx}
                          source={source}
                          index={sIdx}
                          onOpenDocument={onOpenDocument}
                        />
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Footer Meta & Copy */}
              <div className="mt-3.5 pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-100 dark:border-slate-800/80">
                <div className="flex items-center space-x-3">
                  {message.processing_time_ms && (
                    <span className="flex items-center space-x-1 text-slate-500 dark:text-slate-400">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>{message.processing_time_ms} ms</span>
                    </span>
                  )}
                  <span>{message.timestamp}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={handleCopy}
                    className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors flex items-center space-x-1"
                    title="Copy Answer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                    <span className="text-[10px]">{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};
