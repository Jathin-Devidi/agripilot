import React from 'react';

const AGENTS = [
  {
    num: '01',
    role: 'Planner Agent',
    badge: 'Geometric Optimization',
    title: 'Natural Intent → Boustrophedon Path',
    desc: 'Translates conversational commands into swath geometry, line spacing, and optimal survey waypoints.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"/>
        <path d="M10 6.5h4M6.5 10v4M17.5 10v4M10 17.5h4"/>
      </svg>
    )
  },
  {
    num: '02',
    role: 'Safety Agent',
    badge: 'Zero-LLM Bypass',
    title: 'Deterministic Geofence & Reserves',
    desc: 'Guarantees the mission never crosses polygon borders, respects 120m ceilings, and enforces 30% battery RTL reserve.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
        <path d="M9 12l2 2 4-4"/>
      </svg>
    )
  },
  {
    num: '03',
    role: 'Executor Agent',
    badge: 'MAVLink Protocol',
    title: 'Autonomous SITL Flight & Telemetry',
    desc: 'Connects directly to ArduPilot SITL or physical UAVs, controls arming, streams live altitude/speed, and handles failsafes.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="3"/>
        <path d="M12 1v4M12 19v4M1 12h4M19 12h4"/>
        <path d="M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"/>
      </svg>
    )
  },
  {
    num: '04',
    role: 'Analyst Agent',
    badge: 'Computer Vision',
    title: 'ExG & NDVI Crop Stress Heatmap',
    desc: 'Tiles aerial camera captures into agricultural micro-zones and calculates spectral vegetation indices to pinpoint stress.',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/>
        <circle cx="12" cy="12" r="3"/>
      </svg>
    )
  },
  {
    num: '05',
    role: 'Advisor Agent',
    badge: 'Multilingual Care',
    title: 'Actionable Agronomic Treatment',
    desc: 'Generates specific soil, irrigation, and pest remedies for each flagged parcel in English, Telugu (తెలుగు), or Hindi (हिन्दी).',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        <path d="M8 9h8M8 13h5"/>
      </svg>
    )
  },
];

const AgentsSection: React.FC = () => {
  return (
    <>
      {/* ── Infinite Glass Marquee Band ─────────────────────────────────── */}
      <div className="band-glass" aria-hidden="true">
        <div>
          <span>PLAN MISSION &gt;&gt;&gt;&nbsp;&nbsp;VALIDATE GEOFENCE &gt;&gt;&gt;&nbsp;&nbsp;EXECUTE FLIGHT &gt;&gt;&gt;&nbsp;&nbsp;DETECT CROP STRESS &gt;&gt;&gt;&nbsp;&nbsp;AGRONOMIST ADVICE &gt;&gt;&gt;&nbsp;&nbsp;</span>
          <span>PLAN MISSION &gt;&gt;&gt;&nbsp;&nbsp;VALIDATE GEOFENCE &gt;&gt;&gt;&nbsp;&nbsp;EXECUTE FLIGHT &gt;&gt;&gt;&nbsp;&nbsp;DETECT CROP STRESS &gt;&gt;&gt;&nbsp;&nbsp;AGRONOMIST ADVICE &gt;&gt;&gt;&nbsp;&nbsp;</span>
        </div>
      </div>

      {/* ── 5-Agent Glassmorphism Showcase ─────────────────────────────── */}
      <section id="how" className="py-24 relative">
        <div className="wrap">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="glass-pill glass-pill-lime mb-4 font-semibold">
              Agentic Orchestration
            </span>
            <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0c2918] mb-4">
              Five Specialized Agents. <br />
              <span className="text-[#16a34a]">One Coordinated Flight.</span>
            </h2>
            <p className="text-[#3d664c] text-base sm:text-lg">
              No flight parameter ever reaches the drone without passing strict deterministic safety rules. 
              The LLM understands the farmer; deterministic code commands the craft.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {AGENTS.map((a, i) => (
              <div
                key={a.num}
                className={`glass-panel p-6 flex flex-col justify-between ${
                  i === 3 || i === 4 ? 'lg:col-span-1' : ''
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold font-mono tracking-wider text-[#15803d] bg-[#16a34a]/10 px-2.5 py-1 rounded-md border border-[#16a34a]/25">
                      AGENT {a.num}
                    </span>
                    <span className="text-[#0284c7] p-2 rounded-xl bg-emerald-50 border border-[#16a34a]/15">
                      {a.icon}
                    </span>
                  </div>

                  <div className="text-xs text-[#3d664c] font-medium tracking-wide mb-1">
                    {a.badge}
                  </div>
                  <h3 className="text-lg font-bold text-[#0c2918] mb-2 leading-snug">
                    {a.title}
                  </h3>
                  <p className="text-sm text-[#3d664c] leading-relaxed">
                    {a.desc}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-[#16a34a]/15 flex items-center justify-between text-xs text-[#3d664c]">
                  <span>Status: <strong className="text-[#15803d]">Deterministic</strong></span>
                  <span className="text-[#16a34a] font-semibold">Ready →</span>
                </div>
              </div>
            ))}

            {/* Extra summary glass card */}
            <div className="glass-panel p-6 flex flex-col justify-between bg-gradient-to-br from-[#dcfce7]/85 to-[#f0fdf4]/85 border-[#16a34a]/30">
              <div>
                <div className="inline-block px-3 py-1 rounded-full text-xs font-bold text-[#15803d] bg-[#16a34a]/15 border border-[#16a34a]/30 mb-3">
                  Safety Guarantee
                </div>
                <h3 className="text-xl font-bold text-[#0c2918] mb-2">
                  Human-In-The-Loop Approval
                </h3>
                <p className="text-sm text-[#3d664c] leading-relaxed">
                  Before the drone arms its rotors, the operator reviews the full path, estimated flight time, and safety criteria with a single click.
                </p>
              </div>

              <div className="mt-6">
                <a href="#console" className="btn w-full text-sm py-2.5">
                  Test In Mission Control
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default AgentsSection;
