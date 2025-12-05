import React, { useMemo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ChatMessage, AnalysisMetrics } from '../types';
import { User, Bot, AlertTriangle } from 'lucide-react';
import { AnalysisDashboard } from './AnalysisDashboard';

interface ChatBubbleProps {
  message: ChatMessage;
  isStreaming?: boolean;
}

export const ChatBubble: React.FC<ChatBubbleProps> = ({ message, isStreaming }) => {
  const isUser = message.role === 'user';
  const isError = message.isError;

  const { displayText, dashboardData } = useMemo(() => {
    if (isUser) return { displayText: message.text, dashboardData: null };
    const jsonBlockRegex = /```json\s*(\{[\s\S]*?\})\s*```$/;
    const match = message.text.match(jsonBlockRegex);
    if (match) {
      try {
        const jsonStr = match[1];
        const data = JSON.parse(jsonStr) as AnalysisMetrics;
        const cleanText = message.text.replace(jsonBlockRegex, '').trim();
        return { displayText: cleanText, dashboardData: data };
      } catch (e) {
        return { displayText: message.text, dashboardData: null };
      }
    }
    return { displayText: message.text, dashboardData: null };
  }, [message.text, isUser]);

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} animate-fade-in group`}>
      <div className={`flex max-w-[95%] md:max-w-[85%] gap-4 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-9 h-9 rounded-xl flex items-center justify-center mt-1 shadow-lg border border-white/5 transition-transform hover:scale-105 ${
          isUser ? 'bg-engineer-600' : isError ? 'bg-red-500' : 'bg-space-800'
        }`}>
          {isUser ? <User size={18} className="text-white" /> : isError ? <AlertTriangle size={18} className="text-white" /> : <Bot size={18} className="text-engineer-500" />}
        </div>

        {/* Message Container */}
        <div className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} w-full min-w-0`}>
          
          {/* User Images */}
          {isUser && message.images && message.images.length > 0 && (
            <div className="flex gap-2 mb-3 flex-wrap justify-end">
              {message.images.map((img, idx) => (
                <img 
                  key={idx} 
                  src={img} 
                  alt="User attachment" 
                  className="h-40 rounded-2xl border border-white/10 shadow-xl object-cover hover:scale-105 transition-transform duration-300"
                />
              ))}
            </div>
          )}

          <div className={`px-6 py-5 rounded-3xl shadow-xl text-[15px] leading-7 w-full overflow-hidden transition-all duration-300 ${
            isUser 
              ? 'bg-engineer-600 text-white rounded-tr-sm shadow-engineer-600/10' 
              : isError
                ? 'bg-red-900/30 border border-red-500/30 text-red-200 rounded-tl-sm'
                : 'bg-space-900 border border-space-800 text-gray-200 rounded-tl-sm shadow-space-900/50'
          }`}>
            
            {/* Markdown Content */}
            <div className={`prose prose-invert max-w-none 
              prose-p:my-3 prose-p:leading-7 prose-p:text-gray-200
              prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-white prose-headings:mb-3 prose-headings:mt-6
              prose-pre:bg-space-950 prose-pre:border prose-pre:border-white/10 prose-pre:rounded-2xl prose-pre:shadow-2xl prose-pre:my-6
              prose-code:text-engineer-300 prose-code:bg-engineer-900/30 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-md prose-code:font-mono prose-code:text-[13px] prose-code:before:content-none prose-code:after:content-none
              prose-a:text-engineer-400 prose-a:no-underline prose-a:border-b prose-a:border-engineer-500/30 hover:prose-a:border-engineer-400 hover:prose-a:text-engineer-300 prose-a:transition-colors
              prose-strong:text-white prose-strong:font-bold
              prose-ul:my-4 prose-li:my-1
              break-words ${isStreaming ? 'animate-pulse-subtle' : ''}`}>
              
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                components={{
                  code({node, className, children, ...props}) {
                    const match = /language-(\w+)/.exec(className || '')
                    const isInline = !match && !String(children).includes('\n');
                    
                    if (isInline) {
                      return <code className={className} {...props}>{children}</code>;
                    }

                    return (
                      <div className="relative group/code my-6 rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-space-950">
                        <div className="flex items-center justify-between px-4 py-2.5 bg-space-900/50 border-b border-white/5 backdrop-blur-sm">
                          <div className="flex gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500/20 border border-red-500/50"></div>
                            <div className="w-3 h-3 rounded-full bg-yellow-500/20 border border-yellow-500/50"></div>
                            <div className="w-3 h-3 rounded-full bg-emerald-500/20 border border-emerald-500/50"></div>
                          </div>
                          <span className="text-[10px] text-gray-500 font-mono uppercase tracking-widest font-bold">
                            {match ? match[1] : 'CODE'}
                          </span>
                        </div>
                        <div className="overflow-x-auto scrollbar-hide">
                          <code className={`${className} block p-5 text-[13px] font-mono leading-relaxed text-gray-300`} {...props}>
                            {children}
                          </code>
                        </div>
                      </div>
                    );
                  }
                }}
              >
                {displayText}
              </ReactMarkdown>
            </div>

            {/* Dashboard Rendering */}
            {dashboardData && <AnalysisDashboard data={dashboardData} />}

          </div>
          
          <span className="text-[10px] text-gray-600 mt-2 px-1 font-mono uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • Gemini 2.5 Flash
          </span>
        </div>
      </div>
    </div>
  );
};