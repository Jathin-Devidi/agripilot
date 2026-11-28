import React from 'react';

const FooterSection: React.FC = () => (
  <footer className="border-t border-[#16a34a]/20 pt-16 pb-12 relative z-10 bg-[#e2f5e6]/90 backdrop-blur-2xl text-sm">
    <div className="wrap">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-[#16a34a]/15">
        {/* Column 1: Brand & Bio */}
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="AgriPilot"
              className="h-12 w-auto object-contain"
            />
            <div>
              <span className="block text-[10px] text-[#15803d] uppercase tracking-wider font-mono font-semibold">Autonomous Precision UAV</span>
            </div>
          </div>
          <p className="text-xs text-[#3d664c] leading-relaxed">
            Pioneering agentic drone mission planning for smart farming. Type one conversational prompt, and our 5-agent pipeline safely surveys crops, detects stress, and prescribes localized care.
          </p>
          <div className="flex items-center gap-2 pt-2">
            {['Twitter', 'GitHub', 'LinkedIn', 'YouTube'].map((net) => (
              <span
                key={net}
                className="w-8 h-8 rounded-lg bg-white/75 border border-[#16a34a]/20 flex items-center justify-center text-[#3d664c] hover:text-[#16a34a] hover:border-[#16a34a]/50 transition-all text-xs cursor-pointer"
              >
                {net[0]}
              </span>
            ))}
          </div>
        </div>

        {/* Column 2: Quick Links */}
        <div>
          <h4 className="font-bold mb-4 uppercase tracking-wider text-xs text-[#15803d]">
            Navigation
          </h4>
          <ul className="space-y-2.5 text-xs text-[#3d664c]">
            <li><a href="#top" className="hover:text-[#16a34a] transition-colors">Overview &amp; Aerial Scanner</a></li>
            <li><a href="#how" className="hover:text-[#16a34a] transition-colors">5-Agent System Architecture</a></li>
            <li><a href="#gallery" className="hover:text-[#16a34a] transition-colors">Multispectral Imagery Gallery</a></li>
            <li><a href="#console" className="hover:text-[#16a34a] transition-colors">Mission Control Console</a></li>
            <li><a href="#testimonials" className="hover:text-[#16a34a] transition-colors">Client Case Studies</a></li>
            <li><a href="#faqs" className="hover:text-[#16a34a] transition-colors">Frequently Asked Questions</a></li>
            <li><a href="#contact" className="hover:text-[#16a34a] transition-colors">Contact Engineering Team</a></li>
          </ul>
        </div>

        {/* Column 3: Capabilities */}
        <div>
          <h4 className="font-bold mb-4 uppercase tracking-wider text-xs text-[#15803d]">
            Flight Technology
          </h4>
          <ul className="space-y-2.5 text-xs text-[#3d664c]">
            <li><span>Boustrophedon Swath Path Planning</span></li>
            <li><span>Deterministic Geofencing &amp; Ceiling</span></li>
            <li><span>30% Battery RTL Reserve Automation</span></li>
            <li><span>Excess Green (ExG) Stress Segmentation</span></li>
            <li><span>QGC WPL 110 Waypoints Export</span></li>
            <li><span>MAVLink / ArduPilot SITL Telemetry</span></li>
            <li><span>Telugu &amp; Hindi Agronomic Advisories</span></li>
          </ul>
        </div>

        {/* Column 4: Contact & Office */}
        <div>
          <h4 className="font-bold mb-4 uppercase tracking-wider text-xs text-[#15803d]">
            Flight Headquarters
          </h4>
          <div className="space-y-3 text-xs text-[#3d664c]">
            <p className="leading-relaxed">
              <strong className="text-[#0c2918] block mb-0.5">AgriPilot R&amp;D Lab:</strong>
              Webmirchi IT Solutions, Ghatkopar East, Mumbai, Maharashtra 400077, India
            </p>
            <p>
              <strong className="text-[#0c2918] block mb-0.5">Dispatch Hotline:</strong>
              <a href="tel:+919321270000" className="hover:text-[#16a34a]">+91 93212 70000</a> / <a href="tel:+919321229999" className="hover:text-[#16a34a]">+91 93212 29999</a>
            </p>
            <p>
              <strong className="text-[#0c2918] block mb-0.5">Support Desk:</strong>
              <a href="mailto:info@agripilot.ai" className="hover:text-[#16a34a]">info@webmirchi.com</a>
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#3d664c]">
        <div>
          © {new Date().getFullYear()} AgriPilot Impex &amp; Autonomous Systems. Open Source MIT License.
        </div>
        <div className="flex items-center gap-4">
          <span>Simulation &amp; Replay Safe</span>
          <span>•</span>
          <a
            href="https://github.com/Jathin-Devidi/agripilot"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#15803d] font-semibold hover:underline"
          >
            GitHub Repository
          </a>
        </div>
      </div>
    </div>
  </footer>
);

export default FooterSection;
