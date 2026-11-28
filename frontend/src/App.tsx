import React, { useState } from 'react';
import HeroSection from './components/HeroSection';
import AgentsSection from './components/AgentsSection';
import DashboardSection from './components/DashboardSection';
import FooterSection from './components/FooterSection';
import LoginPanel, { AuthUser } from './components/LoginPanel';
import LanguageSwitch from './components/LanguageSwitch';

function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('agripilot_token'));
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem('agripilot_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [initialPrompt, setInitialPrompt] = useState<string>('');

  const handleAuthenticated = (newToken: string, newUser: AuthUser) => {
    localStorage.setItem('agripilot_token', newToken);
    localStorage.setItem('agripilot_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  };

  const handleLogout = () => {
    localStorage.removeItem('agripilot_token');
    localStorage.removeItem('agripilot_user');
    setToken(null);
    setUser(null);
  };

  const handleSelectPrompt = (prompt: string) => {
    setInitialPrompt(prompt);
  };

  return (
    <div className="relative min-h-screen text-[#eef8ee] selection:bg-[#c6f432] selection:text-[#040d08]">
      {/* ── Fixed Global Navigation + Glass Hero ─────────────────────── */}
      <HeroSection
        userEmail={user?.email}
        userRole={user?.role}
        onLogout={handleLogout}
        onSelectPrompt={handleSelectPrompt}
      />

      {/* ── 5 Coordinated Agents Glassmorphic Grid ───────────────────── */}
      <AgentsSection />

      {/* ── Mission Control Dashboard Section ────────────────────────── */}
      <section id="dash" className="py-20 relative">
        <div className="wrap">
          {/* Header Bar with Language Switch */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8 pb-4 border-b border-white/10">
            <div>
              <span className="glass-pill glass-pill-lime mb-2 text-xs">
                Real-Time Mission Control
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white">
                Autonomous Flight Console
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-[#95af9c]">Language:</span>
              <LanguageSwitch />
            </div>
          </div>

          {!token || !user ? (
            <div className="max-w-md mx-auto my-12">
              <div className="text-center mb-6">
                <span className="text-xs font-mono text-[#c6f432] tracking-wider uppercase">Authentication</span>
                <h3 className="text-xl font-bold text-white mt-1">Sign in to Pilot a Mission</h3>
                <p className="text-sm text-[#95af9c] mt-1">
                  Use one of the one-click demo credentials below to start surveying fields.
                </p>
              </div>
              <LoginPanel onAuthenticated={handleAuthenticated} />
            </div>
          ) : (
            <DashboardSection
              token={token}
              user={user}
              onLogout={handleLogout}
              initialPrompt={initialPrompt}
            />
          )}
        </div>
      </section>

      {/* ── Glass Footer ────────────────────────────────────────────── */}
      <FooterSection />
    </div>
  );
}

export default App;
