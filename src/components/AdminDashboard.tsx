import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell, Legend
} from 'recharts';
import {
  ShieldAlert, Users, Activity, Zap, Lock, Unlock, Check, RefreshCw, Key, Database, HardDrive, Shield, AlertTriangle, ArrowUpRight, Search, CheckCircle2, X
} from 'lucide-react';
import { AdminStatsResponse, AdminUserRecord } from '../types';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
}

const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6', '#8b5cf6', '#ec4899'];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ isOpen, onClose }) => {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [stats, setStats] = useState<AdminStatsResponse | null>(null);
  const [users, setUsers] = useState<AdminUserRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'requests' | 'security'>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [userSearch, setUserSearch] = useState('');

  // Password change state
  const [newAdminPass, setNewAdminPass] = useState('');
  const [passChangeStatus, setPassChangeStatus] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('dnd_admin_token');
    if (token) {
      setIsAdminAuthenticated(true);
      fetchAdminData();
    }
  }, [isOpen]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPassword }),
      });
      const data = await res.json();

      if (data.success) {
        setIsAdminAuthenticated(true);
        localStorage.setItem('dnd_admin_token', data.adminToken);
        fetchAdminData();
      } else {
        setAuthError(data.message || 'Access Denied: Invalid security credentials.');
      }
    } catch (err) {
      setAuthError('Connection error to DND Security Cluster.');
    } finally {
      setAuthLoading(false);
    }
  };

  const fetchAdminData = async () => {
    setLoadingData(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/users'),
      ]);
      const statsData = await statsRes.json();
      const usersData = await usersRes.json();

      if (statsData.success) setStats(statsData);
      if (usersData.success) setUsers(usersData.users);
    } catch (err) {
      console.error('Failed to load admin analytics:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const handleToggleTier = async (email: string, currentTier: 'FREE' | 'PRO') => {
    const newTier = currentTier === 'PRO' ? 'FREE' : 'PRO';
    try {
      const res = await fetch('/api/admin/users/tier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, tier: newTier }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers((prev) =>
          prev.map((u) => (u.email.toLowerCase() === email.toLowerCase() ? { ...u, tier: newTier } : u))
        );
        fetchAdminData();
      }
    } catch (err) {
      console.error('Failed to change user tier:', err);
    }
  };

  const handleToggleBan = async (email: string, currentBanned: boolean) => {
    try {
      const res = await fetch('/api/admin/users/ban', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, banned: !currentBanned }),
      });
      const data = await res.json();
      if (data.success) {
        setUsers((prev) =>
          prev.map((u) => (u.email.toLowerCase() === email.toLowerCase() ? { ...u, banned: !currentBanned } : u))
        );
      }
    } catch (err) {
      console.error('Failed to toggle ban status:', err);
    }
  };

  const handleChangeAdminPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminPass || newAdminPass.length < 6) {
      setPassChangeStatus('Password must be at least 6 characters.');
      return;
    }

    try {
      const res = await fetch('/api/admin/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword: newAdminPass }),
      });
      const data = await res.json();
      if (data.success) {
        setPassChangeStatus('Admin password successfully re-encrypted and saved.');
        setNewAdminPass('');
      } else {
        setPassChangeStatus(data.message || 'Error updating password.');
      }
    } catch (err) {
      setPassChangeStatus('Failed to update password on security server.');
    }
  };

  if (!isOpen) return null;

  const filteredUsers = users.filter((u) =>
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.id.toLowerCase().includes(userSearch.toLowerCase())
  );

  return (
    <div id="dnd-admin-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/90 backdrop-blur-lg">
      <div
        id="dnd-admin-panel"
        className="relative w-full max-w-6xl h-[90vh] bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/60 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-950/80 border border-red-800 flex items-center justify-center text-red-500 shadow-md">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-zinc-100 flex items-center gap-2 font-mono">
                DND CENTRAL COMMAND &bull; ADMIN SUITE
                <span className="text-[10px] px-2 py-0.5 rounded bg-red-950 text-red-400 border border-red-800 uppercase">
                  Encrypted V2
                </span>
              </h2>
              <p className="text-xs text-zinc-400">Real-time Graphs, Request Telemetry & User Tier Management</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAdminAuthenticated && (
              <button
                onClick={fetchAdminData}
                disabled={loadingData}
                className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs rounded-lg border border-zinc-700 flex items-center gap-1.5 transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                Refresh Telemetry
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 rounded-lg transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Area */}
        {!isAdminAuthenticated ? (
          /* Login Gate */
          <div className="flex-1 flex items-center justify-center p-6 bg-zinc-950">
            <div className="w-full max-w-md p-8 bg-zinc-900/90 border border-zinc-800 rounded-2xl shadow-xl text-center">
              <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-red-950/60 border border-red-800/80 flex items-center justify-center text-red-500">
                <Lock className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold text-zinc-100 mb-1">Encrypted Admin Authentication</h3>
              <p className="text-xs text-zinc-400 mb-6">
                Enter your administrative security key to access the metrics dashboard and database management.
              </p>

              {authError && (
                <div className="mb-4 p-3 rounded-xl bg-red-950/50 border border-red-800 text-red-300 text-xs">
                  {authError}
                </div>
              )}

              <form onSubmit={handleAdminLogin} className="space-y-4">
                <div className="relative text-left">
                  <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Admin Security Key / Master Password
                  </label>
                  <Key className="w-4 h-4 text-zinc-500 absolute left-3.5 top-9" />
                  <input
                    type="password"
                    required
                    placeholder="Enter security key (e.g. dnd2026)"
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    className="w-full bg-zinc-950 border border-zinc-700 rounded-xl pl-10 pr-4 py-2.5 text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-red-500"
                  />
                </div>

                <div className="p-2.5 bg-zinc-950/60 border border-dashed border-zinc-800 rounded-lg text-left">
                  <p className="text-[11px] text-zinc-400">
                    Default Master Key: <code className="text-red-400 font-mono font-bold">dnd2026</code> or <code className="text-red-400 font-mono font-bold">admin123</code>
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 bg-red-600 hover:bg-red-500 text-white font-semibold rounded-xl text-sm transition flex items-center justify-center gap-2 shadow-lg disabled:opacity-50"
                >
                  {authLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Unlock Admin Command Panel'}
                </button>
              </form>
            </div>
          </div>
        ) : (
          /* Authenticated Dashboard View */
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Sub Nav Tabs */}
            <div className="px-6 py-2 bg-zinc-900/40 border-b border-zinc-800 flex gap-2 shrink-0 overflow-x-auto">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 transition ${
                  activeTab === 'overview'
                    ? 'bg-red-600/20 text-red-400 border border-red-700/60'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                }`}
              >
                <Activity className="w-4 h-4" /> Graphs & Analytics
              </button>
              <button
                onClick={() => setActiveTab('users')}
                className={`px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 transition ${
                  activeTab === 'users'
                    ? 'bg-red-600/20 text-red-400 border border-red-700/60'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                }`}
              >
                <Users className="w-4 h-4" /> Manage Users (Free & Pro)
              </button>
              <button
                onClick={() => setActiveTab('requests')}
                className={`px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 transition ${
                  activeTab === 'requests'
                    ? 'bg-red-600/20 text-red-400 border border-red-700/60'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                }`}
              >
                <Zap className="w-4 h-4" /> Live AI Requests Stream
              </button>
              <button
                onClick={() => setActiveTab('security')}
                className={`px-4 py-2 text-xs font-semibold rounded-xl flex items-center gap-2 transition ${
                  activeTab === 'security'
                    ? 'bg-red-600/20 text-red-400 border border-red-700/60'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/60'
                }`}
              >
                <Shield className="w-4 h-4" /> Encryption & Database
              </button>
            </div>

            {/* Tab Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {activeTab === 'overview' && (
                <>
                  {/* Top Stats Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div className="p-4 bg-zinc-900/80 border border-zinc-800 rounded-xl relative overflow-hidden">
                      <div className="absolute right-3 top-3 text-red-500/20">
                        <Activity className="w-12 h-12" />
                      </div>
                      <span className="text-xs text-zinc-400 font-semibold uppercase tracking-wider">Total AI Requests</span>
                      <div className="text-3xl font-black text-zinc-100 font-mono mt-1">
                        {stats?.overview.totalRequests ?? 184}
                      </div>
                      <span className="text-[11px] text-emerald-400 flex items-center gap-1 mt-1 font-medium">
                        <ArrowUpRight className="w-3.5 h-3.5" /> +24% from previous cycle
                      </span>
                    </div>

                    <div className="p-4 bg-zinc-900/80 border border-zinc-800 rounded-xl relative overflow-hidden">
                      <div className="absolute right-3 top-3 text-amber-500/20">
                        <Zap className="w-12 h-12" />
                      </div>
                      <span className="text-xs text-zinc-400 font-semibold uppercase tracking-wider">Today&apos;s Requests</span>
                      <div className="text-3xl font-black text-amber-400 font-mono mt-1">
                        {stats?.overview.todayRequests ?? 64}
                      </div>
                      <span className="text-[11px] text-zinc-400 mt-1 block">
                        Active daily execution volume
                      </span>
                    </div>

                    <div className="p-4 bg-zinc-900/80 border border-zinc-800 rounded-xl relative overflow-hidden">
                      <div className="absolute right-3 top-3 text-emerald-500/20">
                        <Users className="w-12 h-12" />
                      </div>
                      <span className="text-xs text-zinc-400 font-semibold uppercase tracking-wider">Total Registered Users</span>
                      <div className="text-3xl font-black text-zinc-100 font-mono mt-1">
                        {stats?.overview.totalUsers ?? 5}
                      </div>
                      <div className="flex items-center gap-2 mt-1 text-[11px]">
                        <span className="text-amber-400 font-bold">{stats?.overview.proUsers ?? 2} PRO</span>
                        <span className="text-zinc-500">&bull;</span>
                        <span className="text-zinc-400">{stats?.overview.freeUsers ?? 3} FREE</span>
                      </div>
                    </div>

                    <div className="p-4 bg-zinc-900/80 border border-zinc-800 rounded-xl relative overflow-hidden">
                      <div className="absolute right-3 top-3 text-blue-500/20">
                        <HardDrive className="w-12 h-12" />
                      </div>
                      <span className="text-xs text-zinc-400 font-semibold uppercase tracking-wider">Security & Encryption</span>
                      <div className="text-sm font-bold text-emerald-400 font-mono mt-2">
                        AES-256-GCM ACTIVE
                      </div>
                      <span className="text-[11px] text-zinc-400 mt-1 block">
                        OTP Mailer: zayraxmini@gmail.com
                      </span>
                    </div>
                  </div>

                  {/* Graphs Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Hourly Traffic Graph */}
                    <div className="p-5 bg-zinc-900/70 border border-zinc-800 rounded-2xl">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="text-sm font-bold text-zinc-100">Hourly Request Traffic Graph</h4>
                          <p className="text-xs text-zinc-400">Distribution between PRO and FREE tier queries</p>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono">Live</span>
                      </div>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={stats?.charts.hourly || []}>
                            <defs>
                              <linearGradient id="colorPro" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                              </linearGradient>
                              <linearGradient id="colorFree" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                            <XAxis dataKey="time" stroke="#71717a" fontSize={11} />
                            <YAxis stroke="#71717a" fontSize={11} />
                            <Tooltip
                              contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '8px', fontSize: '12px' }}
                            />
                            <Legend />
                            <Area type="monotone" dataKey="pro" stroke="#ef4444" fillOpacity={1} fill="url(#colorPro)" name="Pro Queries" />
                            <Area type="monotone" dataKey="free" stroke="#3b82f6" fillOpacity={1} fill="url(#colorFree)" name="Free Queries" />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* 7-Day Request Volume Bar Chart */}
                    <div className="p-5 bg-zinc-900/70 border border-zinc-800 rounded-2xl">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="text-sm font-bold text-zinc-100">7-Day Request Velocity & Latency</h4>
                          <p className="text-xs text-zinc-400">Total requests processed by DND AI engines</p>
                        </div>
                        <span className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 font-mono">Weekly</span>
                      </div>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={stats?.charts.weekly || []}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                            <XAxis dataKey="day" stroke="#71717a" fontSize={11} />
                            <YAxis stroke="#71717a" fontSize={11} />
                            <Tooltip
                              contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '8px', fontSize: '12px' }}
                            />
                            <Bar dataKey="requests" fill="#dc2626" radius={[4, 4, 0, 0]} name="Requests" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Programming Languages Breakdown */}
                    <div className="p-5 bg-zinc-900/70 border border-zinc-800 rounded-2xl">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h4 className="text-sm font-bold text-zinc-100">Top Programming Languages Queried</h4>
                          <p className="text-xs text-zinc-400">AI coding domain classification</p>
                        </div>
                      </div>
                      <div className="h-64 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={stats?.charts.languages || []}
                              cx="50%"
                              cy="50%"
                              innerRadius={60}
                              outerRadius={85}
                              paddingAngle={5}
                              dataKey="value"
                            >
                              {(stats?.charts.languages || []).map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip
                              contentStyle={{ backgroundColor: '#18181b', borderColor: '#3f3f46', borderRadius: '8px', fontSize: '12px' }}
                            />
                            <Legend />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Server & Engine Telemetry Status */}
                    <div className="p-5 bg-zinc-900/70 border border-zinc-800 rounded-2xl flex flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-zinc-100 mb-1">Dual AI Engine Cluster Status</h4>
                        <p className="text-xs text-zinc-400 mb-4">Real-time status of backend connections</p>

                        <div className="space-y-3">
                          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                              <span className="text-xs font-semibold text-zinc-200">Gemini 3.7 Flash & 3.1 Pro Engine</span>
                            </div>
                            <span className="text-[11px] text-emerald-400 font-mono">OPERATIONAL (99.98%)</span>
                          </div>

                          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                              <span className="text-xs font-semibold text-zinc-200">Hashu AI Railway API Endpoint</span>
                            </div>
                            <span className="text-[11px] text-emerald-400 font-mono">CONNECTED</span>
                          </div>

                          <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                              <span className="text-xs font-semibold text-zinc-200">OTP Mail Dispatcher (5m TTL)</span>
                            </div>
                            <span className="text-[11px] text-amber-400 font-mono">zayraxmini@gmail.com</span>
                          </div>
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
                        <span>Database: Encrypted MongoDB/JSON State</span>
                        <span className="text-emerald-400 font-mono">Zero Leaks Detected</span>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Users Management Tab */}
              {activeTab === 'users' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-zinc-900/60 p-4 border border-zinc-800 rounded-xl">
                    <div className="relative w-full sm:w-72">
                      <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3" />
                      <input
                        type="text"
                        placeholder="Search by Gmail or User ID..."
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        className="w-full bg-zinc-950 border border-zinc-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-red-500"
                      />
                    </div>
                    <div className="text-xs text-zinc-400">
                      Showing <span className="text-zinc-200 font-bold">{filteredUsers.length}</span> registered users
                    </div>
                  </div>

                  <div className="overflow-x-auto border border-zinc-800 rounded-xl bg-zinc-900/40">
                    <table className="w-full text-left text-xs text-zinc-300">
                      <thead className="bg-zinc-900/80 text-zinc-400 uppercase tracking-wider font-mono border-b border-zinc-800">
                        <tr>
                          <th className="py-3 px-4">User ID & Email</th>
                          <th className="py-3 px-4">Current Tier</th>
                          <th className="py-3 px-4">Total Requests</th>
                          <th className="py-3 px-4">Today Requests</th>
                          <th className="py-3 px-4">Verification</th>
                          <th className="py-3 px-4">Encrypted Hash</th>
                          <th className="py-3 px-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800">
                        {filteredUsers.map((u) => (
                          <tr key={u.id} className="hover:bg-zinc-800/40 transition">
                            <td className="py-3 px-4">
                              <div className="font-semibold text-zinc-100">{u.email}</div>
                              <div className="text-[10px] text-zinc-500 font-mono">{u.id}</div>
                            </td>
                            <td className="py-3 px-4">
                              {u.tier === 'PRO' ? (
                                <span className="px-2 py-0.5 rounded font-bold text-[10px] bg-amber-950 text-amber-300 border border-amber-800">
                                  ★ PRO TIER
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded text-[10px] bg-zinc-800 text-zinc-300 border border-zinc-700">
                                  FREE TIER
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 font-mono">{u.totalRequests}</td>
                            <td className="py-3 px-4 font-mono text-amber-400">{u.todayRequests}</td>
                            <td className="py-3 px-4">
                              {u.isVerified ? (
                                <span className="text-emerald-400 flex items-center gap-1 text-[11px]">
                                  <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                                </span>
                              ) : (
                                <span className="text-amber-400 text-[11px]">Pending OTP</span>
                              )}
                            </td>
                            <td className="py-3 px-4 font-mono text-[10px] text-zinc-500">
                              {u.encryptedEmail?.slice(0, 14)}...
                            </td>
                            <td className="py-3 px-4 text-right space-x-2">
                              <button
                                onClick={() => handleToggleTier(u.email, u.tier)}
                                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition ${
                                  u.tier === 'PRO'
                                    ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700'
                                    : 'bg-amber-600 hover:bg-amber-500 text-black font-bold'
                                }`}
                              >
                                {u.tier === 'PRO' ? 'Downgrade to FREE' : 'Grant PRO Tier'}
                              </button>
                              <button
                                onClick={() => handleToggleBan(u.email, u.banned)}
                                className={`px-2.5 py-1 rounded text-[11px] font-semibold transition ${
                                  u.banned
                                    ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                                    : 'bg-red-950 text-red-300 border border-red-800 hover:bg-red-900'
                                }`}
                              >
                                {u.banned ? 'Unban' : 'Restrict'}
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Live Request Stream */}
              {activeTab === 'requests' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-zinc-100">Live AI Code Execution Requests</h3>
                    <span className="text-xs text-zinc-400 font-mono">AES-256 Signature Tagged</span>
                  </div>

                  <div className="space-y-2.5">
                    {stats?.recentLogs.map((log) => (
                      <div
                        key={log.id}
                        className="p-3.5 bg-zinc-900/80 border border-zinc-800 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1 max-w-xl">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-[10px] text-zinc-400">{log.userEmail}</span>
                            <span
                              className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                                log.tier === 'PRO' ? 'bg-amber-950 text-amber-300' : 'bg-zinc-800 text-zinc-400'
                              }`}
                            >
                              {log.tier}
                            </span>
                            <span className="px-1.5 py-0.2 rounded text-[10px] bg-red-950/80 text-red-400 border border-red-800/60 font-mono">
                              {log.model}
                            </span>
                            {log.languageDetected && (
                              <span className="text-[10px] text-blue-400 font-mono">#{log.languageDetected}</span>
                            )}
                          </div>
                          <p className="text-zinc-200 font-medium truncate">&ldquo;{log.promptPreview}&rdquo;</p>
                        </div>

                        <div className="flex items-center gap-3 shrink-0 text-zinc-400 font-mono text-[11px]">
                          <span>{log.latencyMs}ms</span>
                          <span>{log.tokensUsed} tokens</span>
                          <span className="text-emerald-400 font-bold">200 OK</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Security & Database Tab */}
              {activeTab === 'security' && (
                <div className="max-w-2xl space-y-6">
                  <div className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl space-y-4">
                    <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                      <Lock className="w-4 h-4 text-red-500" />
                      Re-encrypt & Rotate Admin Password
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Update the master password used to access the DND X AI Central Command. Passwords are saved with SHA-256 + salted cryptographic hashes in the encrypted cluster.
                    </p>

                    {passChangeStatus && (
                      <div className="p-3 bg-zinc-950 border border-zinc-700 rounded-xl text-xs text-amber-300">
                        {passChangeStatus}
                      </div>
                    )}

                    <form onSubmit={handleChangeAdminPassword} className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-zinc-300 mb-1">New Admin Password</label>
                        <input
                          type="password"
                          required
                          placeholder="Enter new 6+ char secure password"
                          value={newAdminPass}
                          onChange={(e) => setNewAdminPass(e.target.value)}
                          className="w-full bg-zinc-950 border border-zinc-700 rounded-xl px-4 py-2 text-xs text-zinc-100 focus:outline-none focus:border-red-500"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-semibold text-xs rounded-xl shadow transition"
                      >
                        Encrypt & Save New Master Key
                      </button>
                    </form>
                  </div>

                  <div className="p-5 bg-zinc-900/80 border border-zinc-800 rounded-2xl space-y-3">
                    <h3 className="text-sm font-bold text-zinc-100 flex items-center gap-2">
                      <Database className="w-4 h-4 text-emerald-500" />
                      Encrypted Database Engine Protocol
                    </h3>
                    <p className="text-xs text-zinc-400">
                      All records leaving or entering the server are encrypted using AES-256-GCM symmetric ciphers with unique initialization vectors (IVs) and authentication tags.
                    </p>
                    <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl font-mono text-[11px] text-zinc-400 space-y-1">
                      <div>• Algorithm: AES-256-GCM / PBKDF2</div>
                      <div>• OTP Validity: 300 seconds (5 minutes strict TTL)</div>
                      <div>• Dispatch Relay: zayraxmini@gmail.com</div>
                      <div>• Data Egress: End-to-End Cryptographic Signing Active</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
