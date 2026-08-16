import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  Send, Sparkles, Terminal, Copy, Check, Play, Code2, ShieldCheck, Zap, FileCode, Paperclip, X, CornerDownLeft, RefreshCw, Cpu, Flame
} from 'lucide-react';
import { ChatMessage, UserProfile } from '../types';

interface ChatInterfaceProps {
  messages: ChatMessage[];
  onSendMessage: (prompt: string, codeContext?: string) => Promise<void>;
  loading: boolean;
  user: UserProfile | null;
  selectedEngine: string;
  onSelectEngine: (engine: string) => void;
  onSendCodeToSandbox?: (code: string, lang: string) => void;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({
  messages,
  onSendMessage,
  loading,
  user,
  selectedEngine,
  onSelectEngine,
  onSendCodeToSandbox,
}) => {
  const [input, setInput] = useState('');
  const [codeContext, setCodeContext] = useState('');
  const [showContextDrawer, setShowContextDrawer] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const promptToSend = input.trim();
    const contextToSend = codeContext.trim() || undefined;
    setInput('');
    setCodeContext('');
    setShowContextDrawer(false);
    await onSendMessage(promptToSend, contextToSend);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleCopyCode = (code: string, blockId: string) => {
    navigator.clipboard.writeText(code);
    setCopiedId(blockId);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const quickPrompts = [
    { label: '🚀 React 19 Component', prompt: 'Create a high-performance React 19 component with TypeScript, Tailwind CSS, and custom hooks.' },
    { label: '⚡ Python Async Fast API', prompt: 'Write an asynchronous Python FastAPI service with Pydantic schemas, rate limiting, and JWT authentication.' },
    { label: '🦀 Rust Concurrency', prompt: 'Implement a thread-safe worker pool in Rust using Tokio channels and Arc<Mutex<T>>.' },
    { label: '🍃 MongoDB Aggregation', prompt: 'Write an optimized MongoDB aggregation pipeline with faceted search, lookup, and projection for high volume data.' },
    { label: '🇱🇰 Coding Sinhala Guide', prompt: 'Mata Python & JavaScript basics Sinhala walin hodatama kiyala denna step by step code ekka.' },
  ];

  return (
    <div id="dnd-chat-interface" className="flex-1 flex flex-col h-full bg-zinc-950 overflow-hidden relative">
      {/* Engine Status Top Banner */}
      <div className="px-4 py-2 bg-zinc-900/40 border-b border-zinc-800/60 flex items-center justify-between text-xs text-zinc-400">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
          <span className="font-mono text-zinc-300 font-semibold">Active Engine:</span>
          <span className="text-red-400 font-mono">
            {selectedEngine === 'hashu-api' ? 'Hashu AI Custom Railway Proxy (Active)' : 'DND High-Performance Core Engine'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden sm:inline font-mono text-[11px] text-zinc-500">
            End-to-End Cryptographic Encryption Active
          </span>
          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-zinc-800 text-zinc-300 border border-zinc-700">
            {user?.tier === 'PRO' ? '★ UNLIMITED PRO' : 'FREE TIER (10 req/day)'}
          </span>
        </div>
      </div>

      {/* Messages List Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center max-w-xl mx-auto py-12">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-red-950 to-zinc-900 border border-red-800/80 flex items-center justify-center text-red-500 shadow-2xl mb-4">
              <Cpu className="w-8 h-8 animate-pulse" />
            </div>
            <h2 className="text-2xl font-black text-zinc-100 font-mono tracking-tight mb-2">
              DND X AI <span className="text-red-500">CODING INTELLIGENCE</span>
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed mb-6">
              Production-grade code generation, debugging, refactoring, and software architecture. Equipped with dual-engine intelligence and cryptographic telemetry.
            </p>

            {/* Quick Prompt Chips */}
            <div className="w-full space-y-2">
              <span className="text-xs uppercase tracking-wider text-zinc-500 font-mono font-semibold">
                Quick Ignition Commands
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left">
                {quickPrompts.map((qp, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setInput(qp.prompt);
                      textareaRef.current?.focus();
                    }}
                    className="p-3 rounded-xl bg-zinc-900/80 hover:bg-zinc-800/80 border border-zinc-800 hover:border-red-900/60 text-xs text-zinc-300 hover:text-white transition group flex flex-col justify-between"
                  >
                    <span className="font-semibold text-zinc-100 group-hover:text-red-400 transition mb-1">
                      {qp.label}
                    </span>
                    <span className="text-[11px] text-zinc-500 line-clamp-1">{qp.prompt}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          messages.map((msg, index) => {
            const isAssistant = msg.role === 'assistant';
            return (
              <div
                key={msg.id || index}
                className={`flex gap-3 sm:gap-4 ${isAssistant ? 'justify-start' : 'justify-end'}`}
              >
                {isAssistant && (
                  <div className="w-8 h-8 rounded-xl bg-red-950/80 border border-red-800 flex items-center justify-center text-red-500 shrink-0 mt-1 shadow-md">
                    <Sparkles className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-3xl rounded-2xl p-4 sm:p-5 shadow-lg ${
                    isAssistant
                      ? 'bg-zinc-900/90 border border-zinc-800/90 text-zinc-100'
                      : 'bg-gradient-to-br from-red-600 to-red-700 text-white shadow-red-950/40'
                  }`}
                >
                  {/* Assistant Header Info */}
                  {isAssistant && (
                    <div className="flex items-center justify-between pb-2 mb-3 border-b border-zinc-800 text-[11px] text-zinc-400 font-mono">
                      <div className="flex items-center gap-2">
                        <span className="text-zinc-200 font-bold">DND AI</span>
                        <span>&bull;</span>
                        <span className="text-red-400">{msg.model || 'Gemini 3.7 Flash'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {msg.latencyMs && <span>{msg.latencyMs}ms</span>}
                        {msg.tokens && <span>{msg.tokens} tokens</span>}
                        {msg.encryptionTag && (
                          <span className="text-emerald-400 flex items-center gap-1">
                            <ShieldCheck className="w-3 h-3" /> Signed
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Message Markdown Body */}
                  <div className="prose prose-invert max-w-none text-sm leading-relaxed overflow-hidden">
                    <ReactMarkdown
                      components={{
                        code({ node, className, children, ...props }) {
                          const match = /language-(\w+)/.exec(className || '');
                          const language = match ? match[1] : 'code';
                          const codeString = String(children).replace(/\n$/, '');
                          const blockId = `block_${Math.random().toString(36).slice(2, 8)}`;

                          if (match) {
                            return (
                              <div className="my-4 rounded-xl bg-black border border-zinc-800 overflow-hidden shadow-2xl">
                                <div className="px-3.5 py-2 bg-zinc-900/90 border-b border-zinc-800 flex items-center justify-between text-xs text-zinc-400 font-mono">
                                  <span className="text-emerald-400 font-bold uppercase tracking-wider">
                                    {language}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    {onSendCodeToSandbox && (
                                      <button
                                        onClick={() => onSendCodeToSandbox(codeString, language)}
                                        className="px-2 py-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-[11px] flex items-center gap-1 transition"
                                      >
                                        <Play className="w-3 h-3 text-red-400 fill-current" />
                                        <span>Test in Sandbox</span>
                                      </button>
                                    )}
                                    <button
                                      onClick={() => handleCopyCode(codeString, blockId)}
                                      className="p-1 text-zinc-400 hover:text-zinc-100 transition"
                                      title="Copy Code"
                                    >
                                      {copiedId === blockId ? (
                                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                                      ) : (
                                        <Copy className="w-3.5 h-3.5" />
                                      )}
                                    </button>
                                  </div>
                                </div>
                                <pre className="p-4 overflow-x-auto text-xs font-mono text-emerald-300 leading-relaxed">
                                  <code>{codeString}</code>
                                </pre>
                              </div>
                            );
                          }
                          return (
                            <code className="px-1.5 py-0.5 rounded bg-zinc-800 text-red-300 font-mono text-xs">
                              {children}
                            </code>
                          );
                        },
                      }}
                    >
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            );
          })
        )}

        {loading && (
          <div className="flex gap-3 items-center text-zinc-400 text-xs font-mono">
            <div className="w-8 h-8 rounded-xl bg-red-950/80 border border-red-800 flex items-center justify-center text-red-500 animate-spin">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div className="flex items-center gap-2">
              <span>DND AI Quantum Neural Core calculating response...</span>
              <span className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-bounce [animation-delay:0ms]" />
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-bounce [animation-delay:150ms]" />
                <span className="w-1.5 h-1.5 bg-red-500 rounded-full animate-bounce [animation-delay:300ms]" />
              </span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Code Context Drawer (if active) */}
      {showContextDrawer && (
        <div className="p-3 bg-zinc-900 border-t border-zinc-800">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
              <FileCode className="w-3.5 h-3.5 text-red-400" />
              Attach Active File / Code Snippet Context
            </span>
            <button
              onClick={() => setShowContextDrawer(false)}
              className="text-zinc-500 hover:text-zinc-300 p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <textarea
            value={codeContext}
            onChange={(e) => setCodeContext(e.target.value)}
            placeholder="Paste source code or schema for DND AI to inspect, fix, or optimize..."
            className="w-full h-24 bg-zinc-950 border border-zinc-800 rounded-xl p-2.5 text-xs text-zinc-200 font-mono focus:outline-none focus:border-red-500"
          />
        </div>
      )}

      {/* Input Form Bar */}
      <div className="p-4 bg-zinc-950 border-t border-zinc-800/80 shrink-0">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto space-y-2">
          <div className="relative flex items-end gap-2 bg-zinc-900/90 border border-zinc-800 rounded-2xl p-2 focus-within:border-red-500/80 transition shadow-xl">
            <button
              type="button"
              onClick={() => setShowContextDrawer(!showContextDrawer)}
              className={`p-2.5 rounded-xl transition ${
                showContextDrawer || codeContext
                  ? 'bg-red-950 text-red-400 border border-red-800'
                  : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'
              }`}
              title="Attach Code Context"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask DND X AI to build, solve, debug, or explain code (Shift+Enter for newline)..."
              rows={1}
              className="flex-1 bg-transparent py-2 px-1 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none resize-none max-h-36 overflow-y-auto leading-relaxed"
            />

            <button
              id="btn-send-message"
              type="submit"
              disabled={!input.trim() || loading}
              className="p-3 bg-red-600 hover:bg-red-500 text-white rounded-xl shadow-lg transition disabled:opacity-30 disabled:cursor-not-allowed shrink-0"
              title="Send Message (Enter)"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center justify-between px-2 text-[11px] text-zinc-500">
            <span>
              Engine: <strong className="text-zinc-400">{selectedEngine === 'hashu-api' ? 'Hashu AI Custom API' : 'Gemini 3.7 Flash'}</strong>
            </span>
            <span>Security: SHA-256 Hashes &bull; 5-Min OTP Protected</span>
          </div>
        </form>
      </div>
    </div>
  );
};
