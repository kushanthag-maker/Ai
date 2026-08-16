export type UserTier = 'FREE' | 'PRO';

export interface UserProfile {
  id: string;
  email: string;
  tier: UserTier;
  totalRequests: number;
  todayRequests: number;
  isVerified?: boolean;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  model?: string;
  latencyMs?: number;
  tokens?: number;
  encryptionTag?: string;
  codeSnippets?: {
    language: string;
    code: string;
  }[];
}

export interface AdminOverview {
  totalRequests: number;
  todayRequests: number;
  totalUsers: number;
  proUsers: number;
  freeUsers: number;
  avgLatencyMs: number;
  activeSecurityProtocols: string;
  senderEmail: string;
  databaseState: string;
  serverUptime: number;
}

export interface ChartDataHourly {
  time: string;
  requests: number;
  pro: number;
  free: number;
}

export interface ChartDataWeekly {
  day: string;
  requests: number;
  latency: number;
  tokens: number;
}

export interface LanguageStat {
  name: string;
  value: number;
}

export interface AdminStatsResponse {
  overview: AdminOverview;
  charts: {
    hourly: ChartDataHourly[];
    weekly: ChartDataWeekly[];
    languages: LanguageStat[];
  };
  recentLogs: AdminRequestLog[];
}

export interface AdminRequestLog {
  id: string;
  userId: string;
  userEmail: string;
  promptPreview: string;
  model: string;
  tokensUsed: number;
  latencyMs: number;
  status: 'success' | 'error';
  timestamp: number;
  tier: UserTier;
  languageDetected?: string;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  encryptedEmail: string;
  tier: UserTier;
  isVerified: boolean;
  banned: boolean;
  createdAt: number;
  lastActive: number;
  totalRequests: number;
  todayRequests: number;
}
