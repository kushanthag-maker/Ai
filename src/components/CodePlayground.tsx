import React, { useState } from 'react';
import { Play, Copy, Check, Terminal, Eye, Code2, RotateCcw } from 'lucide-react';

interface CodePlaygroundProps {
  initialCode?: string;
  language?: string;
  onClose?: () => void;
}

export const CodePlayground: React.FC<CodePlaygroundProps> = ({
  initialCode = `// DND X AI Live Sandbox
function calculatePerformanceMetrics(requests, latencyMs) {
  const avg = latencyMs.reduce((a, b) => a + b, 0) / latencyMs.length;
  console.log("⚡ DND AI Requests Processed:", requests);
  console.log("⚡ Average Latency:", avg.toFixed(2), "ms");
  return { requests, avgLatency: avg, security: "AES-256-GCM" };
}

calculatePerformanceMetrics(1420, [320, 410, 290, 380, 450]);
`,
  language = 'javascript',
  onClose,
}) => {
  const [code, setCode] = useState(initialCode);
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [consoleLogs, setConsoleLogs] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [running, setRunning] = useState(false);

  const runCode = () => {
    setRunning(true);
    setConsoleLogs([]);
    const logs: string[] = [];

    // Safe execution sandbox for JS
    try {
      const customConsole = {
        log: (...args: any[]) => {
          logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a, null, 2) : String(a))).join(' '));
        },
        error: (...args: any[]) => {
          logs.push(`[ERROR] ${args.join(' ')}`);
        },
        warn: (...args: any[]) => {
          logs.push(`[WARN] ${args.join(' ')}`);
        },
      };

      // Wrap code
      const runFn = new Function('console', code);
      runFn(customConsole);

      if (logs.length === 0) {
        logs.push('Execution completed with return value (no console output).');
      }
      setConsoleLogs(logs);
    } catch (err: any) {
      setConsoleLogs([`Runtime Exception: ${err.message}`]);
    } finally {
      setRunning(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="dnd-code-playground" className="h-full flex flex-col bg-zinc-950 border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
      {/* Playground Header */}
      <div className="px-4 py-2.5 bg-zinc-900/90 border-b border-zinc-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/80" />
          <div className="w-3 h-3 rounded-full bg-amber-500/80" />
          <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          <span className="text-xs font-mono font-bold text-zinc-300 ml-2 flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5 text-red-400" />
            DND Live Sandbox ({language.toUpperCase()})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex bg-zinc-950 p-0.5 rounded-lg border border-zinc-800">
            <button
              onClick={() => setActiveTab('editor')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md flex items-center gap-1 transition ${
                activeTab === 'editor' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Terminal className="w-3 h-3" /> Code & Output
            </button>
            <button
              onClick={() => setActiveTab('preview')}
              className={`px-2.5 py-1 text-[11px] font-semibold rounded-md flex items-center gap-1 transition ${
                activeTab === 'preview' ? 'bg-zinc-800 text-zinc-100' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Eye className="w-3 h-3" /> HTML View
            </button>
          </div>

          <button
            onClick={handleCopy}
            className="p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition"
            title="Copy Code"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          </button>

          <button
            onClick={runCode}
            disabled={running}
            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-lg flex items-center gap-1.5 shadow transition disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Run
          </button>
        </div>
      </div>

      {/* Editor Body */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {activeTab === 'editor' ? (
          <div className="flex-1 flex flex-col lg:flex-row divide-y lg:divide-y-0 lg:divide-x divide-zinc-800 overflow-hidden">
            {/* Code Input Area */}
            <div className="flex-1 p-3 bg-zinc-950 font-mono text-xs overflow-auto">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                className="w-full h-full min-h-[160px] bg-transparent text-emerald-300 font-mono resize-none focus:outline-none leading-relaxed selection:bg-red-900/50"
                placeholder="Write or paste your code snippet here..."
              />
            </div>

            {/* Console Output Area */}
            <div className="h-44 lg:h-auto lg:w-72 bg-black/90 p-3 font-mono text-[11px] flex flex-col overflow-hidden">
              <div className="flex items-center justify-between pb-2 border-b border-zinc-800 text-zinc-400 mb-2">
                <span className="flex items-center gap-1">
                  <Terminal className="w-3 h-3 text-red-400" /> Terminal Log
                </span>
                <button
                  onClick={() => setConsoleLogs([])}
                  className="hover:text-zinc-200 transition"
                  title="Clear Console"
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto space-y-1.5 text-zinc-300">
                {consoleLogs.length === 0 ? (
                  <span className="text-zinc-600 italic">Click &ldquo;Run&rdquo; to execute script in the DND Sandbox...</span>
                ) : (
                  consoleLogs.map((log, i) => (
                    <div key={i} className="leading-snug">
                      <span className="text-zinc-500 mr-1.5">&gt;</span>
                      <span className={log.includes('[ERROR]') ? 'text-red-400' : 'text-zinc-200'}>{log}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Live HTML/Web Preview Iframe */
          <div className="flex-1 bg-white">
            <iframe
              title="DND Preview Sandbox"
              sandbox="allow-scripts"
              srcDoc={code.includes('<html') ? code : `<!DOCTYPE html><html><head><style>body{font-family:sans-serif;padding:20px;background:#09090b;color:#f4f4f5;}</style></head><body>${code}</body></html>`}
              className="w-full h-full border-none"
            />
          </div>
        )}
      </div>
    </div>
  );
};
