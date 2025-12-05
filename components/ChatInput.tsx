import React, { useState, useRef, useImperativeHandle, forwardRef } from 'react';
import { Send, Loader2, Image as ImageIcon, X, Zap, Activity, Code2 } from 'lucide-react';
import { ChatMode } from '../types';

interface ChatInputProps {
  onSend: (text: string, images?: string[], mode?: ChatMode) => void;
  isLoading: boolean;
  mode: ChatMode;
  setMode: (mode: ChatMode) => void;
}

export interface ChatInputHandle {
  openFileDialog: () => void;
  focusInput: () => void;
}

export const ChatInput = forwardRef<ChatInputHandle, ChatInputProps>(({ onSend, isLoading, mode, setMode }, ref) => {
  const [input, setInput] = useState('');
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const [isShake, setIsShake] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(ref, () => ({
    openFileDialog: () => {
      fileInputRef.current?.click();
    },
    focusInput: () => {
      textareaRef.current?.focus();
    }
  }));

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if ((input.trim() || selectedImages.length > 0) && !isLoading) {
      onSend(input, selectedImages, mode);
      setInput('');
      setSelectedImages([]);
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    } else {
      setIsShake(true);
      setTimeout(() => setIsShake(false), 500);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    e.target.style.height = 'auto';
    e.target.style.height = `${Math.min(e.target.scrollHeight, 200)}px`;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setSelectedImages(prev => [...prev, reader.result as string]);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  const getPlaceholder = () => {
    switch (mode) {
      case 'correction': return "Cole o erro, código ou anexe um print...";
      case 'analysis': return "Cole o link do repositório ou arquitetura...";
      case 'snippet': return "Descreva a funcionalidade que você precisa...";
      default: return "Digite sua mensagem...";
    }
  };

  return (
    <div className="border-t border-white/5 bg-space-950/80 backdrop-blur-xl p-4 sticky bottom-0 z-20 w-full transition-all duration-500">
      <div className="max-w-5xl mx-auto flex flex-col gap-3">
        
        {/* Mode Selector */}
        <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide snap-x">
          <button 
            onClick={() => setMode('correction')}
            className={`snap-start flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-300 active:scale-95 ${
              mode === 'correction' 
                ? 'bg-engineer-600 text-white shadow-lg shadow-engineer-600/20' 
                : 'bg-space-900 border border-white/5 text-gray-400 hover:bg-space-800'
            }`}
          >
            <Zap size={14} className={mode === 'correction' ? 'text-white' : 'text-gray-500'} /> Correção
          </button>
          <button 
            onClick={() => setMode('analysis')}
            className={`snap-start flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-300 active:scale-95 ${
              mode === 'analysis' 
                ? 'bg-insight-600 text-white shadow-lg shadow-insight-600/20' 
                : 'bg-space-900 border border-white/5 text-gray-400 hover:bg-space-800'
            }`}
          >
            <Activity size={14} className={mode === 'analysis' ? 'text-white' : 'text-gray-500'} /> Análise
          </button>
          <button 
            onClick={() => setMode('snippet')}
            className={`snap-start flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold transition-all duration-300 active:scale-95 ${
              mode === 'snippet' 
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' 
                : 'bg-space-900 border border-white/5 text-gray-400 hover:bg-space-800'
            }`}
          >
            <Code2 size={14} className={mode === 'snippet' ? 'text-white' : 'text-gray-500'} /> Snippet
          </button>
        </div>

        {/* Image Preview */}
        {selectedImages.length > 0 && (
          <div className="flex gap-3 overflow-x-auto py-2 animate-fade-in">
            {selectedImages.map((img, idx) => (
              <div key={idx} className="relative group flex-shrink-0">
                <img src={img} alt="Upload preview" className="h-20 w-20 object-cover rounded-xl border border-white/10 shadow-lg" />
                <button 
                  onClick={() => removeImage(idx)}
                  className="absolute -top-2 -right-2 bg-space-800 border border-white/10 text-white rounded-full p-1 shadow-lg hover:bg-red-500 hover:border-red-500 transition-colors"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input Form */}
        <form onSubmit={handleSubmit} className={`relative flex items-end gap-2 bg-space-900/50 border border-white/10 rounded-2xl p-1.5 focus-within:bg-space-900 transition-all shadow-xl duration-300 ${
          mode === 'analysis' ? 'focus-within:border-insight-600/50' : 
          mode === 'snippet' ? 'focus-within:border-emerald-600/50' : 
          'focus-within:border-engineer-600/50'
        }`}>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className={`p-3 text-gray-400 rounded-xl transition-colors active:scale-90 duration-200 ${
               mode === 'correction' ? 'hover:text-engineer-500 hover:bg-engineer-500/10' : 'hover:bg-space-800'
            }`}
            disabled={isLoading}
            title="Anexar imagem"
          >
            <ImageIcon className="w-5 h-5" />
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            className="hidden" 
            accept="image/*" 
            onChange={handleFileSelect} 
          />
          
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder={getPlaceholder()}
            className="w-full bg-transparent text-gray-200 placeholder-gray-500 text-[15px] resize-none focus:outline-none max-h-[200px] py-3.5 px-1 overflow-y-auto font-sans leading-relaxed"
            rows={1}
            disabled={isLoading}
          />
          
          <button
            type="submit"
            disabled={(!input.trim() && selectedImages.length === 0) || isLoading}
            className={`p-3 rounded-xl flex items-center justify-center transition-all duration-300 ${
              (!input.trim() && selectedImages.length === 0) || isLoading
                ? 'bg-space-800 text-gray-600 cursor-not-allowed'
                : mode === 'analysis' 
                  ? 'bg-insight-600 text-white hover:bg-insight-500 shadow-lg shadow-insight-600/20 active:scale-95'
                  : mode === 'snippet'
                    ? 'bg-emerald-600 text-white hover:bg-emerald-500 shadow-lg shadow-emerald-600/20 active:scale-95'
                    : 'bg-engineer-600 text-white hover:bg-engineer-500 shadow-lg shadow-engineer-600/20 active:scale-95'
            } ${isShake ? 'animate-shake' : ''}`}
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </button>
        </form>
      </div>
    </div>
  );
});

ChatInput.displayName = 'ChatInput';
