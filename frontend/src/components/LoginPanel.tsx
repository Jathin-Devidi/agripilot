import React, { useState } from 'react';
import API_BASE from '../api';

export interface AuthUser {
  id: string;
  email: string;
  role: 'admin' | 'operator' | 'viewer';
}

interface LoginPanelProps {
  isOpen?: boolean;
  onClose?: () => void;
  onAuthenticated: (token: string, user: AuthUser) => void;
  initialMode?: 'login' | 'register';
}

const DEMO_ACCOUNTS = [
  { label: 'Operator (Can Plan & Fly)', email: 'operator@agripilot.local', password: 'operator123', role: 'operator' },
  { label: 'Viewer (Read-Only)', email: 'viewer@agripilot.local', password: 'viewer123', role: 'viewer' },
  { label: 'Admin (Full Access)', email: 'admin@agripilot.local', password: 'admin123', role: 'admin' },
];

const LoginPanel: React.FC<LoginPanelProps> = ({
  isOpen = true,
  onClose,
  onAuthenticated,
  initialMode = 'login',
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [email, setEmail] = useState('operator@agripilot.local');
  const [password, setPassword] = useState('operator123');
  const [role, setRole] = useState<'operator' | 'viewer'>('operator');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const endpoint = mode === 'login'
        ? `${API_BASE}/auth/login`
        : `${API_BASE}/auth/register`;
      const body = mode === 'login'
        ? { email, password }
        : { email, password, role };

      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.detail || 'Authentication failed. Please verify credentials.');
      }
      onAuthenticated(data.access_token, data.user);
      onClose?.();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unknown error during authentication');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = (acc: typeof DEMO_ACCOUNTS[0]) => {
    setMode('login');
    setEmail(acc.email);
    setPassword(acc.password);
    setError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/35 backdrop-blur-md animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div className="glass-panel w-full max-w-md p-6 sm:p-8 bg-[#f4fbf6]/95 border-[#16a34a]/30 shadow-2xl relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#22c55e]/20 rounded-full blur-3xl pointer-events-none" />

        {/* Close Button */}
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/80 hover:bg-emerald-100 border border-[#16a34a]/20 text-[#0c2918] flex items-center justify-center transition-colors text-sm"
          >
            ✕
          </button>
        )}

        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-ping" />
            <span className="text-xs font-mono font-semibold uppercase tracking-wider text-[#15803d]">
              Secure MAVLink Gateway
            </span>
          </div>
          <h3 className="text-2xl font-bold text-[#0c2918] tracking-tight">
            {mode === 'login' ? 'Sign In to AgriPilot' : 'Create Flight Account'}
          </h3>
          <p className="text-xs text-[#3d664c] mt-1">
            Access autonomous drone mission planning and field telemetry.
          </p>
        </div>

        {/* Mode Switch Tabs */}
        <div className="flex p-1 bg-emerald-900/10 rounded-xl mb-6 border border-[#16a34a]/20">
          <button
            type="button"
            onClick={() => { setMode('login'); setError(null); }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
              mode === 'login'
                ? 'bg-[#16a34a] text-white shadow'
                : 'text-[#3d664c] hover:text-[#0c2918]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(null); }}
            className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
              mode === 'register'
                ? 'bg-[#16a34a] text-white shadow'
                : 'text-[#3d664c] hover:text-[#0c2918]'
            }`}
          >
            Register
          </button>
        </div>

        {/* Form */}
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#3d664c] mb-1">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operator@agripilot.local"
              className="w-full bg-white/85 border border-[#16a34a]/25 focus:border-[#16a34a] focus:ring-1 focus:ring-[#16a34a] rounded-xl px-3.5 py-2.5 text-sm text-[#0c2918] placeholder-[#3d664c]/50 outline-none transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#3d664c] mb-1">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full bg-white/85 border border-[#16a34a]/25 focus:border-[#16a34a] focus:ring-1 focus:ring-[#16a34a] rounded-xl px-3.5 py-2.5 text-sm text-[#0c2918] placeholder-[#3d664c]/50 outline-none transition-all"
            />
          </div>

          {mode === 'register' && (
            <div>
              <label className="block text-xs font-medium text-[#3d664c] mb-1">
                Account Privilege Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as 'operator' | 'viewer')}
                className="w-full bg-white/85 border border-[#16a34a]/25 focus:border-[#16a34a] rounded-xl px-3.5 py-2.5 text-sm text-[#0c2918] outline-none transition-all"
              >
                <option value="operator" className="bg-white text-[#0c2918]">Operator (Can create &amp; approve missions)</option>
                <option value="viewer" className="bg-white text-[#0c2918]">Viewer (Read-only telemetry &amp; maps)</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn w-full py-3 text-sm mt-2"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                </svg>
                Authenticating…
              </span>
            ) : mode === 'login' ? (
              'Sign In to Console'
            ) : (
              'Create Flight Account'
            )}
          </button>

          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-700 text-xs">
              ⚠ {error}
            </div>
          )}
        </form>

        {/* 1-Click Demo Accounts */}
        <div className="mt-6 pt-5 border-t border-[#16a34a]/15">
          <div className="text-[11px] font-mono text-[#3d664c] uppercase tracking-wider mb-2.5">
            Instant 1-Click Demo Accounts:
          </div>
          <div className="space-y-1.5">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.role}
                type="button"
                onClick={() => handleDemoFill(acc)}
                className="w-full text-left p-2 rounded-lg bg-white/70 hover:bg-[#dcfce7] border border-[#16a34a]/20 hover:border-[#16a34a]/50 text-xs text-[#0c2918] transition-all flex items-center justify-between group"
              >
                <span>{acc.label}</span>
                <span className="font-mono text-[10px] text-[#15803d] font-semibold group-hover:underline">
                  Auto-fill →
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPanel;
