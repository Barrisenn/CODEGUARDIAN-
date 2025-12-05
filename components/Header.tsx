import React from 'react';
import { Shield, Trash2 } from 'lucide-react';

interface HeaderProps {
  onClear: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onClear }) => {
  return (
    <header className="bg-space-950/80 backdrop-blur-xl border-b border-white/5 sticky top-0 z-30 w-full transition-all duration-300">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3.5 group cursor-default">
          <div className="relative">
            <div className="absolute inset-0 bg-engineer-600 blur-lg opacity-20 group-hover:opacity-40 transition-opacity duration-500 rounded-full"></div>
            <div className="bg-space-900 p-2 rounded-xl border border-white/10 relative z-10 group-hover:border-engineer-600/30 transition-colors">
              <Shield className="w-5 h-5 text-engineer-600" />
            </div>
          </div>
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight flex items-center gap-2 font-display">
              CodeGuardian<span className="text-engineer-600">+</span>
            </h1>
            <p className="text-[11px] text-gray-400 font-medium tracking-wide">Engenheiro Sênior Virtual</p>
          </div>
        </div>
        
        <button 
          onClick={onClear}
          className="p-2.5 text-gray-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-200 flex items-center gap-2 text-xs font-semibold active:scale-95"
          title="Reiniciar sessão"
        >
          <Trash2 size={16} />
          <span className="hidden sm:inline">Limpar</span>
        </button>
      </div>
    </header>
  );
};