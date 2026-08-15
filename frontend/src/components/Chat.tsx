import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Trash2, 
  Sparkles, 
  Loader2, 
  ShieldAlert, 
  Cpu,
  Database
} from 'lucide-react';
import { MessageType } from '../types';
import { Message } from './Message';
import { SuggestedPrompts } from './SuggestedPrompts';

interface ChatProps {
  messages: MessageType[];
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
  loading: boolean;
  onOpenDocument: (docName: string) => void;
  error: string | null;
}

export const Chat: React.FC<ChatProps> = ({
  messages,
  onSendMessage,
  onClearChat,
  loading,
  onOpenDocument,
  error
}) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || loading) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleSelectSuggested = (prompt: string) => {
    onSendMessage(prompt);
  };

  return (
    <div className="flex-1 flex flex-col h-[calc(100vh-4rem)] max-w-5xl w-full mx-auto p-3 sm:p-6 overflow-hidden">
      
      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto pr-1 sm:pr-2 space-y-4">
        
        {/* Welcome State when no messages */}
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center min-h-[70vh] text-center max-w-2xl mx-auto px-4 py-8 animate-in fade-in zoom-in-95 duration-300">
            
            {/* Ambient Hero Icon */}
            <div className="relative mb-5">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-tr from-blue-600 via-indigo-600 to-cyan-400 flex items-center justify-center text-white shadow-2xl shadow-blue-500/40 animate-float">
                <Sparkles className="w-8 h-8 sm:w-10 sm:h-10" />
              </div>
              <div className="absolute -inset-2 rounded-3xl bg-blue-500/20 blur-xl -z-10 animate-pulse"></div>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Enterprise IT Helpdesk Assistant
            </h2>
            
            <p className="mt-2 text-xs sm:text-sm text-slate-300 max-w-lg leading-relaxed">
              Ask any question regarding VPN setup, Wi-Fi connectivity, hardware policies, software requests, or developer configurations. Answers are strictly grounded from official corporate documentation.
            </p>

            {/* Architecture Highlights */}
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-[11px] text-slate-400">
              <span className="px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700/80 flex items-center space-x-1">
                <Database className="w-3 h-3 text-cyan-400" />
                <span>Qdrant Local Vector DB</span>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700/80 flex items-center space-x-1">
                <Cpu className="w-3 h-3 text-indigo-400" />
                <span>Groq Tool Calling</span>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-slate-800/80 border border-slate-700/80 flex items-center space-x-1">
                <ShieldAlert className="w-3 h-3 text-emerald-400" />
                <span>Zero Hallucination Guard</span>
              </span>
            </div>

            {/* Suggested Question Chips */}
            <div className="w-full mt-6">
              <SuggestedPrompts
                onSelectPrompt={handleSelectSuggested}
                disabled={loading}
              />
            </div>

          </div>
        )}

        {/* Message Feed */}
        {messages.map((msg) => (
          <Message
            key={msg.id}
            message={msg}
            onOpenDocument={onOpenDocument}
          />
        ))}

        {/* Loading Indicator */}
        {loading && (
          <div className="flex items-start space-x-3 py-3 animate-in fade-in duration-200">
            <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 shrink-0">
              <Loader2 className="w-4 h-4 animate-spin" />
            </div>
            <div className="rounded-2xl rounded-tl-sm glass-panel dark:glass-panel-dark px-5 py-4 shadow-lg border border-slate-700/80">
              <div className="flex items-center space-x-2 text-xs text-blue-400 font-medium">
                <Sparkles className="w-3.5 h-3.5 animate-pulse text-cyan-400" />
                <span>Searching knowledge base & reasoning with Groq LLM...</span>
              </div>
              <div className="mt-2 flex space-x-1.5">
                <div className="w-2 h-2 rounded-full bg-blue-400 animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}

        {/* Error Banner */}
        {error && (
          <div className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-800 text-rose-300 text-xs flex items-center space-x-2">
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Bar */}
      <div className="mt-3 pt-3 border-t border-slate-800/80">
        
        {/* Top input bar buttons (Clear chat, Suggestions) */}
        {messages.length > 0 && (
          <div className="flex items-center justify-between mb-2 text-xs">
            <button
              onClick={onClearChat}
              className="text-slate-400 hover:text-slate-200 flex items-center space-x-1 transition-colors px-2 py-0.5 rounded hover:bg-slate-800"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear conversation</span>
            </button>
            <span className="text-[11px] text-slate-500">
              Press <kbd className="px-1 py-0.5 bg-slate-800 rounded border border-slate-700 text-slate-300">Enter ↵</kbd> to send
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="relative flex items-center">
          <textarea
            ref={textareaRef}
            rows={1}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask an IT question (e.g., 'How do I reset my VPN password?')..."
            disabled={loading}
            className="w-full resize-none py-3.5 pl-4 pr-24 rounded-2xl bg-slate-900/90 border border-slate-700/80 text-white placeholder-slate-400 text-sm focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 shadow-xl backdrop-blur-xl transition-all"
          />

          <div className="absolute right-2.5 flex items-center space-x-1">
            <button
              type="submit"
              disabled={!inputText.trim() || loading}
              className={`p-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/25 transition-all ${
                !inputText.trim() || loading
                  ? 'opacity-40 cursor-not-allowed'
                  : 'hover:opacity-95 hover:scale-105 active:scale-95'
              }`}
              title="Send Message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>

    </div>
  );
};
