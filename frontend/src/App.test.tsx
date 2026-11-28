import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import App from './App';

// Mock i18n so tests don't need the full provider
vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k, i18n: { language: 'en', changeLanguage: vi.fn() } }),
  initReactI18next: { type: '3rdParty', init: () => {} },
}));

// Mock leaflet (not available in jsdom)
vi.mock('leaflet', () => ({ default: { Icon: { Default: { prototype: {}, mergeOptions: vi.fn() } } } }));
vi.mock('react-leaflet', () => ({
  MapContainer: () => null,
  TileLayer: () => null,
  Polyline: () => null,
  Marker: () => null,
}));

describe('App', () => {
  it('renders the hero heading', () => {
    render(<App />);
    expect(screen.getByText(/Autonomous Drones/i)).toBeTruthy();
  });

  it('renders sign-in buttons when not logged in', () => {
    render(<App />);
    const buttons = screen.getAllByText(/Sign In/i);
    expect(buttons.length).toBeGreaterThan(0);
  });
});
