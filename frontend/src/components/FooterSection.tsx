import React from 'react';

const FooterSection: React.FC = () => (
  <footer style={{ padding: '32px 0', borderTop: '1px solid var(--line)' }}>
    <div className="wrap" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
      <span style={{ color: 'var(--muted)', fontSize: 13 }}>
        © {new Date().getFullYear()} AgriPilot · Agentic drones for precision agriculture
      </span>
      <div style={{ display: 'flex', gap: 24, fontSize: 13, color: 'var(--muted)' }}>
        <a href="#how" style={{ color: 'inherit', textDecoration: 'none' }}>How it works</a>
        <a href="#dash" style={{ color: 'inherit', textDecoration: 'none' }}>Dashboard</a>
        <a
          href="https://github.com"
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: 'inherit', textDecoration: 'none' }}
        >
          GitHub
        </a>
      </div>
      <span style={{ color: 'var(--muted)', fontSize: 11, opacity: 0.6 }}>
        Demo only · Not for real operations
      </span>
    </div>
  </footer>
);

export default FooterSection;
