import React, { useState, useRef, useEffect } from 'react';
import { streamGeminiResponse } from './services/geminiService';
import { ChatMessage, LoadingState, ChatMode } from './types';
import { Header } from './components/Header';
import { ChatBubble } from './components/ChatBubble';
import { ChatInput, ChatInputHandle } from './components/ChatInput';
import { ShieldCheck, Terminal, BookOpen, WifiOff } from 'lucide-react';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: "Fala, dev! **CodeGuardian+** na escuta. \n\nSelecione uma das opções abaixo para começar:",
      timestamp: Date.now()
    }
  ]);
  const [loadingState, setLoadingState] = useState<LoadingState>('idle');
  const [currentStreamText, setCurrentStreamText] = useState<string>('');
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [mode, setMode] = useState<ChatMode>('correction');
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<ChatInputHandle>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, currentStreamText, loadingState]);

  // Offline detection
  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const handleSendMessage = async (text: string, images?: string[], sentMode: ChatMode = 'correction') => {
    if ((!text.trim() && (!images || images.length === 0)) || isOffline) return;

    const newUserMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: text,
      images: images,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, newUserMessage]);
    setLoadingState('loading');
    setCurrentStreamText('');

    try {
      const apiHistory = [...messages, newUserMessage];
      let accumulatedText = '';
      
      await streamGeminiResponse(
        apiHistory,
        sentMode,
        (chunkText) => {
          accumulatedText += chunkText;
          setCurrentStreamText(accumulatedText);
          setLoadingState('streaming');
        }
      );

      const newModelMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: accumulatedText,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, newModelMessage]);
      setCurrentStreamText('');
      setLoadingState('idle');

    } catch (error) {
      console.error("Erro no chat:", error);
      const errorMessage: ChatMessage = {
        id: (Date.now() + 2).toString(),
        role: 'model',
        text: "Opa, deu um *deadlock* aqui na minha conexão. Tenta mandar de novo? Às vezes a API dá uma engasgada tipo trânsito na Marginal.",
        timestamp: Date.now(),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
      setLoadingState('idle');
    }
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: Date.now().toString(),
        role: 'model',
        text: "Tudo limpo! Vamos começar do zero, tipo um `git reset --hard`. Selecione o modo e manda a braba.",
        timestamp: Date.now()
      }
    ]);
    setMode('correction');
  };

  const handleFeatureClick = (targetMode: ChatMode, autoUpload: boolean = false) => {
    setMode(targetMode);
    if (autoUpload) {
      // Small timeout to allow state propagation and UI feedback
      setTimeout(() => chatInputRef.current?.openFileDialog(), 100);
    } else {
      chatInputRef.current?.focusInput();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-space-950 text-gray-200 font-sans selection:bg-engineer-600/30 overflow-hidden">
      <Header onClear={handleClearChat} />

      {isOffline && (
        <div className="bg-red-500/10 border-b border-red-500/20 px-4 py-2 text-center text-xs font-bold text-red-400 flex items-center justify-center gap-2 backdrop-blur-md">
          <WifiOff size={14} /> MODO OFFLINE: Verifique sua conexão.
        </div>
      )}

      <main className="flex-1 overflow-y-auto w-full max-w-5xl mx-auto p-4 space-y-8 scroll-smooth md:px-8">
        {/* Empty State / Feature Showcase */}
        {messages.length === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 opacity-90 animate-fade-in-up mt-8">
             <button 
                onClick={() => handleFeatureClick('correction', true)}
                className="group bg-space-900/50 border border-space-800 p-6 rounded-2xl flex flex-col items-center text-center hover:border-engineer-600/50 hover:bg-space-900/80 transition-all duration-300 shadow-lg hover:shadow-engineer-600/10 active:scale-95"
             >
                <div className="p-3 bg-emerald-500/10 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300 border border-emerald-500/20">
                  <ShieldCheck className="w-8 h-8 text-emerald-400" />
                </div>
                <h3 className="font-semibold text-white mb-2">Análise Visual</h3>
                <p className="text-sm text-gray-400 leading-relaxed">Clique para enviar print de erro ou diagrama para análise instantânea.</p>
             </button>
             
             <button 
                onClick={() => handleFeatureClick('analysis')}
                className="group bg-space-900/50 border border-space-800 p-6 rounded-2xl flex flex-col items-center text-center hover:border-insight-600/50 hover:bg-space-900/80 transition-all duration-300 shadow-lg hover:shadow-insight-600/10 active:scale-95"
             >
                <div className="p-3 bg-purple-500/10 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300 border border-purple-500/20">
                  <Terminal className="w-8 h-8 text-purple-400" />
                </div>
                <h3 className="font-semibold text-white mb-2">Deep Analysis</h3>
                <p className="text-sm text-gray-400 leading-relaxed">Gere relatórios de Tech Debt, mapas de arquitetura e mitigação de riscos.</p>
             </button>
             
             <button 
                onClick={() => handleFeatureClick('snippet')}
                className="group bg-space-900/50 border border-space-800 p-6 rounded-2xl flex flex-col items-center text-center hover:border-engineer-600/50 hover:bg-space-900/80 transition-all duration-300 shadow-lg hover:shadow-engineer-600/10 active:scale-95"
             >
                <div className="p-3 bg-blue-500/10 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300 border border-blue-500/20">
                  <BookOpen className="w-8 h-8 text-engineer-400" />
                </div>
                <h3 className="font-semibold text-white mb-2">Smart Snippet</h3>
                <p className="text-sm text-gray-400 leading-relaxed">Autocompletar inteligente com contexto e boas práticas de Clean Code.</p>
             </button>
          </div>
        )}

        {/* Chat History */}
        {messages.map((msg) => (
          <ChatBubble key={msg.id} message={msg} />
        ))}

        {/* Streaming Message */}
        {loadingState === 'streaming' && currentStreamText && (
          <ChatBubble 
            message={{
              id: 'streaming-temp',
              role: 'model',
              text: currentStreamText,
              timestamp: Date.now()
            }} 
            isStreaming 
          />
        )}

        {/* Loading Indicator */}
        {loadingState === 'loading' && (
          <div className="flex items-center space-x-2 text-gray-500 text-sm ml-4 animate-pulse">
             <div className="w-1.5 h-1.5 bg-engineer-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
             <div className="w-1.5 h-1.5 bg-engineer-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
             <div className="w-1.5 h-1.5 bg-engineer-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
             <span className="font-mono text-[10px] tracking-widest uppercase text-engineer-600/80">Processando...</span>
          </div>
        )}
        
        <div ref={messagesEndRef} className="h-4" />
      </main>

      <ChatInput 
        ref={chatInputRef}
        onSend={handleSendMessage} 
        isLoading={loadingState !== 'idle'} 
        mode={mode}
        setMode={setMode}
      />
    </div>
  );
};

export default App;