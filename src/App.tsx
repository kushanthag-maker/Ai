import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { ChatInterface } from './components/ChatInterface';
import { CodePlayground } from './components/CodePlayground';
import { AuthModal } from './components/AuthModal';
import { AdminDashboard } from './components/AdminDashboard';
import { UserProfile, ChatMessage } from './types';

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [showPlayground, setShowPlayground] = useState(false);
  const [selectedEngine, setSelectedEngine] = useState<string>('gemini-flash');

  // Active sandbox code & language
  const [sandboxCode, setSandboxCode] = useState<string>(`// DND X AI Coding Sandbox
// Write, run, and test code snippets directly in this workspace.

function greetHacker(name) {
  const time = new Date().toLocaleTimeString();
  console.log(\`[DND X AI CORE] Ready. User: \${name} | Time: \${time}\`);
  return { status: "Active", security: "AES-256 Egress" };
}

greetHacker("Elite Developer");
`);
  const [sandboxLang, setSandboxLang] = useState<string>('javascript');

  // Messages thread
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('dnd_chat_messages');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return [];
      }
    }
    return [
      {
        id: 'msg_welcome',
        role: 'assistant',
        content: `### 🎩 Welcome to **DND X AI Coding Core**
High-security coding intelligence engineered for full-stack software development, security auditing, and algorithm mastery.

**Available Capabilities:**
- ⚡ **Dual AI Architecture**: Gemini 3.7 Flash & Hashu Custom AI Engine.
- 🔒 **End-to-End Cryptography**: SHA-256 session integrity, AES-256-GCM data encryption.
- 📧 **5-Minute OTP Verification**: Automated mailer from \`zayraxmini@gmail.com\`.
- 🛠️ **Live Sandbox Playground**: Run JavaScript/TypeScript/HTML directly in the browser.
- 📊 **Central Admin Command**: Real-time graphs for total/today requests & Free/Pro tier allocation.

*How can DND AI assist your development today? Ask a question or click any quick prompt below.*`,
        timestamp: Date.now(),
        model: 'DND Core Intelligence',
        latencyMs: 120,
        tokens: 180,
      },
    ];
  });

  const [loading, setLoading] = useState(false);

  // Restore user session
  useEffect(() => {
    const token = localStorage.getItem('dnd_session_token');
    const email = localStorage.getItem('dnd_user_email');
    const tier = (localStorage.getItem('dnd_user_tier') as 'FREE' | 'PRO') || 'FREE';

    if (token && email) {
      setSessionToken(token);
      setUser({
        id: `usr_${email.slice(0, 4)}`,
        email,
        tier,
        totalRequests: 8,
        todayRequests: 2,
        isVerified: true,
      });
    }
  }, []);

  // Save chat to local storage
  useEffect(() => {
    localStorage.setItem('dnd_chat_messages', JSON.stringify(messages));
  }, [messages]);

  const handleLoginSuccess = (loggedInUser: UserProfile, token: string) => {
    setUser(loggedInUser);
    setSessionToken(token);
  };

  const handleLogout = () => {
    setUser(null);
    setSessionToken(null);
    localStorage.removeItem('dnd_session_token');
    localStorage.removeItem('dnd_user_email');
    localStorage.removeItem('dnd_user_tier');
  };

  const handleSendMessage = async (prompt: string, codeContext?: string) => {
    const userMsg: ChatMessage = {
      id: `msg_usr_${Date.now()}`,
      role: 'user',
      content: prompt,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          modelEngine: selectedEngine,
          codeContext,
          sessionToken,
        }),
      });

      const data = await res.json();

      if (data.success) {
        const assistantMsg: ChatMessage = {
          id: `msg_ai_${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          timestamp: data.timestamp || Date.now(),
          model: data.model,
          latencyMs: data.latencyMs,
          tokens: data.tokens,
          encryptionTag: data.encryptionTag,
        };
        setMessages((prev) => [...prev, assistantMsg]);

        // Update local user request counter if user is logged in
        if (user) {
          setUser((prev) =>
            prev
              ? {
                  ...prev,
                  totalRequests: prev.totalRequests + 1,
                  todayRequests: prev.todayRequests + 1,
                }
              : null
          );
        }
      } else {
        const errorMsg: ChatMessage = {
          id: `msg_err_${Date.now()}`,
          role: 'assistant',
          content: `⚠️ **Execution Error**: ${data.message || 'Unable to complete AI request.'}`,
          timestamp: Date.now(),
          model: 'Error Diagnostics',
        };
        setMessages((prev) => [...prev, errorMsg]);
      }
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `msg_err_${Date.now()}`,
        role: 'assistant',
        content: `⚠️ **Network Failure**: Could not reach DND Security Core. Details: ${err.message}`,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSendCodeToSandbox = (code: string, lang: string) => {
    setSandboxCode(code);
    setSandboxLang(lang);
    setShowPlayground(true);
  };

  return (
    <div id="dnd-app-root" className="min-h-screen flex flex-col bg-zinc-950 text-zinc-100 font-sans antialiased selection:bg-red-900/60 selection:text-white">
      {/* Navbar Header */}
      <Navbar
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onLogout={handleLogout}
        onOpenAdmin={() => setIsAdminOpen(true)}
        selectedEngine={selectedEngine}
        onSelectEngine={setSelectedEngine}
        onTogglePlayground={() => setShowPlayground(!showPlayground)}
        showPlayground={showPlayground}
      />

      {/* Main Split Body: Chat on Left, Sandbox on Right if opened */}
      <main className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">
        <div className={`flex-1 flex flex-col h-[calc(100vh-65px)] transition-all duration-300 ${showPlayground ? 'lg:w-3/5' : 'w-full'}`}>
          <ChatInterface
            messages={messages}
            onSendMessage={handleSendMessage}
            loading={loading}
            user={user}
            selectedEngine={selectedEngine}
            onSelectEngine={setSelectedEngine}
            onSendCodeToSandbox={handleSendCodeToSandbox}
          />
        </div>

        {showPlayground && (
          <div className="lg:w-2/5 h-80 lg:h-[calc(100vh-65px)] p-3 border-t lg:border-t-0 lg:border-l border-zinc-800 bg-zinc-950 flex flex-col shrink-0">
            <CodePlayground
              initialCode={sandboxCode}
              language={sandboxLang}
              onClose={() => setShowPlayground(false)}
            />
          </div>
        )}
      </main>

      {/* Auth Modal with 5m OTP from zayraxmini@gmail.com */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* Admin Dashboard with Recharts & Free/Pro management */}
      <AdminDashboard
        isOpen={isAdminOpen}
        onClose={() => setIsAdminOpen(false)}
      />
    </div>
  );
}
