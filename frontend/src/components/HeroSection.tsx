import React, { useEffect, useState } from 'react';

interface HeroSectionProps {
  userEmail?: string;
  userRole?: string;
  onLogout?: () => void;
  onSelectPrompt?: (prompt: string) => void;
}

const SAMPLE_PROMPTS = [
  "Survey north field for early drought stress at 40m",
  "Scan 20-acre paddy parcel for pest infestation",
  "Full coverage NDVI survey with 70% overlap"
];

const HeroSection: React.FC<HeroSectionProps> = ({ userEmail, userRole, onLogout, onSelectPrompt }) => {
  const [alt, setAlt] = useState('42.4');
  const [bat, setBat] = useState(86);
  const [speed, setSpeed] = useState('5.1');

  useEffect(() => {
    let t = 0;
    const timer = setInterval(() => {
      t += 1;
      setAlt((42 + Math.sin(t / 2.5) * 1.8).toFixed(1));
      setSpeed((5.0 + Math.cos(t / 3) * 0.4).toFixed(1));
      if (t % 20 === 0) {
        setBat((prev) => (prev > 20 ? prev - 1 : prev));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      {/* ── Ambient Glowing Orbs for Glassmorphism ─────────────────────── */}
      <div className="ambient-orb orb-1" aria-hidden="true" />
      <div className="ambient-orb orb-2" aria-hidden="true" />
      <div className="ambient-orb orb-3" aria-hidden="true" />

      {/* ── Floating Frosted Glass Navigation Bar ─────────────────────── */}
      <nav className="gnav" role="navigation">
        <a className="glogo" href="#top">
          <div className="glogo-icon">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#051a0d" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M19.07 4.93L4.93 19.07"/>
            </svg>
          </div>
          <span>agripilot</span>
        </a>

        <div className="gl">
          <a href="#visualizer">Aerial Vision</a>
          <a href="#how">AI Agents</a>
          <a href="#dash">Mission Control</a>
        </div>

        <div className="flex items-center gap-3">
          {userEmail ? (
            <div className="flex items-center gap-2">
              <span className="glass-pill text-xs py-1.5 px-3">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-white/90">{userEmail}</span>
                <span className="text-[#c6f432] font-bold uppercase ml-1">{userRole}</span>
              </span>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="btn ghost text-xs py-1.5 px-3"
                  style={{ borderRadius: 9999 }}
                >
                  Logout
                </button>
              )}
            </div>
          ) : (
            <a className="wbtn" href="#dash">
              Launch Console
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </a>
          )}
        </div>
      </nav>

      {/* ── Main Glassmorphism Hero Container ─────────────────────────── */}
      <header className="hero-glass" id="top">
        <div className="hero-grid-bg" />

        <div className="wrap relative z-10">
          <div className="max-w-3xl mx-auto text-center mb-10">
            {/* Pill Badge */}
            <div className="inline-flex mb-6">
              <span className="glass-pill glass-pill-lime">
                <span className="w-2 h-2 rounded-full bg-[#c6f432] animate-ping" />
                Autonomous Precision Agriculture • 5 AI Agents
              </span>
            </div>

            {/* Headline with Glass Aesthetic */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.05] mb-6 text-white">
              Next-Gen Aerial Drone <br />
              <span className="bg-gradient-to-r from-white via-[#c6f432] to-[#10b981] bg-clip-text text-transparent">
                Intelligence for Crops
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-xl text-[#95af9c] max-w-2xl mx-auto leading-relaxed mb-8">
              Type one command in plain English, Telugu, or Hindi. Autonomous agents coordinate 
              flight paths, safety geofencing, real-time multispectral stress detection, and agronomic care.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
              <a href="#dash" className="btn text-base py-3.5 px-7">
                Start a Drone Mission
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </a>
              <a href="#how" className="btn ghost text-base py-3.5 px-6">
                Explore 5 Agents
              </a>
            </div>

            {/* Sample Prompts */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <span className="text-xs text-[#95af9c]/80 mr-1">Quick prompts:</span>
              {SAMPLE_PROMPTS.map((prompt, i) => (
                <a
                  key={i}
                  href="#dash"
                  onClick={() => onSelectPrompt?.(prompt)}
                  className="glass-pill text-xs py-1 px-3 hover:border-[#c6f432]/60 hover:text-white transition-all cursor-pointer"
                >
                  "{prompt}"
                </a>
              ))}
            </div>
          </div>

          {/* ── Interactive Drone Scanning Visualizer (Matches User Image 1) ── */}
          <div id="visualizer" className="drone-stage">
            {/* 3D Ground Mesh */}
            <div className="scan-ground">
              <div className="ground-plane" />
            </div>

            {/* Holographic Projection Frustum Cone */}
            <div className="scan-beam" />

            {/* Sweeping Laser Scanner */}
            <div className="sweep-line" />

            {/* NDVI Heatmap Grid on Ground */}
            <div className="heatmap-overlay">
              {/* Row 1 */}
              <div className="hm-cell bg-[#3be06c]/70" />
              <div className="hm-cell bg-[#3be06c]/70" />
              <div className="hm-cell bg-[#3be06c]/80" />
              <div className="hm-cell bg-[#ffb02e]/80" />
              <div className="hm-cell bg-[#ffb02e]/70" />
              <div className="hm-cell bg-[#3be06c]/70" />
              {/* Row 2 */}
              <div className="hm-cell bg-[#3be06c]/80" />
              <div className="hm-cell bg-[#ff3b2f]/90 animate-pulse" />
              <div className="hm-cell bg-[#ff3b2f]/90 animate-pulse" />
              <div className="hm-cell bg-[#ffb02e]/80" />
              <div className="hm-cell bg-[#3be06c]/80" />
              <div className="hm-cell bg-[#3be06c]/80" />
              {/* Row 3 */}
              <div className="hm-cell bg-[#3be06c]/70" />
              <div className="hm-cell bg-[#ffb02e]/70" />
              <div className="hm-cell bg-[#3be06c]/80" />
              <div className="hm-cell bg-[#3be06c]/80" />
              <div className="hm-cell bg-[#3be06c]/80" />
              <div className="hm-cell bg-[#3be06c]/70" />
              {/* Row 4 */}
              <div className="hm-cell bg-[#3be06c]/70" />
              <div className="hm-cell bg-[#3be06c]/80" />
              <div className="hm-cell bg-[#ffb02e]/70" />
              <div className="hm-cell bg-[#ff3b2f]/80" />
              <div className="hm-cell bg-[#3be06c]/80" />
              <div className="hm-cell bg-[#3be06c]/70" />
            </div>

            {/* Centered High-Tech Quadcopter Drone SVG */}
            <div className="drone-unit">
              <svg width="220" height="110" viewBox="0 0 220 110" role="img" aria-label="Survey Quadcopter">
                <defs>
                  <linearGradient id="droneBody" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#475569" />
                    <stop offset="50%" stopColor="#1e293b" />
                    <stop offset="100%" stopColor="#0f172a" />
                  </linearGradient>
                  <radialGradient id="rotorBlur">
                    <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.4" />
                    <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.1" />
                    <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
                  </radialGradient>
                </defs>

                {/* Drone Arms */}
                <path d="M40 35 L100 55 M180 35 L120 55" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
                <path d="M30 75 L95 62 M190 75 L125 62" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
                
                {/* Rotors with spinning animation */}
                <ellipse className="rotor-spin" cx="40" cy="30" rx="30" ry="6" fill="url(#rotorBlur)" />
                <ellipse className="rotor-spin" cx="180" cy="30" rx="30" ry="6" fill="url(#rotorBlur)" />
                <ellipse className="rotor-spin" cx="25" cy="75" rx="34" ry="7" fill="url(#rotorBlur)" />
                <ellipse className="rotor-spin" cx="195" cy="75" rx="34" ry="7" fill="url(#rotorBlur)" />

                {/* Motors */}
                <circle cx="40" cy="30" r="5" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
                <circle cx="180" cy="30" r="5" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
                <circle cx="25" cy="75" r="6" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />
                <circle cx="195" cy="75" r="6" fill="#0f172a" stroke="#64748b" strokeWidth="1.5" />

                {/* Landing Legs */}
                <path d="M85 70 L75 92 M135 70 L145 92" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
                <path d="M70 92 L80 92 M140 92 L150 92" stroke="#475569" strokeWidth="3" strokeLinecap="round" />

                {/* Central Aerodynamic Fuselage */}
                <path d="M80 48 Q110 32 140 48 L146 66 Q110 78 74 66 Z" fill="url(#droneBody)" stroke="#94a3b8" strokeWidth="1" />
                <path d="M92 45 Q110 38 128 45" stroke="#38bdf8" strokeWidth="1.5" fill="none" opacity="0.8" />

                {/* Gimbal 4K Multispectral Camera */}
                <circle cx="110" cy="76" r="9" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.5" />
                <circle cx="110" cy="76" r="4.5" fill="#0284c7" />
                <circle cx="108" cy="74" r="1.5" fill="#ffffff" />

                {/* Status Navigation LEDs */}
                <circle cx="70" cy="62" r="2.5" fill="#ef4444" className="animate-ping" />
                <circle cx="150" cy="62" r="2.5" fill="#22c55e" className="animate-ping" />
              </svg>
            </div>

            {/* Floating Glass HUD Widget 1 (Telemetry) */}
            <div className="absolute left-4 top-4 glass-panel py-2 px-3.5 flex items-center gap-3 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-[#c6f432]">
                <span className="w-2 h-2 rounded-full bg-[#c6f432] animate-pulse" />
                MAVLINK LIVE
              </span>
              <span className="text-white/40">|</span>
              <span className="text-white/80">ALT <strong className="text-white">{alt}m</strong></span>
              <span className="text-white/80">SPD <strong className="text-white">{speed}m/s</strong></span>
              <span className="text-white/80">BAT <strong className="text-[#3be06c]">{bat}%</strong></span>
            </div>

            {/* Floating Glass HUD Widget 2 (NDVI Stress Indicator) */}
            <div className="absolute right-4 bottom-4 glass-panel py-2.5 px-4 flex items-center gap-3 text-xs">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold">
                ExG
              </div>
              <div>
                <div className="font-semibold text-white">Zone 2A Stress Detected</div>
                <div className="text-[#95af9c] text-[11px]">NDVI 0.34 · Water deficit alert</div>
              </div>
            </div>

            {/* Floating Glass HUD Widget 3 (Survey Coverage) */}
            <div className="absolute left-4 bottom-4 glass-panel py-2 px-3.5 hidden sm:flex items-center gap-2 text-xs">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
              </svg>
              <span className="text-white/90">Deterministic Geofence: <strong>Locked</strong></span>
            </div>
          </div>

          {/* ── Metric Glass Counter Cards ──────────────────────────────── */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <div className="stat-glass-card">
              <div className="stat-num">99.8%</div>
              <div className="text-xs uppercase tracking-wider text-[#95af9c] font-semibold">Safety Assurance</div>
              <div className="text-[11px] text-[#95af9c]/70 mt-1">Deterministic code checks</div>
            </div>
            <div className="stat-glass-card">
              <div className="stat-num">4× Faster</div>
              <div className="text-xs uppercase tracking-wider text-[#95af9c] font-semibold">Field Surveying</div>
              <div className="text-[11px] text-[#95af9c]/70 mt-1">Autonomous boustrophedon</div>
            </div>
            <div className="stat-glass-card">
              <div className="stat-num">3 Dialects</div>
              <div className="text-xs uppercase tracking-wider text-[#95af9c] font-semibold">Multilingual Care</div>
              <div className="text-[11px] text-[#95af9c]/70 mt-1">English, Telugu, Hindi</div>
            </div>
            <div className="stat-glass-card">
              <div className="stat-num">0 API Keys</div>
              <div className="text-xs uppercase tracking-wider text-[#95af9c] font-semibold">Replay Mode</div>
              <div className="text-[11px] text-[#95af9c]/70 mt-1">Runs offline with SITL</div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default HeroSection;
