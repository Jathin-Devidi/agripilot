import React, { useState } from 'react';

const ContactSection: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    }, 4000);
  };

  return (
    <section id="contact" className="py-24 relative z-10">
      <div className="wrap">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="glass-pill glass-pill-lime mb-3 text-xs uppercase tracking-wider font-semibold">
            Get In Touch
          </span>
          <h2 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#0c2918] mb-4">
            Contact AgriPilot
          </h2>
          <p className="text-sm sm:text-base text-[#3d664c]">
            Have inquiries about fleet integrations, customized crop stress vision models, or DGCA-compliant flight trials? Reach our engineering team.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* ── Left Card: Company Branding & Details ──────────────────────── */}
          <div className="lg:col-span-5 glass-panel p-8 bg-gradient-to-b from-[#dcfce7]/90 to-[#f0fdf4]/90 border-[#16a34a]/25 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-[#22c55e]/15 rounded-full blur-2xl pointer-events-none" />

            <div className="flex items-center gap-3 mb-4">
              <img
                src="/logo.png"
                alt="AgriPilot"
                className="h-12 w-auto object-contain"
              />
              <div>
                <h3 className="text-xl font-bold text-[#0c2918] tracking-tight">Autonomous UAV</h3>
                <span className="text-xs text-[#15803d] font-mono font-semibold">Precision Agriculture Systems</span>
              </div>
            </div>

            <p className="text-sm text-[#3d664c] leading-relaxed mb-8">
              Your trusted partner for agricultural drone mission orchestration, autonomous aerial surveys, and multi-spectral crop diagnostic AI.
            </p>

            <div className="space-y-5 text-sm">
              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg bg-white/80 border border-[#16a34a]/20 flex items-center justify-center text-[#16a34a] shrink-0 mt-0.5">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/>
                    <circle cx="12" cy="10" r="3"/>
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-[#0c2918]">Innovation Center</div>
                  <div className="text-[#3d664c] text-xs">
                    Webmirchi IT Solutions, Ghatkopar East, Mumbai, Maharashtra 400077, India
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg bg-white/80 border border-[#16a34a]/20 flex items-center justify-center text-[#16a34a] shrink-0 mt-0.5">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-[#0c2918]">Direct Dispatch Lines</div>
                  <div className="text-xs text-[#3d664c] space-x-2">
                    <a href="tel:+919321270000" className="hover:text-[#16a34a]">+91 93212 70000</a>
                    <span>•</span>
                    <a href="tel:+919321229999" className="hover:text-[#16a34a]">+91 93212 29999</a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg bg-white/80 border border-[#16a34a]/20 flex items-center justify-center text-[#16a34a] shrink-0 mt-0.5">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect width="20" height="16" x="2" y="4" rx="2"/>
                    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>
                  </svg>
                </div>
                <div>
                  <div className="font-semibold text-[#0c2918]">Electronic Mail</div>
                  <div className="text-[#3d664c] text-xs">
                    <a href="mailto:info@agripilot.ai" className="hover:text-[#16a34a]">info@webmirchi.com</a> / <a href="mailto:support@agripilot.ai" className="hover:text-[#16a34a]">support@agripilot.ai</a>
                  </div>
                </div>
              </div>
            </div>

            {/* Social Icons */}
            <div className="mt-8 pt-6 border-t border-[#16a34a]/15">
              <div className="text-xs text-[#3d664c] mb-3">Connect On Social Channels:</div>
              <div className="flex items-center gap-3">
                {['LinkedIn', 'GitHub', 'YouTube', 'X / Twitter'].map((net, idx) => (
                  <span
                    key={idx}
                    className="glass-pill text-xs py-1 px-2.5 hover:text-[#16a34a] hover:border-[#16a34a]/50 cursor-pointer transition-all"
                  >
                    {net}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right Card: Send Us A Message Form ──────────────────────── */}
          <div className="lg:col-span-7 glass-panel p-8">
            <h3 className="text-2xl font-bold text-[#0c2918] mb-2">Send Us A Message</h3>
            <p className="text-sm text-[#3d664c] mb-6">
              Fill in your agricultural requirements and our drone flight specialists will respond within 4 hours.
            </p>

            {submitted && (
              <div className="mb-6 p-4 rounded-xl bg-emerald-500/15 border border-emerald-600/35 text-[#15803d] text-sm flex items-center gap-3 font-medium">
                <span className="text-lg">✓</span>
                <span>Thank you! Your message has been dispatched to our flight operations team.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#3d664c] mb-1.5">Your Name*</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Ramesh Patel"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-white/80 border border-[#16a34a]/25 focus:border-[#16a34a] rounded-xl p-3 text-sm text-[#0c2918] placeholder-[#3d664c]/50 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3d664c] mb-1.5">Your Email*</label>
                  <input
                    type="email"
                    required
                    placeholder="ramesh@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full bg-white/80 border border-[#16a34a]/25 focus:border-[#16a34a] rounded-xl p-3 text-sm text-[#0c2918] placeholder-[#3d664c]/50 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#3d664c] mb-1.5">Your Phone Number*</label>
                  <input
                    type="tel"
                    required
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full bg-white/80 border border-[#16a34a]/25 focus:border-[#16a34a] rounded-xl p-3 text-sm text-[#0c2918] placeholder-[#3d664c]/50 outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3d664c] mb-1.5">Subject</label>
                  <input
                    type="text"
                    placeholder="Drone Survey Consultation"
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    className="w-full bg-white/80 border border-[#16a34a]/25 focus:border-[#16a34a] rounded-xl p-3 text-sm text-[#0c2918] placeholder-[#3d664c]/50 outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#3d664c] mb-1.5">Your Message*</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Describe your farm parcel, crop types, or specific inspection requirements..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full bg-white/80 border border-[#16a34a]/25 focus:border-[#16a34a] rounded-xl p-3 text-sm text-[#0c2918] placeholder-[#3d664c]/50 outline-none transition-all resize-y"
                />
              </div>

              <button type="submit" className="btn w-full sm:w-auto py-3.5 px-8">
                Send Message
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="m22 2-7 20-4-9-9-4Z"/>
                  <path d="M22 2 11 13"/>
                </svg>
              </button>
            </form>
          </div>
        </div>

        {/* ── Interactive Location Map Preview ───────────────────────── */}
        <div className="mt-12 glass-panel p-4 overflow-hidden">
          <div className="flex items-center justify-between mb-3 px-2">
            <span className="text-xs font-bold text-[#0c2918] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-pulse" />
              AgriPilot Flight R&amp;D Base — Ghatkopar East, Mumbai
            </span>
            <span className="text-xs text-[#3d664c]">Latitude: 19.0860° N, Longitude: 72.9090° E</span>
          </div>
          <div className="rounded-xl overflow-hidden h-[280px] w-full border border-[#16a34a]/20 relative">
            <iframe
              title="AgriPilot Office Location"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d15082.028913988636!2d72.9015!3d19.0858!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c87c12345678%3A0xabcdef1234567890!2sGhatkopar%20East%2C%20Mumbai%2C%20Maharashtra!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin"
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen={false}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;
