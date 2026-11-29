import React, { useState, useEffect, useRef, useCallback } from 'react';
import API_BASE from '../api';

export interface AuthUser {
  id: string;
  email: string;
  role: 'admin' | 'operator' | 'viewer';
  name?: string;
}

interface LoginPanelProps {
  isOpen?: boolean;
  onClose?: () => void;
  onAuthenticated: (token: string, user: AuthUser) => void;
  initialMode?: 'login' | 'register';
}

type AuthStep = 'identify' | 'password' | 'register';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: 'outline' | 'filled_blue' | 'filled_black';
              size?: 'large' | 'medium' | 'small';
              width?: number;
              text?: 'signin_with' | 'signup_with' | 'continue_with' | 'signin';
              shape?: 'rectangular' | 'pill' | 'circle' | 'square';
            }
          ) => void;
        };
        oauth2?: {
          initTokenClient: (config: {
            client_id: string;
            scope: string;
            callback: (response: { access_token?: string; error?: string }) => void;
          }) => {
            requestAccessToken: (overrideConfig?: { prompt?: string }) => void;
          };
        };
      };
    };
  }
}

const ENV_GOOGLE_CLIENT_ID: string =
  (import.meta as any).env?.VITE_GOOGLE_CLIENT_ID || '';

const DEMO_ACCOUNTS = [
  { label: 'Operator (Plan & Fly)', email: 'operator@agripilot.local', password: 'operator123', role: 'operator' },
  { label: 'Viewer (Read-Only)', email: 'viewer@agripilot.local', password: 'viewer123', role: 'viewer' },
  { label: 'Admin (Full Access)', email: 'admin@agripilot.local', password: 'admin123', role: 'admin' },
];

async function safeJson(resp: Response): Promise<any> {
  const contentType = resp.headers.get('content-type') || '';
  const text = await resp.text();
  if (!text) return {};
  if (contentType.includes('text/html') || text.trim().startsWith('<')) {
    return { __spaHtmlFallback: true };
  }
  try {
    return JSON.parse(text);
  } catch {
    return { detail: text };
  }
}

function isBackendUnavailable(resp: Response, data: any): boolean {
  if (data?.__spaHtmlFallback) return true;
  if (resp.status === 404 || resp.status === 405) return true;
  return resp.status >= 500 && !data?.detail;
}

function decodeJwtPayload(jwt: string): { email?: string; name?: string } | null {
  try {
    const part = jwt.split('.')[1];
    if (!part) return null;
    const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(b64)
        .split('')
        .map((c) => `%${(`00${c.charCodeAt(0).toString(16)}`).slice(-2)}`)
        .join('')
    );
    return JSON.parse(json);
  } catch {
    return null;
  }
}

function buildOfflineUser(email: string, role: 'admin' | 'operator' | 'viewer' = 'operator', name?: string): AuthUser {
  const clean = email.trim().toLowerCase();
  const resolvedRole: 'admin' | 'operator' | 'viewer' =
    clean.startsWith('admin@') ? 'admin' : clean.startsWith('viewer@') ? 'viewer' : role;
  return {
    id: `offline-${Date.now()}`,
    email: clean,
    role: resolvedRole,
    name: name || clean.split('@')[0],
  };
}

const LoginPanel: React.FC<LoginPanelProps> = ({
  isOpen = true,
  onClose,
  onAuthenticated,
  initialMode = 'login',
}) => {
  const [step, setStep] = useState<AuthStep>(initialMode === 'register' ? 'register' : 'identify');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [keepSignedIn, setKeepSignedIn] = useState(true);
  const [role, setRole] = useState<'operator' | 'viewer'>('operator');
  const [showHelp, setShowHelp] = useState(false);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleClientId, setGoogleClientId] = useState<string>(ENV_GOOGLE_CLIENT_ID);
  const [gsiReady, setGsiReady] = useState(false);
  const [showGoogleEmailInput, setShowGoogleEmailInput] = useState(false);
  const [googleDemoEmail, setGoogleDemoEmail] = useState('farmer@gmail.com');
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const googleBtnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setStep(initialMode === 'register' ? 'register' : 'identify');
      setError(null);
      setInfoMsg(null);
    }
  }, [initialMode, isOpen]);

  // Discover Google OAuth 2.0 Client ID from backend if not set in VITE_GOOGLE_CLIENT_ID
  useEffect(() => {
    if (!isOpen || ENV_GOOGLE_CLIENT_ID) return;
    let cancelled = false;
    fetch(`${API_BASE}/auth/google/config`)
      .then((res) => (res.ok ? safeJson(res) : null))
      .then((data) => {
        if (!cancelled && data?.enabled && data?.client_id) {
          setGoogleClientId(data.client_id);
        }
      })
      .catch(() => {
        // Ignore if backend is offline
      });
    return () => {
      cancelled = true;
    };
  }, [isOpen]);

  const handleGooglePayload = useCallback(
    async (payload: { credential?: string; access_token?: string; email?: string }) => {
      setGoogleLoading(true);
      setError(null);
      const decoded = payload.credential ? decodeJwtPayload(payload.credential) : null;
      const fallbackEmail = payload.email || decoded?.email;
      const fallbackName = decoded?.name;

      try {
        const resp = await fetch(`${API_BASE}/auth/google`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...payload, role }),
        });
        const data = await safeJson(resp);
        if (!resp.ok || isBackendUnavailable(resp, data)) {
          if (isBackendUnavailable(resp, data) && fallbackEmail) {
            onAuthenticated('offline-replay-token', buildOfflineUser(fallbackEmail, role, fallbackName));
            onClose?.();
            return;
          }
          throw new Error(data.detail || `Google authentication failed (HTTP ${resp.status}).`);
        }
        if (!data.access_token || !data.user) {
          throw new Error('Unexpected response from authentication server.');
        }
        onAuthenticated(data.access_token, data.user);
        onClose?.();
      } catch (err: unknown) {
        if (err instanceof TypeError && fallbackEmail) {
          onAuthenticated('offline-replay-token', buildOfflineUser(fallbackEmail, role, fallbackName));
          onClose?.();
          return;
        }
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to reach authentication server.'
        );
      } finally {
        setGoogleLoading(false);
      }
    },
    [onAuthenticated, onClose, role]
  );

  // Initialize official Google Identity Services button (with async script load polling)
  useEffect(() => {
    if (!isOpen || !googleClientId || step !== 'identify') {
      setGsiReady(false);
      return;
    }

    let attempts = 0;
    const initGsi = () => {
      const gsi = window.google?.accounts?.id;
      if (!gsi || !googleBtnRef.current) return false;

      gsi.initialize({
        client_id: googleClientId,
        callback: (response) => {
          if (response?.credential) {
            handleGooglePayload({ credential: response.credential });
          }
        },
      });

      googleBtnRef.current.innerHTML = '';
      gsi.renderButton(googleBtnRef.current, {
        theme: 'outline',
        size: 'large',
        shape: 'rectangular',
        text: 'continue_with',
        width: 340,
      });
      setGsiReady(true);
      return true;
    };

    if (initGsi()) return;

    const timer = window.setInterval(() => {
      attempts += 1;
      if (initGsi() || attempts >= 30) {
        window.clearInterval(timer);
      }
    }, 150);

    return () => window.clearInterval(timer);
  }, [isOpen, googleClientId, step, handleGooglePayload]);

  const handleGoogleOAuth2Popup = () => {
    if (googleClientId && window.google?.accounts?.oauth2) {
      setError(null);
      const tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: googleClientId,
        scope: 'openid email profile',
        callback: (resp) => {
          if (resp.error) {
            setError(`Google OAuth error: ${resp.error}`);
            return;
          }
          if (resp.access_token) {
            handleGooglePayload({ access_token: resp.access_token });
          }
        },
      });
      tokenClient.requestAccessToken({ prompt: 'select_account' });
      return;
    }
    setShowGoogleEmailInput((prev) => !prev);
  };

  if (!isOpen) return null;

  // Amazon Step 1: Enter email -> check if account exists -> go to Password or Create Account
  const handleContinueEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = email.trim().toLowerCase();
    if (!cleaned || !cleaned.includes('@')) {
      setError('Enter a valid email address.');
      return;
    }
    setLoading(true);
    setError(null);
    setInfoMsg(null);
    try {
      const resp = await fetch(`${API_BASE}/auth/check-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleaned }),
      });
      const data = await safeJson(resp);
      if (!resp.ok || isBackendUnavailable(resp, data)) {
        const isKnownDemo = DEMO_ACCOUNTS.some((a) => a.email === cleaned);
        setEmail(cleaned);
        setStep(isKnownDemo ? 'password' : 'register');
        return;
      }
      setEmail(cleaned);
      if (data.exists) {
        setStep('password');
      } else {
        setInfoMsg('No account found for this email. Complete registration below.');
        setStep('register');
      }
    } catch {
      // Fallback to password step if backend check-email is unreachable
      setEmail(cleaned);
      setStep('password');
    } finally {
      setLoading(false);
    }
  };

  // Amazon Step 2a: Sign in with Password
  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) {
      setError('Enter your password.');
      return;
    }
    setLoading(true);
    setError(null);
    const cleaned = email.trim().toLowerCase();
    try {
      const resp = await fetch(`${API_BASE}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleaned, password }),
      });
      const data = await safeJson(resp);
      if (!resp.ok || isBackendUnavailable(resp, data)) {
        if (isBackendUnavailable(resp, data)) {
          onAuthenticated('offline-replay-token', buildOfflineUser(cleaned, role));
          onClose?.();
          return;
        }
        throw new Error(data.detail || `Sign-in failed (HTTP ${resp.status}).`);
      }
      if (!data.access_token || !data.user) {
        throw new Error('Authentication server did not return a valid session token.');
      }
      onAuthenticated(data.access_token, data.user);
      onClose?.();
    } catch (err: unknown) {
      if (err instanceof TypeError) {
        onAuthenticated('offline-replay-token', buildOfflineUser(cleaned, role));
        onClose?.();
        return;
      }
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach authentication server. Ensure backend is running on port 8001.'
      );
    } finally {
      setLoading(false);
    }
  };

  // Amazon Step 2b: Create Account
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('Passwords must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    setError(null);
    const cleaned = email.trim().toLowerCase();
    try {
      const resp = await fetch(`${API_BASE}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim() || undefined,
          email: cleaned,
          password,
          role,
        }),
      });
      const data = await safeJson(resp);
      if (!resp.ok || isBackendUnavailable(resp, data)) {
        if (isBackendUnavailable(resp, data)) {
          onAuthenticated('offline-replay-token', buildOfflineUser(cleaned, role, name.trim() || undefined));
          onClose?.();
          return;
        }
        throw new Error(data.detail || `Registration failed (HTTP ${resp.status}).`);
      }
      if (!data.access_token || !data.user) {
        throw new Error('Authentication server did not return a valid session token.');
      }
      onAuthenticated(data.access_token, data.user);
      onClose?.();
    } catch (err: unknown) {
      if (err instanceof TypeError) {
        onAuthenticated('offline-replay-token', buildOfflineUser(cleaned, role, name.trim() || undefined));
        onClose?.();
        return;
      }
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to reach authentication server. Ensure backend is running on port 8001.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleDemoQuickSignIn = (acc: typeof DEMO_ACCOUNTS[0]) => {
    setEmail(acc.email);
    setPassword(acc.password);
    setError(null);
    setStep('password');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-emerald-950/40 backdrop-blur-md animate-fadeIn"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div className="w-full max-w-[400px] max-h-[94vh] overflow-y-auto rounded-2xl bg-[#f4fbf6] border border-[#16a34a]/25 shadow-2xl p-6 sm:p-7 relative">
        {/* Close Button */}
        {onClose && (
          <button
            onClick={onClose}
            aria-label="Close"
            className="absolute top-3.5 right-3.5 w-7 h-7 rounded-full bg-white hover:bg-emerald-100 border border-[#16a34a]/20 text-[#0c2918] flex items-center justify-center transition-colors text-xs"
          >
            ✕
          </button>
        )}

        {/* Centered Brand Logo (Amazon-style top logo) */}
        <div className="flex justify-center mb-4">
          <img
            src="/logo.png"
            alt="AgriPilot"
            className="h-10 w-auto object-contain"
          />
        </div>

        {/* Main White Card Container */}
        <div className="bg-white rounded-xl border border-[#16a34a]/20 p-5 shadow-sm">
          {/* Error Banner (Amazon-style red alert box) */}
          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-400 text-red-800 text-xs flex items-start gap-2">
              <span className="text-red-600 font-bold text-sm leading-none">!</span>
              <div>
                <div className="font-bold">There was a problem</div>
                <div>{error}</div>
              </div>
            </div>
          )}

          {infoMsg && !error && (
            <div className="mb-4 p-2.5 rounded-lg bg-emerald-50 border border-[#16a34a]/30 text-[#14532d] text-xs">
              {infoMsg}
            </div>
          )}

          {/* ━━━ STEP 1: IDENTIFY (Email or Google) ━━━━━━━━━━━━━━━━━━━━━━ */}
          {step === 'identify' && (
            <>
              <h2 className="text-xl font-bold text-[#0c2918] mb-3.5">
                Sign in or create account
              </h2>

              <form onSubmit={handleContinueEmail} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#0c2918] mb-1">
                    Enter email
                  </label>
                  <input
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-white border border-gray-300 focus:border-[#16a34a] focus:ring-2 focus:ring-[#16a34a]/25 rounded-lg px-3 py-2 text-sm text-[#0c2918] outline-none transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
                >
                  {loading ? 'Checking…' : 'Continue'}
                </button>
              </form>

              <p className="text-[11px] text-[#3d664c] mt-3 leading-relaxed">
                By continuing, you agree to AgriPilot&apos;s{' '}
                <span className="text-[#15803d] underline cursor-pointer">Conditions of Use</span> and{' '}
                <span className="text-[#15803d] underline cursor-pointer">Privacy Notice</span>.
              </p>

              {/* Amazon-style "Need help?" collapsible */}
              <div className="mt-3.5 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setShowHelp((prev) => !prev)}
                  className="text-xs text-[#15803d] hover:underline flex items-center gap-1 font-medium"
                >
                  <span>{showHelp ? '▾' : '▸'}</span>
                  <span>Need help?</span>
                </button>

                {showHelp && (
                  <div className="mt-2.5 space-y-2 text-xs">
                    <div className="text-[11px] font-semibold text-[#3d664c] uppercase tracking-wider">
                      Quick Demo Accounts:
                    </div>
                    {DEMO_ACCOUNTS.map((acc) => (
                      <button
                        key={acc.role}
                        type="button"
                        onClick={() => handleDemoQuickSignIn(acc)}
                        className="w-full text-left px-2.5 py-1.5 rounded-md bg-[#f4fbf6] hover:bg-[#dcfce7] border border-[#16a34a]/20 text-[11px] text-[#0c2918] flex items-center justify-between"
                      >
                        <span>{acc.label}</span>
                        <span className="font-mono text-[#15803d] font-semibold">Use →</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Google OAuth 2.0 */}
              <div className="relative flex items-center my-4">
                <div className="flex-grow border-t border-gray-200" />
                <span className="flex-shrink mx-2.5 text-[11px] text-gray-500">or</span>
                <div className="flex-grow border-t border-gray-200" />
              </div>

              {googleClientId ? (
                <div className="space-y-2">
                  <div ref={googleBtnRef} className="flex justify-center min-h-[40px]" />
                  {!gsiReady && (
                    <button
                      type="button"
                      disabled={googleLoading}
                      onClick={handleGoogleOAuth2Popup}
                      className="w-full flex items-center justify-center gap-2.5 py-2 px-3 rounded-lg bg-white hover:bg-gray-50 border border-gray-300 text-xs font-semibold text-[#0c2918] transition-all"
                    >
                      <GoogleIcon />
                      <span>{googleLoading ? 'Connecting Google…' : 'Continue with Google'}</span>
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={googleLoading}
                    onClick={handleGoogleOAuth2Popup}
                    className="w-full flex items-center justify-center gap-2.5 py-2 px-3 rounded-lg bg-white hover:bg-gray-50 border border-gray-300 text-xs font-semibold text-[#0c2918] transition-all"
                  >
                    <GoogleIcon />
                    <span>{googleLoading ? 'Connecting Google…' : 'Continue with Google'}</span>
                  </button>

                  {showGoogleEmailInput && (
                    <div className="p-2.5 rounded-lg bg-[#f4fbf6] border border-[#16a34a]/25 space-y-2">
                      <div className="flex gap-1.5">
                        <input
                          type="email"
                          value={googleDemoEmail}
                          onChange={(e) => setGoogleDemoEmail(e.target.value)}
                          placeholder="yourname@gmail.com"
                          className="flex-1 bg-white border border-gray-300 focus:border-[#16a34a] rounded-md px-2.5 py-1 text-xs text-[#0c2918] outline-none"
                        />
                        <button
                          type="button"
                          disabled={googleLoading || !googleDemoEmail.includes('@')}
                          onClick={() => handleGooglePayload({ email: googleDemoEmail })}
                          className="px-3 py-1 rounded-md bg-[#16a34a] text-white text-xs font-semibold hover:bg-[#15803d]"
                        >
                          Go
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* ━━━ STEP 2A: PASSWORD (Amazon-style Sign In) ━━━━━━━━━━━━━━━━━ */}
          {step === 'password' && (
            <>
              <h2 className="text-xl font-bold text-[#0c2918] mb-2">Sign in</h2>

              <div className="flex items-center justify-between text-xs mb-4 bg-[#f4fbf6] px-2.5 py-1.5 rounded-md border border-[#16a34a]/15">
                <span className="text-[#0c2918] font-medium truncate">{email}</span>
                <button
                  type="button"
                  onClick={() => {
                    setStep('identify');
                    setPassword('');
                    setError(null);
                  }}
                  className="text-[#15803d] hover:underline font-semibold ml-2 flex-shrink-0"
                >
                  Change
                </button>
              </div>

              <form onSubmit={handleSignIn} className="space-y-3.5">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-[#0c2918]">Password</label>
                    <button
                      type="button"
                      onClick={() => setInfoMsg('For demo accounts use operator123, viewer123, or admin123.')}
                      className="text-[11px] text-[#15803d] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    type="password"
                    required
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full bg-white border border-gray-300 focus:border-[#16a34a] focus:ring-2 focus:ring-[#16a34a]/25 rounded-lg px-3 py-2 text-sm text-[#0c2918] outline-none transition-all"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer"
                >
                  {loading ? 'Signing in…' : 'Sign in'}
                </button>

                <label className="flex items-center gap-2 text-xs text-[#0c2918] cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={keepSignedIn}
                    onChange={(e) => setKeepSignedIn(e.target.checked)}
                    className="rounded border-gray-300 text-[#16a34a] focus:ring-[#16a34a]"
                  />
                  <span>Keep me signed in.</span>
                </label>
              </form>
            </>
          )}

          {/* ━━━ STEP 2B: CREATE ACCOUNT (Amazon-style Register) ━━━━━━━━━━ */}
          {step === 'register' && (
            <>
              <h2 className="text-xl font-bold text-[#0c2918] mb-3.5">Create account</h2>

              <form onSubmit={handleRegister} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-[#0c2918] mb-1">
                    Your name
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="First and last name"
                    className="w-full bg-white border border-gray-300 focus:border-[#16a34a] focus:ring-2 focus:ring-[#16a34a]/25 rounded-lg px-3 py-2 text-sm text-[#0c2918] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0c2918] mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full bg-white border border-gray-300 focus:border-[#16a34a] focus:ring-2 focus:ring-[#16a34a]/25 rounded-lg px-3 py-2 text-sm text-[#0c2918] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0c2918] mb-1">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 6 characters"
                    className="w-full bg-white border border-gray-300 focus:border-[#16a34a] focus:ring-2 focus:ring-[#16a34a]/25 rounded-lg px-3 py-2 text-sm text-[#0c2918] outline-none"
                  />
                  <p className="text-[11px] text-[#3d664c] mt-1">
                    ⓘ Passwords must be at least 6 characters.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0c2918] mb-1">
                    Re-enter password
                  </label>
                  <input
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full bg-white border border-gray-300 focus:border-[#16a34a] focus:ring-2 focus:ring-[#16a34a]/25 rounded-lg px-3 py-2 text-sm text-[#0c2918] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#0c2918] mb-1">
                    Account role
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as 'operator' | 'viewer')}
                    className="w-full bg-white border border-gray-300 focus:border-[#16a34a] rounded-lg px-3 py-2 text-xs text-[#0c2918] outline-none"
                  >
                    <option value="operator">Operator (Can plan &amp; fly surveys)</option>
                    <option value="viewer">Viewer (Read-only farm monitor)</option>
                  </select>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-4 rounded-lg bg-[#16a34a] hover:bg-[#15803d] text-white font-semibold text-sm shadow-sm transition-colors cursor-pointer mt-1"
                >
                  {loading ? 'Creating account…' : 'Create your AgriPilot account'}
                </button>
              </form>

              <p className="text-[11px] text-[#3d664c] mt-3 pt-3 border-t border-gray-100">
                Already have an account?{' '}
                <button
                  type="button"
                  onClick={() => {
                    setStep('identify');
                    setError(null);
                    setInfoMsg(null);
                  }}
                  className="text-[#15803d] font-semibold hover:underline"
                >
                  Sign in ▸
                </button>
              </p>
            </>
          )}
        </div>

        {/* Bottom Amazon-style "New to AgriPilot?" CTA */}
        {step === 'identify' && (
          <div className="mt-4">
            <div className="relative flex items-center my-3">
              <div className="flex-grow border-t border-[#16a34a]/20" />
              <span className="flex-shrink mx-2.5 text-[11px] text-[#3d664c]">
                New to AgriPilot?
              </span>
              <div className="flex-grow border-t border-[#16a34a]/20" />
            </div>
            <button
              type="button"
              onClick={() => {
                setStep('register');
                setError(null);
                setInfoMsg(null);
              }}
              className="w-full py-2 px-4 rounded-lg bg-white hover:bg-emerald-50 border border-[#16a34a]/30 text-xs font-semibold text-[#0c2918] shadow-sm transition-colors"
            >
              Create your AgriPilot account
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const GoogleIcon: React.FC = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
    />
  </svg>
);

export default LoginPanel;
