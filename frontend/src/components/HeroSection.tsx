import React, { useEffect, useState } from 'react';

interface HeroSectionProps {
  userEmail?: string;
  userRole?: string;
  onLogout?: () => void;
}

const HeroSection: React.FC<HeroSectionProps> = ({ userEmail, userRole, onLogout }) => {
  const [alt, setAlt] = useState('42.0');
  const [bat, setBat] = useState(78);

  useEffect(() => {
    let t = 0;
    const timer = setInterval(() => {
      t += 1;
      setAlt((42 + Math.sin(t / 3) * 1.5).toFixed(1));
      if (t % 25 === 0) {
        setBat((prev) => (prev > 30 ? prev - 1 : prev));
      }
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <nav className="gnav" role="navigation">
        <a className="glogo" href="#top">agripilot</a>
        <div className="gl">
          <a href="#how">How it works</a>
          <a href="#dash">Dashboard</a>
          <a href="#how">Safety</a>
        </div>
        <div className="flex items-center gap-3">
          {userEmail && (
            <span className="hidden md:inline-flex items-center gap-2 text-xs px-3 py-1 rounded-full border border-white/25 bg-black/30">
              <span>{userEmail}</span>
              <span className="text-[#c6f432] font-bold uppercase">{userRole}</span>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="ml-1 underline text-white/80 hover:text-white"
                >
                  Logout
                </button>
              )}
            </span>
          )}
          <a className="wbtn" href="#dash">
            {userEmail ? 'Open Dashboard' : 'Launch demo'}
          </a>
        </div>
      </nav>

      <header className="hero2" id="top">
        <div className="bg" />
        <div className="heat" />
        <div className="shade" />

        <div className="fly">
          <svg className="fp" viewBox="0 0 280 100" preserveAspectRatio="none" aria-hidden="true">
            <polygon
              points="72,0 208,0 272,100 8,100"
              fill="rgba(255,255,255,.10)"
              stroke="rgba(255,255,255,.75)"
              strokeWidth="1.2"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M140 40v20M130 50h20"
              stroke="rgba(255,255,255,.7)"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <i className="sh" />
          <div className="bank">
            <svg className="bob" viewBox="0 0 220 110" role="img" aria-label="Survey drone">
              <defs>
                <radialGradient id="pd">
                  <stop offset="0" stopColor="#dfe5ea" stopOpacity=".05" />
                  <stop offset=".6" stopColor="#aab3bb" stopOpacity=".38" />
                  <stop offset="1" stopColor="#aab3bb" stopOpacity="0" />
                </radialGradient>
                <linearGradient id="bd" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="#868c94" />
                  <stop offset=".45" stopColor="#3c4046" />
                  <stop offset="1" stopColor="#17191d" />
                </linearGradient>
                <radialGradient id="gm" cx=".35" cy=".3">
                  <stop offset="0" stopColor="#4a5058" />
                  <stop offset="1" stopColor="#0c0e10" />
                </radialGradient>
                <linearGradient id="mt" x1="0" x2="1">
                  <stop offset="0" stopColor="#4a4f56" />
                  <stop offset=".5" stopColor="#2a2d32" />
                  <stop offset="1" stopColor="#121417" />
                </linearGradient>
              </defs>
              <path d="M96 44L42 34M124 44L180 34" stroke="#15171a" strokeWidth="5" strokeLinecap="round" />
              <ellipse cx="40" cy="31" rx="9" ry="4" fill="#141619" />
              <ellipse cx="180" cy="31" rx="9" ry="4" fill="#141619" />
              <ellipse className="prop" cx="40" cy="27" rx="31" ry="4.5" fill="url(#pd)" />
              <ellipse className="prop" cx="180" cy="27" rx="31" ry="4.5" fill="url(#pd)" />
              <path d="M78 70L70 86M142 70L150 86" stroke="#1b1d21" strokeWidth="3" strokeLinecap="round" />
              <path d="M92 58L26 74M128 58L194 74" stroke="#202328" strokeWidth="8" strokeLinecap="round" />
              <path d="M92 55L28 70M128 55L192 70" stroke="rgba(255,255,255,.16)" strokeWidth="1.4" strokeLinecap="round" />
              <rect x="13" y="64" width="24" height="10" rx="3" fill="url(#mt)" />
              <rect x="183" y="64" width="24" height="10" rx="3" fill="url(#mt)" />
              <ellipse cx="25" cy="64" rx="12" ry="4.5" fill="#3a3e44" />
              <ellipse cx="195" cy="64" rx="12" ry="4.5" fill="#3a3e44" />
              <ellipse className="prop" cx="25" cy="59" rx="44" ry="6.5" fill="url(#pd)" />
              <ellipse className="prop" cx="195" cy="59" rx="44" ry="6.5" fill="url(#pd)" />
              <path d="M72 44Q110 30 148 44L157 62Q110 76 63 62Z" fill="url(#bd)" stroke="rgba(255,225,180,.55)" strokeWidth=".9" />
              <path d="M84 40Q110 30 136 40L134 46Q110 38 86 46Z" fill="#454a51" />
              <path d="M92 52Q110 47 128 52" stroke="rgba(255,255,255,.18)" strokeWidth="1.2" fill="none" />
              <rect x="106" y="66" width="8" height="6" fill="#16181b" />
              <circle cx="110" cy="77" r="9" fill="url(#gm)" stroke="#0a0b0d" />
              <circle cx="110" cy="77" r="4.4" fill="#04060a" stroke="#4b5563" strokeWidth=".8" />
              <circle cx="108.4" cy="75.4" r="1.3" fill="#9cc4ff" />
              <circle className="led" cx="67" cy="60" r="2.2" fill="#ff3b2f" />
              <circle className="led" cx="153" cy="60" r="2.2" fill="#3bff7a" style={{ animationDelay: '.5s' }} />
            </svg>
          </div>
        </div>

        <span className="chip" style={{ left: '18%', top: '70%' }}>
          <b style={{ background: '#3be06c' }} />NDVI 0.81 · Healthy
        </span>
        <span className="chip" style={{ left: '56%', top: '62%', animationDelay: '4s' }}>
          <b style={{ background: '#ffb02e' }} />NDVI 0.52 · Water stress
        </span>
        <span className="chip" style={{ left: '68%', top: '78%', animationDelay: '8s' }}>
          <b style={{ background: '#ff3b2f' }} />NDVI 0.31 · Possible blight
        </span>

        <div className="live">
          <span>MISSION AP-014</span>
          <span>ALT <em>{alt}</em> m</span>
          <span>SPD <em>5.0</em> m/s</span>
          <span>BAT <em>{bat}</em>%</span>
          <span style={{ opacity: 0.6 }}>DEMO DATA</span>
        </div>

        <div className="txt">
          <h1 className="big">A New Era Of Smart Farming</h1>
          <div>
            <p>
              Type one command. AI agents plan a safe drone survey, spot crop stress early,
              and explain the fix in your language.
            </p>
            <a className="wbtn" href="#dash">
              Start a Mission
              <svg width="52" height="14" viewBox="0 0 52 14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M0 7H50M44 1l6 6-6 6" />
              </svg>
            </a>
          </div>
        </div>
      </header>
    </>
  );
};

export default HeroSection;
