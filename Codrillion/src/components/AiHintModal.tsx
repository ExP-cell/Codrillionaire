import React from 'react';
import { Sparkles, X, Bot } from 'lucide-react';

interface AiHintModalProps {
  isOpen: boolean;
  hint: string;
  isLoading: boolean;
  isAiGenerated: boolean;
  onClose: () => void;
}

export const AiHintModal: React.FC<AiHintModalProps> = ({
  isOpen,
  hint,
  isLoading,
  isAiGenerated,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-lg bg-slate-900 border border-purple-500/50 rounded-2xl p-6 shadow-2xl shadow-purple-950/50 overflow-hidden">
        {/* Glow accent */}
        <div className="absolute -top-16 -right-16 w-32 h-32 bg-purple-500/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-purple-500/20 text-purple-400 border border-purple-500/30">
              <Bot className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-100 flex items-center gap-1.5">
                AI Host Lifeline
                <Sparkles className="w-4 h-4 text-purple-400" />
              </h3>
              <p className="text-xs text-purple-400 font-mono">
                {isAiGenerated ? 'Powered by Google Gemini' : 'Intelligent C Advisor'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-6">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-6 gap-3">
              <div className="w-8 h-8 border-3 border-purple-400 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-slate-400 font-mono animate-pulse">
                Consulting the AI knowledge base...
              </p>
            </div>
          ) : (
            <div className="bg-slate-950/70 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 leading-relaxed font-sans">
              <p className="text-purple-200">{hint}</p>
            </div>
          )}
        </div>

        <div className="flex justify-end pt-2">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs tracking-wide transition-all shadow-md active:scale-95"
          >
            Return to Question
          </button>
        </div>
      </div>
    </div>
  );
};
