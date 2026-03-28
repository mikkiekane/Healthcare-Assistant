/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Plus, 
  MessageSquare, 
  History, 
  HeartPulse, 
  Search, 
  MapPin, 
  AlertCircle,
  Menu,
  X,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import { cn } from './lib/utils';
import { chatService } from './services/chatService';

interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

interface ChatHistory {
  id: string;
  title: string;
  lastMessage: string;
  date: Date;
}

const QUICK_ACTIONS = [
  { id: 'centers', label: 'Find Health Centers', icon: MapPin, prompt: 'Where are the nearest health centers in Cagayan de Oro?' },
  { id: 'report', label: 'Report Health Issue', icon: AlertCircle, prompt: 'How can I report a public health concern in CDO?' },
  { id: 'services', label: 'Check Services', icon: Search, prompt: 'What health services are available at JR Borja General Hospital?' },
  { id: 'sdg3', label: 'SDG 3 Goals', icon: HeartPulse, prompt: 'Tell me more about SDG 3 and how it applies to CDO.' },
];

export default function App() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [history, setHistory] = useState<ChatHistory[]>([
    { id: '1', title: 'Vaccination Centers', lastMessage: 'Where can I get...', date: new Date() },
    { id: '2', title: 'SDG 3 Overview', lastMessage: 'The goals for CDO...', date: new Date(Date.now() - 86400000) },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: text,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const chatHistory = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.content }]
      }));

      const response = await chatService.sendMessage(text, chatHistory);
      
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: response || 'I apologize, but I encountered an error processing your request.',
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, aiMessage]);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  const startNewChat = () => {
    if (messages.length > 0) {
      const newHistoryItem: ChatHistory = {
        id: Date.now().toString(),
        title: messages[0].content.slice(0, 30) + '...',
        lastMessage: messages[messages.length - 1].content.slice(0, 50),
        date: new Date(),
      };
      setHistory(prev => [newHistoryItem, ...prev]);
    }
    setMessages([]);
  };

  return (
    <div className="flex h-screen bg-background text-text-primary overflow-hidden font-sans bg-healthcare">
      {/* Sidebar */}
      <AnimatePresence mode="wait">
        {isSidebarOpen && (
          <motion.aside
            initial={{ x: -300, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -300, opacity: 0 }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
            className="w-72 border-r border-border flex flex-col glass-panel z-20"
          >
            <div className="p-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
                  <HeartPulse className="w-5 h-5 text-background" />
                </div>
                <span className="font-semibold tracking-tight">ImpactCDO</span>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors"
              >
                <X className="w-4 h-4 text-text-secondary" />
              </button>
            </div>

            <button 
              onClick={startNewChat}
              className="mx-4 mb-6 flex items-center justify-center gap-2 p-3 border border-border rounded-xl hover:bg-white/5 transition-all group"
            >
              <Plus className="w-4 h-4 group-hover:text-accent transition-colors" />
              <span className="text-sm font-medium">New Session</span>
            </button>

            <div className="flex-1 overflow-y-auto px-4 space-y-1">
              <div className="text-[10px] uppercase tracking-widest text-text-secondary font-bold mb-4 px-2">History</div>
              {history.map((item) => (
                <button
                  key={item.id}
                  className="w-full text-left p-3 rounded-xl hover:bg-white/5 transition-all group flex items-start gap-3"
                >
                  <MessageSquare className="w-4 h-4 mt-1 text-text-secondary group-hover:text-accent" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium truncate">{item.title}</div>
                    <div className="text-xs text-text-secondary truncate">{item.lastMessage}</div>
                  </div>
                </button>
              ))}
            </div>

            <div className="p-6 border-t border-border">
              <div className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/5 cursor-pointer transition-all">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-blue-600" />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate">Citizen User</div>
                  <div className="text-[10px] text-accent uppercase tracking-tighter">SDG 3 Contributor</div>
                </div>
              </div>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="h-16 border-b border-border flex items-center justify-between px-6 glass-panel sticky top-0 z-10">
          <div className="flex items-center gap-4">
            {!isSidebarOpen && (
              <button 
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 hover:bg-white/5 rounded-lg transition-colors"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium text-text-secondary">ImpactCDO</span>
              <ChevronRight className="w-3 h-3 text-text-secondary" />
              <span className="text-sm font-medium">Health AI Assistant</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-1 bg-accent/10 border border-accent/20 rounded-full">
              <div className="w-1.5 h-1.5 bg-accent rounded-full animate-pulse" />
              <span className="text-[10px] font-bold text-accent uppercase tracking-widest">Live</span>
            </div>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="max-w-3xl mx-auto px-6 py-12 space-y-12">
            {messages.length === 0 ? (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center space-y-8 py-20"
              >
                <div className="inline-flex items-center justify-center w-20 h-20 bg-accent/5 rounded-3xl border border-accent/10 mb-4">
                  <HeartPulse className="w-10 h-10 text-accent" />
                </div>
                <div className="space-y-2">
                  <h1 className="text-4xl font-bold tracking-tight">How can I help you today?</h1>
                  <p className="text-text-secondary max-w-md mx-auto">
                    Your AI companion for health information and SDG 3 goals in Cagayan de Oro.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-xl mx-auto">
                  {QUICK_ACTIONS.map((action) => (
                    <button
                      key={action.id}
                      onClick={() => handleSend(action.prompt)}
                      className="flex items-center gap-3 p-4 bg-surface/30 border border-border rounded-2xl hover:border-accent/50 hover:bg-surface/50 transition-all text-left group"
                    >
                      <div className="p-2 bg-white/5 rounded-lg group-hover:text-accent transition-colors">
                        <action.icon className="w-4 h-4" />
                      </div>
                      <span className="text-sm font-medium">{action.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            ) : (
              <div className="space-y-8">
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={cn(
                      "flex gap-4",
                      message.role === 'user' ? "flex-row-reverse" : "flex-row"
                    )}
                  >
                    <div className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                      message.role === 'user' ? "bg-accent text-background" : "bg-white/5 text-accent"
                    )}>
                      {message.role === 'user' ? <Plus className="w-4 h-4" /> : <HeartPulse className="w-4 h-4" />}
                    </div>
                    <div className={cn(
                      "max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed",
                      message.role === 'user' 
                        ? "bg-accent/10 border border-accent/20" 
                        : "bg-surface border border-border"
                    )}>
                      <div className="prose prose-invert prose-sm max-w-none">
                        <ReactMarkdown>{message.content}</ReactMarkdown>
                      </div>
                    </div>
                  </motion.div>
                ))}
                {isLoading && (
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                      <HeartPulse className="w-4 h-4 text-accent animate-pulse" />
                    </div>
                    <div className="bg-surface border border-border p-4 rounded-2xl flex gap-1">
                      <div className="w-1.5 h-1.5 bg-accent/50 rounded-full animate-bounce [animation-delay:-0.3s]" />
                      <div className="w-1.5 h-1.5 bg-accent/50 rounded-full animate-bounce [animation-delay:-0.15s]" />
                      <div className="w-1.5 h-1.5 bg-accent/50 rounded-full animate-bounce" />
                    </div>
                  </div>
                )}
                <div ref={messagesEndRef} />
              </div>
            )}
          </div>
        </div>

        {/* Input Area */}
        <div className="p-6 bg-gradient-to-t from-background via-background to-transparent">
          <div className="max-w-3xl mx-auto relative">
            <div className="absolute -top-12 left-0 right-0 flex justify-center gap-2 pointer-events-none">
              {messages.length > 0 && QUICK_ACTIONS.slice(0, 3).map(action => (
                <button
                  key={action.id}
                  onClick={() => handleSend(action.prompt)}
                  className="pointer-events-auto px-3 py-1.5 bg-surface/80 backdrop-blur-sm border border-border rounded-full text-[10px] font-bold uppercase tracking-wider hover:border-accent transition-all"
                >
                  {action.label}
                </button>
              ))}
            </div>
            <div className="relative group">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Ask about health services in CDO..."
                className="w-full bg-surface border border-border rounded-2xl py-4 pl-6 pr-16 focus:outline-none focus:border-accent/50 focus:ring-1 focus:ring-accent/20 transition-all placeholder:text-text-secondary/50"
              />
              <button
                onClick={() => handleSend()}
                disabled={!input.trim() || isLoading}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-accent text-background rounded-xl hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100 transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 text-center">
              <p className="text-[10px] text-text-secondary uppercase tracking-[0.2em]">
                ImpactCDO Tech for the Goals • SDG 3: Good Health
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
