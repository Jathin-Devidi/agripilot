import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

// Mock i18n so tests don't need the full provider
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

describe('App', () => {
  it('renders the hero heading', () => {
    render(<App />);
    // HeroSection always renders the main tagline
    expect(screen.getByText(/Smart Farming/i)).toBeTruthy();
  });

  it('renders sign-in prompt when not logged in', () => {
    render(<App />);
    // DashboardSection shows login prompt if no token
    expect(screen.getByText(/Sign in/i)).toBeTruthy();
  });
});
