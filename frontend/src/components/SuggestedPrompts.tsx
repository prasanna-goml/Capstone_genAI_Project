import React from 'react';
import { KeyRound, Wifi, Package, Laptop, GitBranch, Sparkles } from 'lucide-react';

interface SuggestedPromptsProps {
  onSelectPrompt: (prompt: string) => void;
  disabled?: boolean;
}

const SAMPLE_QUESTIONS = [
  {
    icon: KeyRound,
    category: 'VPN Access',
    question: 'How do I reset my VPN password?',
    color: 'from-blue-500 to-cyan-500',
    borderColor: 'hover:border-cyan-400'
  },
  {
    icon: Wifi,
    category: 'Network Troubles',
    question: 'What should I do if my laptop is not connecting to Wi-Fi?',
    color: 'from-indigo-500 to-blue-500',
    borderColor: 'hover:border-indigo-400'
  },
  {
    icon: Package,
    category: 'Software Request',
    question: 'What is the process for requesting software installation?',
    color: 'from-teal-500 to-emerald-500',
    borderColor: 'hover:border-emerald-400'
  },
  {
    icon: Laptop,
    category: 'Hardware Policy',
    question: 'How many days can I keep a company laptop?',
    color: 'from-sky-500 to-blue-600',
    borderColor: 'hover:border-blue-400'
  },
  {
    icon: GitBranch,
    category: 'Developer Setup',
    question: 'Show me the steps to configure Git.',
    color: 'from-violet-500 to-indigo-600',
    borderColor: 'hover:border-violet-400'
  }
];

export const SuggestedPrompts: React.FC<SuggestedPromptsProps> = ({ onSelectPrompt, disabled }) => {
  return (
    <div className="w-full space-y-3 my-4">
      <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
        <Sparkles className="w-3.5 h-3.5 text-blue-400" />
        <span>Suggested Helpdesk Questions</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
        {SAMPLE_QUESTIONS.map((item, index) => {
          const Icon = item.icon;
          return (
            <button
              key={index}
              onClick={() => onSelectPrompt(item.question)}
              disabled={disabled}
              className={`group text-left p-3 rounded-xl bg-white/70 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700/80 backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-blue-500/5 ${item.borderColor} ${
                disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
              }`}
            >
              <div className="flex items-center space-x-2 mb-1.5">
                <div className={`p-1.5 rounded-md bg-gradient-to-br ${item.color} text-white shadow-sm`}>
                  <Icon className="w-3.5 h-3.5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {item.category}
                </span>
              </div>
              <p className="text-xs font-medium text-slate-800 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                "{item.question}"
              </p>
            </button>
          );
        })}
      </div>
    </div>
  );
};
