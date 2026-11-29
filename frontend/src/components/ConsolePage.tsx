import React from 'react';
import DashboardSection from './DashboardSection';
import LanguageSwitch from './LanguageSwitch';
import { AuthUser } from './LoginPanel';

interface ConsolePageProps {
  token: string | null;
  user: AuthUser | null;
  onLogout: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onBackToHome: () => void;
  onNavigateDashboard?: () => void;
  initialPrompt?: string;
}

const ConsolePage: React.FC<ConsolePageProps> = ({
  token,
  user,
  onLogout,
  onOpenAuth,
  onBackToHome,
  onNavigateDashboard,
  initialPrompt,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#edf7ef] text-[#0c2918] relative selection:bg-[#22c55e] selection:text-white">
      {/* ── Ambient Glow Orbs for Glassmorphic Depth ─────────────────── */}
      <div className="ambient-orb orb-1 opacity-35" aria-hidden="true" />
      <div className="ambient-orb orb-2 opacity-40" aria-hidden="true" />

      {/* ── Dedicated Console Header Bar ──────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-[#f2fdf5]/85 backdrop-blur-xl border-b border-[#16a34a]/20 px-4 sm:px-8 py-3.5 shadow-sm">
        <div className="max-w-[1500px] mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Left: Home Navigation & Logo */}
          <div className="flex items-center gap-4">
            <button
              onClick={onBackToHome}
              className="glass-pill text-xs py-1.5 px-3.5 hover:border-[#16a34a]/60 hover:text-[#0c2918] transition-all cursor-pointer font-medium flex items-center gap-2"
              title="Return to AgriPilot Landing Page"
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 19l-7-7 7-7"/>
              </svg>
              <span>Back to Home</span>
            </button>

            {onNavigateDashboard && (
              <button
                onClick={onNavigateDashboard}
                className="glass-pill text-xs py-1.5 px-3.5 hover:border-[#16a34a]/60 hover:text-[#0c2918] transition-all cursor-pointer font-medium flex items-center gap-2"
                title="Go to Dashboard"
              >
                <span>📊</span>
                <span>Dashboard</span>
              </button>
            )}

            <div className="h-5 w-px bg-[#16a34a]/20 hidden sm:block" />

            <div className="flex items-center gap-2.5">
              <img
                src="/logo.png"
                alt="AgriPilot"
                className="h-9 w-auto object-contain"
              />
              <span className="text-[#15803d] text-xs font-mono font-semibold uppercase tracking-wider px-2 py-0.5 rounded bg-[#16a34a]/10 border border-[#16a34a]/30">
                Console
              </span>
            </div>
          </div>

          {/* Center: Real-Time System Status Tag */}
          <div className="hidden lg:flex items-center gap-3 text-xs font-mono">
            <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-600/30 text-[#15803d] font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-ping" />
              SITL MAVLink Ready
            </span>
            <span className="text-[#3d664c]/50">•</span>
            <span className="text-[#3d664c]">GPS: <strong className="text-[#0c2918]">RTK Fixed</strong></span>
            <span className="text-[#3d664c]/50">•</span>
            <span className="text-[#3d664c]">Geofence: <strong className="text-[#15803d]">Armed (25.0 Ha)</strong></span>
          </div>

          {/* Right: Language & User Profile / Logout */}
          <div className="flex items-center gap-3">
            <LanguageSwitch />

            {user ? (
              <div className="flex items-center gap-2">
                <div className="glass-pill text-xs py-1.5 px-3">
                  <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
                  <span className="text-[#0c2918] max-w-[130px] truncate">{user.email}</span>
                  <span className="text-[#15803d] font-bold uppercase ml-1">{user.role}</span>
                </div>
                <button
                  onClick={onLogout}
                  className="btn ghost text-xs py-1.5 px-3"
                  style={{ borderRadius: 9999 }}
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="btn ghost text-xs py-1.5 px-4 font-semibold"
                  style={{ borderRadius: 9999 }}
                >
                  Sign In
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="btn text-xs py-1.5 px-4"
                  style={{ borderRadius: 9999 }}
                >
                  Demo Login
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── Main Console Body ─────────────────────────────────────────── */}
      <main className="flex-1 max-w-[1500px] w-full mx-auto px-4 sm:px-8 py-8 relative z-10">
        {!token || !user ? (
          <div className="max-w-2xl mx-auto my-16 text-center">
            <div className="glass-panel p-8 sm:p-14 relative overflow-hidden border border-[#16a34a]/25">
              <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-[#16a34a]/10 border border-[#16a34a]/30 flex items-center justify-center text-4xl shadow-lg shadow-[#16a34a]/10">
                🔒
              </div>
              <h2 className="text-3xl font-extrabold text-[#0c2918] mb-3 tracking-tight">
                Mission Control Console Locked
              </h2>
              <p className="text-sm sm:text-base text-[#3d664c] max-w-lg mx-auto mb-8 leading-relaxed">
                To generate autonomous boustrophedon flight paths, export QGroundControl waypoints, and review real-time NDVI sensor heatmaps, please sign in or choose an instant demo role.
              </p>
              
              <div className="flex flex-wrap items-center justify-center gap-3 mb-8">
                <button
                  onClick={() => onOpenAuth('login')}
                  className="btn py-3 px-8 text-sm font-semibold"
                >
                  Sign In to Console
                </button>
                <button
                  onClick={() => onOpenAuth('register')}
                  className="btn ghost py-3 px-6 text-sm font-semibold hover:border-[#16a34a]/60"
                >
                  1-Click Demo Login
                </button>
              </div>

              <div className="pt-6 border-t border-[#16a34a]/15 flex items-center justify-center">
                <button
                  onClick={onBackToHome}
                  className="text-xs text-[#3d664c] hover:text-[#16a34a] transition-colors inline-flex items-center gap-1.5 font-medium"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M19 12H5M12 19l-7-7 7-7"/>
                  </svg>
                  Return to AgriPilot Landing Page
                </button>
              </div>
            </div>
          </div>
        ) : (
          <DashboardSection
            token={token}
            user={user}
            onLogout={onLogout}
            initialPrompt={initialPrompt}
          />
        )}
      </main>

      {/* ── Minimalist Console Footer ─────────────────────────────────── */}
      <footer className="border-t border-[#16a34a]/15 py-4 px-6 text-center text-xs text-[#3d664c] font-mono bg-white/40 backdrop-blur-md">
        AgriPilot Autonomous Mission Console • MAVLink 2.0 / QGC WPL 110 Compliant • DGCA Green Zone Safety Locked
      </footer>
    </div>
  );
};

export default ConsolePage;
