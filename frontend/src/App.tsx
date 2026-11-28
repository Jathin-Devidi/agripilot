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

  return (
    <>
      {/* Global nav + hero (always visible) */}
      <HeroSection
        userEmail={user?.email}
        userRole={user?.role}
        onLogout={handleLogout}
      />

      {/* Animated marquee + five-agent cards */}
      <AgentsSection />

      {/* Dashboard anchor */}
      <section id="dash" style={{ background: 'var(--bg)', minHeight: '60vh', paddingBottom: 80 }}>
        <div className="wrap" style={{ paddingTop: 60 }}>
          {/* Language switch always visible */}
          <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'flex-end' }}>
            <LanguageSwitch />
          </div>

          {!token || !user ? (
            <div style={{ maxWidth: 480, margin: '0 auto' }}>
              <h2 style={{ marginBottom: 16 }}>Sign in to start a mission</h2>
              <p style={{ color: 'var(--muted)', marginBottom: 24, fontSize: 14 }}>
                Use a demo account below or register a new one.
              </p>
              <LoginPanel onAuthenticated={handleAuthenticated} />
            </div>
          ) : (
            <DashboardSection token={token} user={user} onLogout={handleLogout} />
          )}
        </div>
      </section>

      <FooterSection />
    </>
  );
}

export default App;
