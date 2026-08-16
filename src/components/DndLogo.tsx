import React from 'react';

interface DndLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

export const DndLogo: React.FC<DndLogoProps> = ({
  className = '',
  size = 'md',
  showText = true,
}) => {
  const sizeMap = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-20 h-20',
    xl: 'w-32 h-32',
  };

  return (
    <div id="dnd-brand-logo-container" className={`flex items-center gap-3 select-none ${className}`}>
      <div className={`relative ${sizeMap[size]} flex items-center justify-center shrink-0`}>
        {/* Glow Ring */}
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-red-600/30 via-zinc-800 to-amber-500/20 blur-sm animate-pulse" />
        
        {/* Main Badge Outer Border */}
        <div className="relative w-full h-full rounded-full bg-zinc-950 border-2 border-zinc-700/80 shadow-2xl overflow-hidden flex items-center justify-center">
          {/* Subtle Grunge Background Texture */}
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:6px_6px]" />
          
          {/* Stylized Mafia Cat / DND Emblem */}
          <svg viewBox="0 0 120 120" className="w-full h-full p-1 drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)]">
            <defs>
              <linearGradient id="metalGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f4f4f5" />
                <stop offset="50%" stopColor="#a1a1aa" />
                <stop offset="100%" stopColor="#52525b" />
              </linearGradient>
              <linearGradient id="redAccent" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#ef4444" />
              </linearGradient>
            </defs>

            {/* Circular Ring with quote marks */}
            <circle cx="60" cy="60" r="54" fill="none" stroke="#3f3f46" strokeWidth="2.5" strokeDasharray="3 2" />
            <circle cx="60" cy="60" r="50" fill="#09090b" stroke="#27272a" strokeWidth="1.5" />

            {/* Mafia Fedora Hat */}
            <path
              d="M 28 44 Q 60 22 92 44 Q 80 40 60 40 Q 40 40 28 44 Z"
              fill="#27272a"
              stroke="#e4e4e7"
              strokeWidth="1.5"
            />
            <path
              d="M 38 42 C 40 24 80 24 82 42 Z"
              fill="#18181b"
              stroke="#a1a1aa"
              strokeWidth="1.5"
            />
            {/* Fedora Ribbon */}
            <path d="M 39 39 Q 60 37 81 39" stroke="#dc2626" strokeWidth="3" fill="none" />

            {/* Cat Ears */}
            <polygon points="34,44 22,25 42,34" fill="#27272a" stroke="#71717a" strokeWidth="1.5" />
            <polygon points="86,44 98,25 78,34" fill="#27272a" stroke="#71717a" strokeWidth="1.5" />

            {/* Cat Face & Dark Sunglasses */}
            <ellipse cx="60" cy="58" rx="26" ry="20" fill="#18181b" stroke="#3f3f46" strokeWidth="1" />
            {/* Mafia Sunglasses */}
            <path
              d="M 40 50 Q 50 48 57 53 Q 50 63 42 61 Z"
              fill="#000000"
              stroke="#fafafa"
              strokeWidth="1.2"
            />
            <path
              d="M 63 53 Q 70 48 80 50 Q 78 61 70 63 Z"
              fill="#000000"
              stroke="#fafafa"
              strokeWidth="1.2"
            />
            <line x1="56" y1="52" x2="64" y2="52" stroke="#fafafa" strokeWidth="1.2" />

            {/* Cigar with glowing ember & smoke */}
            <line x1="66" y1="64" x2="88" y2="60" stroke="#d4d4d8" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="88" cy="60" r="2" fill="#ef4444" className="animate-ping" />
            <path d="M 88 58 Q 94 50 90 42 Q 86 34 94 28" fill="none" stroke="#71717a" strokeWidth="1" opacity="0.6" />

            {/* Tuxedo Bowtie */}
            <polygon points="54,74 60,77 54,80" fill="#dc2626" />
            <polygon points="66,74 60,77 66,80" fill="#dc2626" />
            <circle cx="60" cy="77" r="1.5" fill="#fafafa" />

            {/* DND Distressed Text in Center Banner */}
            <rect x="22" y="80" width="76" height="24" rx="4" fill="#09090b" stroke="#3f3f46" strokeWidth="1" />
            <text
              x="60"
              y="97"
              textAnchor="middle"
              fill="url(#metalGrad)"
              fontSize="16"
              fontWeight="900"
              fontFamily="monospace"
              letterSpacing="2"
            >
              DND
            </text>

            {/* Mini Crown icons */}
            <path d="M 12 70 L 16 64 L 19 68 L 22 64 L 26 70 Z" fill="#e4e4e7" opacity="0.7" />
            <path d="M 94 70 L 98 64 L 101 68 L 104 64 L 108 70 Z" fill="#e4e4e7" opacity="0.7" />
          </svg>
        </div>
      </div>

      {showText && (
        <div className="flex flex-col">
          <div className="flex items-center gap-1.5">
            <span className="text-lg font-black tracking-wider text-zinc-100 uppercase font-mono">
              DND <span className="text-red-500">X</span> AI
            </span>
            <span className="px-1.5 py-0.5 text-[10px] font-bold tracking-widest uppercase rounded bg-red-950/80 text-red-400 border border-red-800/60">
              CODING V2
            </span>
          </div>
          <p className="text-[11px] text-zinc-400 font-medium tracking-tight">
            Encrypted Elite Intelligence &bull; Full-Stack Core
          </p>
        </div>
      )}
    </div>
  );
};
