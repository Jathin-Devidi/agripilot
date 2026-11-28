import React, { useState } from 'react';
import API_BASE from '../api';

export interface AuthUser {
  id: string;
  email: string;
  role: 'admin' | 'operator' | 'viewer';
}

interface LoginPanelProps {
  onAuthenticated: (token: string, user: AuthUser) => void;
}

const DEMO = [
  { label: 'Operator', email: 'operator@agripilot.local', password: 'operator123' },
  { label: 'Viewer',   email: 'viewer@agripilot.local',   password: 'viewer123'   },
  { label: 'Admin',    email: 'admin@agripilot.local',    password: 'admin123'    },
];

const LoginPanel: React.FC<LoginPanelProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail]       = useState('operator@agripilot.local');
  const [password, setPassword] = useState('operator123');
  const [role, setRole]         = useState<'operator' | 'viewer'>('operator');
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<string | null>(null);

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
      if (!resp.ok) throw new Error(data.detail || 'Authentication failed');
      onAuthenticated(data.access_token, data.user);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  const inp: React.CSSProperties = {
    width: '100%',
    padding: '10px 12px',
    background: 'rgba(0,0,0,0.3)',
    border: '1px solid var(--line)',
    borderRadius: 8,
    color: 'var(--text)',
    fontSize: 14,
  };

  return (
    <div className="card-ui" style={{ maxWidth: 440 }}>
      <h2 style={{ marginBottom: 20, fontSize: 20, fontFamily: '"Space Grotesk", sans-serif' }}>
        {mode === 'login' ? 'Sign In to AgriPilot' : 'Create Account'}
      </h2>

      <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>
            Email
          </label>
          <input type="email" style={inp} value={email}
            onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>
            Password
          </label>
          <input type="password" style={inp} value={password}
            onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {mode === 'register' && (
          <div>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>
              Role
            </label>
            <select style={inp} value={role}
              onChange={(e) => setRole(e.target.value as 'operator' | 'viewer')}>
              <option value="operator">Operator (can plan &amp; approve)</option>
              <option value="viewer">Viewer (read-only)</option>
            </select>
          </div>
        )}
        <button type="submit" className="btn" disabled={loading} style={{ marginTop: 4 }}>
          {loading ? 'Please wait…' : mode === 'login' ? 'Sign In' : 'Register'}
        </button>
        {error && (
          <p style={{ color: '#ff6b6b', fontSize: 13 }}>⚠ {error}</p>
        )}
      </form>

      {/* Demo quick-fill */}
      <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--line)' }}>
        <p style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 8 }}>
          Demo accounts — click to auto-fill:
        </p>
        <div style={{ display: 'flex', gap: 8 }}>
          {DEMO.map((d) => (
            <button
              key={d.label}
              type="button"
              className="btn ghost"
              style={{ padding: '5px 12px', fontSize: 12 }}
              onClick={() => { setMode('login'); setEmail(d.email); setPassword(d.password); }}
            >
              {d.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          style={{ marginTop: 12, fontSize: 12, color: 'var(--lime)', background: 'none',
            border: 'none', cursor: 'pointer', textDecoration: 'underline' }}
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
        >
          {mode === 'login' ? 'Need an account? Register' : 'Already have an account? Sign In'}
        </button>
      </div>
    </div>
  );
};

export default LoginPanel;
