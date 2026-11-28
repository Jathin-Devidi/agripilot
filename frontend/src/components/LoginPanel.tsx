import React, { useState } from 'react';

export interface AuthUser {
  id: string;
  email: string;
  role: 'admin' | 'operator' | 'viewer';
}

interface LoginPanelProps {
  onAuthenticated: (token: string, user: AuthUser) => void;
}

const LoginPanel: React.FC<LoginPanelProps> = ({ onAuthenticated }) => {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('operator@agripilot.local');
  const [password, setPassword] = useState('operator123');
  const [role, setRole] = useState<'operator' | 'viewer'>('operator');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const body =
        mode === 'login' ? { email, password } : { email, password, role };
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.detail || 'Authentication failed');
      }
      onAuthenticated(data.access_token, data.user);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto bg-white p-6 rounded border shadow-sm">
      <h2 className="text-xl font-semibold mb-4">
        {mode === 'login' ? 'Sign In to AgriPilot' : 'Create Account'}
      </h2>
      <form onSubmit={submit} className="space-y-3">
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            type="email"
            className="w-full p-2 border rounded"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Password</label>
          <input
            type="password"
            className="w-full p-2 border rounded"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>
        {mode === 'register' && (
          <div>
            <label className="block text-sm font-medium mb-1">Role</label>
            <select
              className="w-full p-2 border rounded"
              value={role}
              onChange={(e) => setRole(e.target.value as 'operator' | 'viewer')}
            >
              <option value="operator">Operator (can plan & approve)</option>
              <option value="viewer">Viewer (read-only)</option>
            </select>
          </div>
        )}
        <button
          type="submit"
          className="w-full py-2 bg-blue-600 text-white rounded disabled:opacity-50"
          disabled={loading}
        >
          {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Register'}
        </button>
        {error && <p className="text-red-600 text-sm">{error}</p>}
      </form>

      <div className="mt-4 pt-3 border-t text-xs text-gray-600 space-y-1">
        <div>Demo accounts:</div>
        <div className="flex gap-2">
          <button
            type="button"
            className="underline text-blue-600"
            onClick={() => {
              setMode('login');
              setEmail('operator@agripilot.local');
              setPassword('operator123');
            }}
          >
            Operator
          </button>
          <button
            type="button"
            className="underline text-blue-600"
            onClick={() => {
              setMode('login');
              setEmail('viewer@agripilot.local');
              setPassword('viewer123');
            }}
          >
            Viewer
          </button>
        </div>
        <button
          type="button"
          className="text-blue-600 underline mt-2 block"
          onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
        >
          {mode === 'login'
            ? 'Need an account? Register'
            : 'Already have an account? Sign In'}
        </button>
      </div>
    </div>
  );
};

export default LoginPanel;
