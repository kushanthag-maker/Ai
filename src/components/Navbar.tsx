import React from 'react';
import { ShieldCheck, User, Sparkles, Sliders, LogOut, Terminal, Lock } from 'lucide-react';
import { DndLogo } from './DndLogo';
import { UserProfile } from '../types';

interface NavbarProps {
  user: UserProfile | null;
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenAdmin: () => void;
  selectedEngine: string;
  onSelectEngine: (engine: string) => void;
  onTogglePlayground: () => void;
  showPlayground: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  onOpenAuth,
  onLogout,
  onOpenAdmin,
  selectedEngine,
  onSelectEngine,
  onTogglePlayground,
  showPlayground,
}) => {
  return (
    <header id="dnd-main-header" className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80 px-4 sm:px-6 py-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <DndLogo size="md" />

        {/* Central Controls: Engine Switcher & Sandbox */}
        <div className="hidden md:flex items-center gap-2 bg-zinc-900/90 p-1 rounded-xl border border-zinc-800">
          <button
            onClick={() => onSelectEngine('gemini-flash')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              selectedEngine === 'gemini-flash'
                ? 'bg-red-600 text-white shadow-md'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Gemini 3.7 Flash
          </button>

          <button
            onClick={() => onSelectEngine('hashu-api')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              selectedEngine === 'hashu-api'
                ? 'bg-zinc-800 text-red-400 border border-red-900/50 shadow-md'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5 text-red-400" /> Hashu Railway AI
          </button>

          <div className="h-4 w-px bg-zinc-700 mx-1" />

          <button
            onClick={onTogglePlayground}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition ${
              showPlayground
                ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" /> Sandbox {showPlayground ? 'ON' : 'OFF'}
          </button>
        </div>

        {/* Right Area: Security Shield, User Profile / Auth, Admin Trigger */}
        <div className="flex items-center gap-3">
          {/* Security Status Tag */}
          <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-zinc-900/80 border border-zinc-800 text-[11px] text-zinc-400 font-mono">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>AES-256 Egress Active</span>
          </div>

          {/* Admin Command Panel Trigger */}
          <button
            id="btn-open-admin-panel"
            onClick={onOpenAdmin}
            className="px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-zinc-100 border border-zinc-700/80 text-xs font-semibold flex items-center gap-1.5 transition shadow-sm"
          >
            <Sliders className="w-3.5 h-3.5 text-red-400" />
            <span className="hidden sm:inline">Admin Panel &amp; Graphs</span>
          </button>

          {/* User Auth or Profile */}
          {user ? (
            <div className="flex items-center gap-2 pl-2 border-l border-zinc-800">
              <div className="flex flex-col text-right">
                <span className="text-xs font-bold text-zinc-100 truncate max-w-[130px] font-mono">
                  {user.email}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase tracking-wider ${
                    user.tier === 'PRO' ? 'text-amber-400' : 'text-zinc-400'
                  }`}
                >
                  {user.tier === 'PRO' ? '★ PRO TIER' : 'FREE TIER'}
                </span>
              </div>

              <button
                onClick={onLogout}
                className="p-1.5 text-zinc-400 hover:text-red-400 hover:bg-zinc-800 rounded-lg transition"
                title="Log Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              id="btn-open-login"
              onClick={onOpenAuth}
              className="px-4 py-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white text-xs font-bold rounded-xl shadow-lg flex items-center gap-1.5 transition"
            >
              <User className="w-3.5 h-3.5" />
              <span>Login / 5m OTP</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
