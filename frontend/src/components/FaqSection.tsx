import React, { useState } from 'react';

const FAQS = [
  {
    q: "What is the process for deploying autonomous drone surveys through AgriPilot?",
    a: "You simply type a plain-language prompt (e.g., 'Survey 25-hectare north wheat parcel for drought stress'). The Planner Agent calculates optimal boustrophedon sweep paths, the Safety Agent deterministically checks geofence and battery RTL margins, and upon your 1-click approval, the Executor flies the mission over MAVLink or SITL simulator."
  },
  {
    q: "What is the approximate cost and hardware requirement for agricultural drone surveys?",
    a: "AgriPilot works in 100% free offline Replay and ArduPilot SITL simulation mode with zero API keys and zero hardware required for development and testing. For physical deployment, AgriPilot interfaces with any standard ArduPilot/PX4 quadcopter equipped with MAVLink telemetry and standard RGB or multispectral NDVI sensors."
  },
  {
    q: "Do you enforce DGCA and international drone safety limits (geofences, altitude ceilings)?",
    a: "Yes. Safety is deterministic and impossible for the LLM to bypass. Our Safety Agent enforces strict hard-coded rules: maximum altitude capped at 120m (400ft AGL), absolute containment inside field polygon boundaries with boundary buffers, minimum 30% battery reserve for Return-To-Launch (RTL), and max wind limit checks."
  },
  {
    q: "Can AgriPilot export mission files to Mission Planner or QGroundControl?",
    a: "Yes. AgriPilot automatically generates industry-standard QGC WPL 110 .waypoints files. You can immediately open these files in Mission Planner, QGroundControl, or upload them directly to your ground control station (GCS)."
  },
  {
    q: "What multispectral and crop-stress vision indices are supported?",
    a: "Our Analyst Agent processes aerial imagery using the Excess Green Index (ExG) and calibrated NDVI vegetation models to detect chlorosis, moisture stress, nitrogen deficiency, and pest patches down to individual field sub-zones."
  },
  {
    q: "Can you provide localized agronomic advice in regional Indian languages?",
    a: "Yes. Our Advisor Agent generates tailored soil, irrigation, and treatment action plans in English, Telugu (తెలుగు), and Hindi (हिन्दी) to bridge the gap between drone analytics and actionable farm management."
  }
];

const FaqSection: React.FC = () => {
  const [search, setSearch] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const filtered = FAQS.filter(
    f => f.q.toLowerCase().includes(search.toLowerCase()) || f.a.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <section id="faqs" className="py-24 relative z-10">
      <div className="wrap max-w-4xl">
        <div className="text-center mb-12">
          <span className="glass-pill glass-pill-lime mb-3 text-xs uppercase tracking-wider font-semibold">
            Got Questions?
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0c2918] mb-4">
            Frequently Asked Questions
          </h2>
          <p className="text-sm sm:text-base text-[#3d664c] max-w-xl mx-auto">
            Everything you need to know about autonomous flight planning, safety geofencing, and AI crop diagnostics.
          </p>

          {/* Search Bar */}
          <div className="mt-8 max-w-lg mx-auto relative">
            <input
              type="text"
              placeholder="Search FAQs (e.g. safety, cost, MAVLink, NDVI)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-white/80 border border-[#16a34a]/25 focus:border-[#16a34a] focus:ring-1 focus:ring-[#16a34a] rounded-full py-3.5 pl-12 pr-6 text-sm text-[#0c2918] placeholder-[#3d664c]/60 outline-none backdrop-blur-xl transition-all shadow-sm"
            />
            <svg
              className="absolute left-4 top-4 text-[#3d664c]/60"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </div>
        </div>

        {/* Accordions */}
        <div className="space-y-3">
          {filtered.length > 0 ? (
            filtered.map((faq, i) => {
              const isOpen = openIdx === i;
              return (
                <div
                  key={i}
                  className="glass-panel overflow-hidden transition-all duration-200"
                >
                  <button
                    onClick={() => setOpenIdx(isOpen ? null : i)}
                    className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 transition-colors hover:text-[#16a34a]"
                  >
                    <span className="font-semibold text-base sm:text-lg text-[#0c2918]">
                      {faq.q}
                    </span>
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center border border-[#16a34a]/25 text-[#16a34a] transition-transform duration-200 shrink-0 ${isOpen ? 'rotate-180 bg-[#16a34a]/10 border-[#16a34a]/45' : 'bg-white/70'}`}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <path d="m6 9 6 6 6-6"/>
                      </svg>
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-6 sm:px-6 text-sm sm:text-base text-[#3d664c] leading-relaxed border-t border-[#16a34a]/15 pt-4">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })
          ) : (
            <div className="glass-panel p-8 text-center text-[#3d664c]">
              No questions found matching "{search}". Try searching for 'safety' or 'drone'.
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default FaqSection;
