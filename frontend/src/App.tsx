import React, { useState, useEffect } from 'react';
import HeroSection from './components/HeroSection';
import AgentsSection from './components/AgentsSection';
import GallerySection from './components/GallerySection';
import ConsolePage from './components/ConsolePage';
import DashboardPage from './components/DashboardPage';
import TestimonialsSection from './components/TestimonialsSection';
import FaqSection from './components/FaqSection';
import ContactSection from './components/ContactSection';
import FooterSection from './components/FooterSection';
import FloatingActions from './components/FloatingActions';
import LoginPanel, { AuthUser } from './components/LoginPanel';

function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('agripilot_token'));
  const [user, setUser] = useState<AuthUser | null>(() => {
    const raw = localStorage.getItem('agripilot_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [initialPrompt, setInitialPrompt] = useState<string>('');
  const [authModalOpen, setAuthModalOpen] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');

  // Page Routing: 'landing' | 'console' | 'dashboard'
  const [currentPage, setCurrentPage] = useState<'landing' | 'console' | 'dashboard'>(() => {
    if (typeof window !== 'undefined') {
      const hash = window.location.hash.toLowerCase();
      const path = window.location.pathname.toLowerCase();
      if (hash.includes('dashboard') || path === '/dashboard') return 'dashboard';
      if (hash.includes('console') || path === '/console') return 'console';
    }
    return 'landing';
  });

  // Listen to browser navigation / hash change
  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash.toLowerCase();
      if (hash.includes('dashboard')) {
        setCurrentPage('dashboard');
      } else if (hash.includes('console')) {
        setCurrentPage('console');
      } else {
        setCurrentPage('landing');
      }
    };

    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const navigateTo = (page: 'landing' | 'console' | 'dashboard', prompt?: string) => {
    if (prompt) {
      setInitialPrompt(prompt);
    }
    setCurrentPage(page);
    if (page === 'console') {
      window.location.hash = '#console';
    } else if (page === 'dashboard') {
      window.location.hash = '#dashboard';
    } else {
      window.location.hash = '#top';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthenticated = (newToken: string, newUser: AuthUser) => {
    localStorage.setItem('agripilot_token', newToken);
    localStorage.setItem('agripilot_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    setAuthModalOpen(false);
    // Auto-redirect to dashboard after sign-in
    navigateTo('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('agripilot_token');
    localStorage.removeItem('agripilot_user');
    setToken(null);
    setUser(null);
    navigateTo('landing');
  };

  const handleOpenAuth = (mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode);
    setAuthModalOpen(true);
  };

  const handleSelectPrompt = (prompt: string) => {
    setInitialPrompt(prompt);
  };

  return (
    <div className="relative min-h-screen text-[#0c2918] selection:bg-[#22c55e] selection:text-white">
      {currentPage === 'dashboard' && token && user ? (
        /* ── FULL DASHBOARD PAGE (AFTER LOGIN) ──────────────────────── */
        <DashboardPage
          token={token}
          user={user}
          onLogout={handleLogout}
          onOpenAuth={handleOpenAuth}
          onBackToHome={() => navigateTo('landing')}
          onNavigateConsole={(prompt) => navigateTo('console', prompt)}
          initialPrompt={initialPrompt}
        />
      ) : currentPage === 'console' ? (
        /* ── DEDICATED SEPARATE MISSION CONTROL CONSOLE PAGE ─────────── */
        <ConsolePage
          token={token}
          user={user}
          onLogout={handleLogout}
          onOpenAuth={handleOpenAuth}
          onBackToHome={() => navigateTo('landing')}
          onNavigateDashboard={() => navigateTo('dashboard')}
          initialPrompt={initialPrompt}
        />
      ) : (
        /* ── CLEAN GLASSMORPHIC LANDING PAGE ──────────────────────────── */
        <>
          {/* 1. Floating Nav & Photorealistic Drone Scanning Hero */}
          <HeroSection
            userEmail={user?.email}
            userRole={user?.role}
            onLogout={handleLogout}
            onOpenAuth={handleOpenAuth}
            onSelectPrompt={handleSelectPrompt}
            onNavigateConsole={(prompt) => navigateTo('console', prompt)}
            onNavigateDashboard={() => navigateTo('dashboard')}
          />

          {/* 2. 5-Agent Coordinated Intelligence Section */}
          <AgentsSection />

          {/* 3. Aerial Imagery & Multispectral Vision Showcase */}
          <GallerySection />

          {/* 4. Client Testimonials */}
          <TestimonialsSection />

          {/* 5. Frequently Asked Questions with Live Search Filter */}
          <FaqSection />

          {/* 6. Contact Us Form & Interactive Farm Facility Map */}
          <ContactSection />

          {/* 7. Comprehensive Multi-Column Footer */}
          <FooterSection />

          {/* 8. Floating WhatsApp and Phone Quick-Action Buttons */}
          <FloatingActions />
        </>
      )}

      {/* ── Global Glassmorphic Authentication Modal ─────────────────── */}
      <LoginPanel
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={handleAuthenticated}
        initialMode={authMode}
      />
    </div>
  );
}

export default App;
