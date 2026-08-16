import React, { useState, useEffect } from 'react';
import { Mail, Lock, KeyRound, ShieldCheck, Clock, ArrowRight, RefreshCw, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { UserProfile } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (user: UserProfile, token: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const [step, setStep] = useState<'credentials' | 'otp'>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [devOtpHint, setDevOtpHint] = useState<string | null>(null);

  // 5 minute OTP timer (300 seconds)
  const [timeLeft, setTimeLeft] = useState<number>(300);
  const [timerActive, setTimerActive] = useState(false);

  useEffect(() => {
    let interval: any = null;
    if (timerActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft <= 0 && timerActive) {
      setTimerActive(false);
      setError('OTP verification code has expired (5-minute limit). Please request a new code.');
    }
    return () => clearInterval(interval);
  }, [timerActive, timeLeft]);

  if (!isOpen) return null;

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Please provide a valid Gmail / Email address.');
      return;
    }
    if (!password || password.length < 4) {
      setError('Password must be at least 4 characters long.');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (data.success) {
        setStep('otp');
        setTimeLeft(300);
        setTimerActive(true);
        setDevOtpHint(data.devOtpHint || null);
        setSuccessMsg(`Encrypted verification code dispatched from zayraxmini@gmail.com to ${email}. Valid for 5 minutes.`);
      } else {
        setError(data.message || 'Failed to dispatch verification code.');
      }
    } catch (err: any) {
      setError('Network error connecting to DND Security Server.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp || otp.trim().length !== 6) {
      setError('Please enter the complete 6-digit verification code.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: otp.trim() }),
      });
      const data = await res.json();

      if (data.success) {
        onLoginSuccess(data.user, data.token);
        localStorage.setItem('dnd_session_token', data.token);
        localStorage.setItem('dnd_user_email', data.user.email);
        localStorage.setItem('dnd_user_tier', data.user.tier);
        setTimerActive(false);
        onClose();
      } else {
        setError(data.message || 'Invalid or expired verification code.');
      }
    } catch (err) {
      setError('Failed to verify OTP with DND Server.');
    } finally {
      setLoading(false);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div id="dnd-auth-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
      <div
        id="dnd-auth-modal-card"
        className="relative w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden p-6 sm:p-8"
      >
        {/* Top Glow & Close Button */}
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-red-600 via-zinc-400 to-amber-500" />
        <button
          id="btn-close-auth-modal"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-xl bg-red-950/60 border border-red-800/80 flex items-center justify-center text-red-500 shadow-inner">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-zinc-100 tracking-tight flex items-center gap-2">
              DND X AI <span className="text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">AES-256 Auth</span>
            </h3>
            <p className="text-xs text-zinc-400">Secure Gmail Verification & Encrypted Session</p>
          </div>
        </div>

        {error && (
          <div id="auth-error-banner" className="mb-4 p-3 rounded-xl bg-red-950/50 border border-red-800/80 text-red-300 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div id="auth-success-banner" className="mb-4 p-3 rounded-xl bg-emerald-950/40 border border-emerald-800/70 text-emerald-300 text-xs flex items-start gap-2.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {step === 'credentials' ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                Your Real Gmail / Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
                <input
                  id="auth-input-email"
                  type="email"
                  required
                  placeholder="e.g. user@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-red-500 transition"
                />
              </div>
              <p className="text-[11px] text-zinc-500 mt-1">
                Dispatch Server: <span className="text-zinc-300 font-mono">zayraxmini@gmail.com</span>
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
                <input
                  id="auth-input-password"
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-red-500 transition"
                />
              </div>
            </div>

            <button
              id="btn-submit-credentials"
              type="submit"
              disabled={loading}
              className="w-full mt-2 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-500 hover:to-red-600 text-white font-semibold py-3 px-4 rounded-xl shadow-lg flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Generating Encrypted OTP...
                </>
              ) : (
                <>
                  Send 5-Minute OTP Code <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            {/* 5-Min Timer Badge */}
            <div className="p-3 bg-zinc-900/90 border border-zinc-800 rounded-xl flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-zinc-300">
                <Clock className="w-4 h-4 text-amber-400 animate-pulse" />
                <span>Code Expiration Window:</span>
              </div>
              <div className="font-mono text-sm font-bold text-amber-400 px-2 py-0.5 bg-amber-950/60 rounded border border-amber-800/60">
                {formatTimer(timeLeft)}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-amber-500 h-full transition-all duration-1000"
                style={{ width: `${(timeLeft / 300) * 100}%` }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-1.5">
                Enter 6-Digit Verification Code
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
                <input
                  id="auth-input-otp"
                  type="text"
                  maxLength={6}
                  required
                  autoFocus
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-center text-lg font-mono tracking-widest text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-amber-500 transition"
                />
              </div>
            </div>

            {/* Quick dev helper */}
            {devOtpHint && (
              <div className="p-2.5 bg-zinc-900/60 border border-dashed border-zinc-700 rounded-lg flex items-center justify-between">
                <span className="text-[11px] text-zinc-400">
                  Dev Dispatched Code: <strong className="text-zinc-200 font-mono">{devOtpHint}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => setOtp(devOtpHint)}
                  className="text-[11px] text-red-400 hover:text-red-300 font-semibold underline"
                >
                  Auto-fill
                </button>
              </div>
            )}

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setStep('credentials')}
                className="w-1/3 py-2.5 px-3 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-zinc-300 text-xs font-semibold rounded-xl transition"
              >
                Back
              </button>
              <button
                id="btn-verify-otp"
                type="submit"
                disabled={loading || timeLeft <= 0}
                className="w-2/3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold py-2.5 px-4 rounded-xl shadow-lg flex items-center justify-center gap-2 transition disabled:opacity-50 text-sm"
              >
                {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Confirm & Authenticate'}
              </button>
            </div>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-zinc-900 text-center">
          <p className="text-[11px] text-zinc-500 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-red-500" />
            Encrypted with AES-256-GCM & SHA-256 Hashes
          </p>
        </div>
      </div>
    </div>
  );
};
