
import React, { useEffect, useRef } from 'react';
import { I18N, ICONS } from '../constants';

interface ScanningModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStop: () => void;
  isCompleted: boolean;
  logs: string[];
  language: 'es' | 'en';
}

const ScanningModal: React.FC<ScanningModalProps> = ({
  isOpen,
  onClose,
  onStop,
  isCompleted,
  logs,
  language
}) => {
  const t = I18N[language];
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-[#111621] border border-slate-800 w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col overflow-hidden relative border-t-blue-500/50">

        {/* Animated Background Element */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent animate-pulse" />

        <div className="p-8 pb-4">
          <div className="flex items-center space-x-4 mb-6">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-lg ${isCompleted ? 'bg-emerald-500 shadow-emerald-900/20' : 'bg-blue-600 shadow-blue-900/20 animate-pulse'}`}>
              {isCompleted ? <span className="text-xl">✓</span> : ICONS.SearchCode}
            </div>
            <div>
              <h3 className="text-2xl font-black text-white">{isCompleted ? t.found : t.scanning}</h3>
              <p className="text-slate-500 text-sm font-medium">{isCompleted ? t.scanFinished : t.scanAnalyzing}</p>
            </div>
          </div>

          <div className="relative h-64 bg-[#0b0e14] border border-slate-800 rounded-2xl p-4 font-mono text-xs overflow-hidden">
            <div ref={scrollRef} className="h-full overflow-y-auto space-y-2 pr-2 custom-scrollbar">
              {logs.map((log, i) => (
                <div key={i} className="flex space-x-3 items-start animate-in slide-in-from-left-2 duration-300">
                  <span className="text-blue-500/50 shrink-0">[{new Date().toLocaleTimeString()}]</span>
                  <span className={`${log.startsWith('FOUND:') ? 'text-emerald-400 font-bold' : 'text-slate-400'}`}>
                    {log}
                  </span>
                </div>
              ))}
              {!isCompleted && (
                <div className="flex space-x-2 items-center text-blue-400 animate-pulse mt-2">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                  <span>{t.searchingIn}...</span>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="p-8 pt-4 flex justify-end">
          <button
            onClick={isCompleted ? onClose : onStop}
            className={`px-8 py-3 rounded-xl text-sm font-bold shadow-lg transition-all flex items-center space-x-2 active:scale-95 ${isCompleted
                ? 'bg-slate-800 hover:bg-slate-700 text-white'
                : 'bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20'
              }`}
          >
            {!isCompleted && ICONS.Square}
            <span>{isCompleted ? t.close : t.stop}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ScanningModal;
