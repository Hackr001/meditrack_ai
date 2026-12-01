'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Bot,
  Send,
  Trash2,
  User,
  Sparkles,
  ShieldCheck,
  Loader2,
  MessageSquare,
  RefreshCw,
  Key,
} from 'lucide-react';
import Link from 'next/link';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

function formatMessageContent(content: string): React.ReactNode {
  const lines = content.split('\n');
  return lines.map((line, lineIdx) => {
    // Parse bold (**text**)
    const parts = line.split(/\*\*(.*?)\*\*/g);
    const formatted = parts.map((part, i) =>
      i % 2 === 1 ? <strong key={i} className="font-bold text-navy-900">{part}</strong> : part
    );

    if (line.startsWith('• ') || line.startsWith('- ')) {
      return (
        <li key={lineIdx} className="ml-3 list-disc text-navy-700">
          {formatted}
        </li>
      );
    }
    if (line.startsWith('# ')) {
      return <h4 key={lineIdx} className="font-bold text-navy-900 mt-1 text-sm">{line.slice(2)}</h4>;
    }
    if (line.trim() === '') {
      return <br key={lineIdx} />;
    }
    return <p key={lineIdx} className="leading-relaxed">{formatted}</p>;
  });
}

export default function ChatbotPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingHistory, setFetchingHistory] = useState(true);
  const [hasGeminiKey, setHasGeminiKey] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadHistory = async () => {
    try {
      const [chatRes, userRes] = await Promise.all([
        fetch('/api/chat'),
        fetch('/api/auth/me'),
      ]);

      if (chatRes.ok) {
        const data = await chatRes.json();
        setMessages(data.messages || []);
      }
      if (userRes.ok) {
        const data = await userRes.json();
        setHasGeminiKey(!!data.user?.hasGeminiKey);
      }
    } catch (err) {
      console.error('Error loading chat history:', err);
    } finally {
      setFetchingHistory(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const handleSend = async () => {
    const message = inputValue.trim();
    if (!message || loading) return;

    setInputValue('');

    // Optimistic UI: add user message immediately
    const tempUserMsg: ChatMessage = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: message,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Chat failed');

      // Replace temp user message with actual + add assistant
      setMessages(prev => {
        const withoutTemp = prev.filter(m => m.id !== tempUserMsg.id);
        return [...withoutTemp, data.userMessage, data.assistantMessage];
      });
    } catch (err: any) {
      console.error('Chat error:', err);
      const errMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please try again in a moment. If the issue persists, verify your Gemini API key in Profile → Settings.",
        timestamp: new Date().toISOString(),
      };
      setMessages(prev => {
        const withoutTemp = prev.filter(m => m.id !== tempUserMsg.id);
        return [...withoutTemp, errMsg];
      });
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleClearHistory = async () => {
    if (!confirm('Clear all chat history? This cannot be undone.')) return;
    try {
      await fetch('/api/chat', { method: 'DELETE' });
      setMessages([]);
    } catch (err) {
      console.error('Error clearing history:', err);
    }
  };

  const QUICK_PROMPTS = [
    'What medicines are running low?',
    'Tell me about Metformin side effects',
    'What is my reminder schedule today?',
    'How do I scan a prescription?',
    'Which medicines expire soon?',
    'How do I install MediTrack on my phone?',
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)] animate-in fade-in duration-300">
      {/* Chat Header */}
      <div className="bg-white rounded-t-2xl border border-slate-200/80 border-b-0 p-4 sm:p-5 shadow-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-brand-500 flex items-center justify-center text-white shadow-sm">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-navy-900 flex items-center gap-2">
                MediTrack AI Assistant
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  Online
                </span>
              </h2>
              <p className="text-xs text-navy-500">
                {hasGeminiKey
                  ? 'Powered by Gemini 3.8 Flash · Personalized to your inventory'
                  : 'Using intelligent clinical fallback · Add Gemini API key in Settings for full AI'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!hasGeminiKey && (
              <Link
                href="/profile"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100 text-xs font-semibold transition-colors"
              >
                <Key className="w-3.5 h-3.5" />
                <span>Add Gemini Key</span>
              </Link>
            )}
            <button
              onClick={handleClearHistory}
              className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
              title="Clear chat history"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 bg-slate-50 overflow-y-auto px-4 sm:px-5 py-4 border-x border-slate-200/80 space-y-4">
        {fetchingHistory ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-5 h-5 text-brand-600 animate-spin" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <MessageSquare className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-navy-800">Start a conversation</h3>
              <p className="text-xs text-navy-500 mt-1 max-w-xs mx-auto">
                Ask about your medicines, inventory, side effects, or how to use MediTrack AI features.
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                msg.role === 'user'
                  ? 'bg-navy-800 text-white'
                  : 'bg-gradient-to-tr from-emerald-600 to-brand-500 text-white'
              }`}>
                {msg.role === 'user' ? (
                  <User className="w-4 h-4" />
                ) : (
                  <Bot className="w-4 h-4" />
                )}
              </div>

              {/* Bubble */}
              <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-xs leading-relaxed shadow-sm ${
                msg.role === 'user'
                  ? 'bg-navy-900 text-white rounded-tr-sm'
                  : 'bg-white border border-slate-200/80 text-navy-800 rounded-tl-sm'
              }`}>
                <div className="space-y-1">
                  {msg.role === 'assistant'
                    ? formatMessageContent(msg.content)
                    : msg.content}
                </div>
                <p className={`text-[10px] mt-1.5 ${msg.role === 'user' ? 'text-slate-400' : 'text-navy-400'}`}>
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
          ))
        )}

        {/* Loading indicator */}
        {loading && (
          <div className="flex gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-600 to-brand-500 text-white flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-slate-200/80 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
              <div className="flex items-center gap-1.5">
                <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompt Pills */}
      {messages.length < 3 && (
        <div className="bg-slate-50 border-x border-slate-200/80 px-4 py-2 flex gap-2 overflow-x-auto scrollbar-hide">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              onClick={() => { setInputValue(prompt); inputRef.current?.focus(); }}
              className="shrink-0 text-[11px] font-medium bg-white border border-slate-200 hover:border-brand-300 hover:bg-brand-50 text-navy-700 px-3 py-1.5 rounded-full transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Input Bar */}
      <div className="bg-white rounded-b-2xl border border-slate-200/80 border-t-0 p-3 sm:p-4">
        {/* Medical Safety Disclaimer */}
        <div className="flex items-center gap-1.5 text-[10px] text-navy-400 mb-2.5">
          <ShieldCheck className="w-3 h-3 text-brand-500 shrink-0" />
          <span>MediTrack AI provides medication information only. It does not diagnose conditions or replace licensed medical advice. Always consult your physician.</span>
        </div>

        <div className="flex items-center gap-2.5">
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={e => setInputValue(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
            placeholder="Ask about medicines, side effects, low stock, reminders, app usage..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 bg-slate-50"
            disabled={loading}
          />
          <button
            onClick={handleSend}
            disabled={!inputValue.trim() || loading}
            className="w-10 h-10 rounded-xl bg-brand-600 hover:bg-brand-700 disabled:opacity-40 text-white flex items-center justify-center transition-colors shadow-sm"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
