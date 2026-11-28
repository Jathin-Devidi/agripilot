import React from 'react';

const FooterSection: React.FC = () => (
  <footer className="border-t border-white/10 py-12 relative z-10 bg-[#040d08]/80 backdrop-blur-xl">
    <div className="wrap flex flex-col md:flex-row items-center justify-between gap-6">
      <div className="flex items-center gap-3">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#10b981] to-[#c6f432] flex items-center justify-center text-[#05170d] font-bold text-sm">
          ✈
        </div>
        <div>
          <div className="font-bold text-sm text-white tracking-tight">agripilot</div>
          <div className="text-xs text-[#95af9c]">
            Agentic drone mission planner for precision agriculture
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6 text-xs text-[#95af9c]">
        <a href="#top" className="hover:text-white transition-colors">Overview</a>
        <a href="#visualizer" className="hover:text-white transition-colors">Aerial Scanning</a>
        <a href="#how" className="hover:text-white transition-colors">5 Agents</a>
        <a href="#dash" className="hover:text-white transition-colors">Mission Console</a>
        <a
          href="https://github.com/Jathin-Devidi/agripilot"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#c6f432] hover:underline flex items-center gap-1 font-medium"
        >
          GitHub Repo ↗
        </a>
      </div>

      <div className="text-xs text-[#95af9c]/60 text-center md:text-right">
        <div>© {new Date().getFullYear()} AgriPilot. Open Source MIT.</div>
        <div>Simulated SITL &amp; Replay Mode Only.</div>
      </div>
    </div>
  </footer>
);

export default FooterSection;
