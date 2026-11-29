import React, { useState, useEffect, useCallback } from 'react';
import DashboardSection from './DashboardSection';
import LanguageSwitch from './LanguageSwitch';
import { AuthUser } from './LoginPanel';
import API_BASE from '../api';
import { GOOGLE_MAP_LAYERS, GoogleMapLayer } from './MapView';
import { listLocalMissions } from '../utils/missionSimulator';

interface DashboardPageProps {
  token: string;
  user: AuthUser;
  onLogout: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onBackToHome: () => void;
  onNavigateConsole: (prompt?: string) => void;
  initialPrompt?: string;
}

type DashboardTab = 'live' | 'console' | 'history' | 'fleet';

interface MissionSummary {
  id: string;
  command: string;
  status: string;
  created_at?: string;
  hectares?: number;
  zones_count?: number;
}

interface FieldBlock {
  id: string;
  name: string;
  crop: string;
  hectares: number;
  ndvi: number;
  moisture: number;
  tempC: number;
  status: 'Healthy' | 'Water Stress' | 'Pest Watch' | 'Optimal';
  lastScan: string;
  prompt: string;
}

interface LiveEvent {
  time: string;
  source: string;
  message: string;
  level: 'ok' | 'warn' | 'alert';
}

const INITIAL_BLOCKS: FieldBlock[] = [
  {
    id: 'A1',
    name: 'Block A — North Paddy',
    crop: 'Paddy (BPT-5204)',
    hectares: 8.5,
    ndvi: 0.81,
    moisture: 48.2,
    tempC: 28.4,
    status: 'Healthy',
    lastScan: '12 mins ago',
    prompt: 'Survey Block A North Paddy for chlorophyll uniformity at 40m',
  },
  {
    id: 'B2',
    name: 'Block B — East Paddy',
    crop: 'Paddy (MTU-1010)',
    hectares: 6.2,
    ndvi: 0.46,
    moisture: 29.1,
    tempC: 32.1,
    status: 'Water Stress',
    lastScan: '4 mins ago',
    prompt: 'Survey Block B East Paddy for drought and irrigation deficit at 35m',
  },
  {
    id: 'C3',
    name: 'Block C — South Maize',
    crop: 'Hybrid Maize',
    hectares: 5.8,
    ndvi: 0.61,
    moisture: 36.8,
    tempC: 30.5,
    status: 'Pest Watch',
    lastScan: '19 mins ago',
    prompt: 'Scan Block C South Maize for fall armyworm and leaf blight at 30m',
  },
  {
    id: 'D4',
    name: 'Block D — West Orchard',
    crop: 'Mango / Citrus',
    hectares: 4.5,
    ndvi: 0.84,
    moisture: 44.5,
    tempC: 27.9,
    status: 'Optimal',
    lastScan: '26 mins ago',
    prompt: 'Full coverage NDVI survey of Block D West Orchard at 45m',
  },
];

const DashboardPage: React.FC<DashboardPageProps> = ({
  token,
  user,
  onLogout,
  onBackToHome,
  onNavigateConsole,
  initialPrompt,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialPrompt ? 'console' : 'live');
  const [consolePrompt, setConsolePrompt] = useState<string | undefined>(initialPrompt);
  const [missions, setMissions] = useState<MissionSummary[]>([]);
  const [loadingMissions, setLoadingMissions] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [liveStreaming, setLiveStreaming] = useState(true);
  const [farmMapLayer, setFarmMapLayer] = useState<GoogleMapLayer>('satellite');
  const [FarmMapComponents, setFarmMapComponents] = useState<any>(null);
  const [liveGps, setLiveGps] = useState<[number, number]>([16.5062, 80.6480]);
  const [gpsActive, setGpsActive] = useState(false);

  const requestDeviceGps = useCallback(() => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLiveGps([
          Number(pos.coords.latitude.toFixed(6)),
          Number(pos.coords.longitude.toFixed(6)),
        ]);
        setGpsActive(true);
      },
      () => {},
      { enableHighAccuracy: true, timeout: 6000 }
    );
  }, []);

  useEffect(() => {
    requestDeviceGps();
    import('react-leaflet')
      .then((m: any) => {
        setFarmMapComponents({
          MapContainer: m.MapContainer,
          TileLayer: m.TileLayer,
          Polygon: m.Polygon,
          CircleMarker: m.CircleMarker,
          useMap: m.useMap,
        });
      })
      .catch(() => {});
  }, [requestDeviceGps]);

  // Live Farm Monitoring Telemetry State
  const [meanNdvi, setMeanNdvi] = useState(0.72);
  const [soilMoisture, setSoilMoisture] = useState(39.6);
  const [airTemp, setAirTemp] = useState(29.4);
  const [humidity, setHumidity] = useState(64);
  const [windSpeed, setWindSpeed] = useState(3.1);
  const [droneAlt, setDroneAlt] = useState(41.8);
  const [droneSpeed, setDroneSpeed] = useState(5.2);
  const [droneBattery, setDroneBattery] = useState(86);
  const [scannedHa, setScannedHa] = useState(14.6);
  const [blocks, setBlocks] = useState<FieldBlock[]>(INITIAL_BLOCKS);
  const [liveEvents, setLiveEvents] = useState<LiveEvent[]>([
    { time: 'LIVE', source: 'NDVI Sensor', message: 'Block B2 East Paddy moisture dropped below 30% threshold', level: 'alert' },
    { time: '2m ago', source: 'Analyst Agent', message: 'Detected mild canopy stress signature in Block C3 South Maize', level: 'warn' },
    { time: '5m ago', source: 'MAV-01', message: 'RTK GPS lock verified (14 satellites, HDOP 0.6)', level: 'ok' },
    { time: '9m ago', source: 'Safety Guard', message: 'DGCA Green Zone & 25.0 Ha geofence verified', level: 'ok' },
  ]);

  // Live clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Live farm telemetry & sensor loop
  useEffect(() => {
    if (!liveStreaming) return;
    let tick = 0;
    const interval = setInterval(() => {
      tick += 1;
      setMeanNdvi((prev) => Number(Math.min(0.89, Math.max(0.65, prev + (Math.sin(tick * 0.7) * 0.008))).toFixed(2)));
      setSoilMoisture((prev) => Number(Math.min(48, Math.max(34, prev + Math.cos(tick * 0.5) * 0.2)).toFixed(1)));
      setAirTemp((prev) => Number(Math.min(33, Math.max(26, prev + Math.sin(tick * 0.3) * 0.1)).toFixed(1)));
      setHumidity((prev) => Math.round(Math.min(75, Math.max(55, prev + Math.cos(tick * 0.4) * 0.6))));
      setWindSpeed(Number((3.0 + Math.sin(tick * 0.6) * 0.4).toFixed(1)));
      setDroneAlt(Number((42.0 + Math.sin(tick * 0.8) * 1.1).toFixed(1)));
      setDroneSpeed(Number((5.1 + Math.cos(tick * 0.9) * 0.3).toFixed(1)));
      setScannedHa((prev) => (prev >= 25.0 ? 4.2 : Number((prev + 0.1).toFixed(1))));

      if (tick % 12 === 0) {
        setDroneBattery((prev) => (prev > 32 ? prev - 1 : 88));
      }

      if (tick % 4 === 0) {
        setBlocks((prev) =>
          prev.map((b, idx) => ({
            ...b,
            moisture: Number(Math.max(25, Math.min(55, b.moisture + Math.sin(tick + idx) * 0.25)).toFixed(1)),
            ndvi: Number(Math.max(0.4, Math.min(0.92, b.ndvi + Math.cos(tick + idx) * 0.01)).toFixed(2)),
          }))
        );
      }

      if (tick % 8 === 0) {
        const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
        setLiveEvents((prev) => [
          {
            time: nowStr,
            source: 'MAV-01 Telemetry',
            message: `Swath pass synced • Alt ${(42 + Math.sin(tick) * 1.1).toFixed(1)}m • Wind ${(3.0 + Math.sin(tick * 0.6) * 0.4).toFixed(1)} m/s`,
            level: 'ok',
          },
          ...prev.slice(0, 5),
        ]);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [liveStreaming]);

  // Fetch missions for KPIs and history
  const fetchMissions = useCallback(async () => {
    setLoadingMissions(true);
    const localList = listLocalMissions();
    try {
      const res = await fetch(`${API_BASE}/missions`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok && !(res.headers.get('content-type') || '').includes('text/html')) {
        const data = await res.json();
        const remoteList = Array.isArray(data) ? data : Object.values(data || {});
        setMissions([...(localList as MissionSummary[]), ...(remoteList as MissionSummary[])]);
      } else {
        setMissions(localList as MissionSummary[]);
      }
    } catch {
      setMissions(localList as MissionSummary[]);
    } finally {
      setLoadingMissions(false);
    }
  }, [token]);

  useEffect(() => {
    fetchMissions();
  }, [fetchMissions]);

  const launchZoneSurvey = (prompt: string) => {
    setConsolePrompt(prompt);
    setActiveTab('console');
  };

  // Computed KPIs
  const totalMissions = missions.length;
  const approvedMissions = missions.filter((m) => m.status === 'approved').length;
  const totalHectares = missions.reduce((acc, m) => acc + (m.hectares || 25.0), 0);
  const totalStressZones = missions.reduce((acc, m) => acc + (m.zones_count || 0), 0);
  const coveragePct = Math.min(100, Math.round((scannedHa / 25.0) * 100));

  const canModify = user.role === 'admin' || user.role === 'operator';

  const TAB_ITEMS: { key: DashboardTab; label: string; icon: string }[] = [
    { key: 'live', label: 'Live Farm Monitor', icon: '📡' },
    { key: 'console', label: 'Mission Control', icon: '🛰' },
    { key: 'history', label: 'Mission History', icon: '📋' },
    { key: 'fleet', label: 'Fleet & Sensors', icon: '✈' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#edf7ef] text-[#0c2918] relative selection:bg-[#22c55e] selection:text-white">
      {/* ── Ambient Glow Orbs ──────────────────────────────────────────── */}
      <div className="ambient-orb orb-1 opacity-30" aria-hidden="true" />
      <div className="ambient-orb orb-2 opacity-35" aria-hidden="true" />
      <div className="ambient-orb orb-3 opacity-25" aria-hidden="true" />

      {/* ── Dashboard Header ───────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-[#f2fdf5]/90 backdrop-blur-xl border-b border-[#16a34a]/20 px-4 sm:px-8 py-3 shadow-sm">
        <div className="max-w-[1500px] mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Logo & Live Status */}
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={onBackToHome}
              className="flex items-center gap-2 hover:opacity-80 transition-opacity"
              title="Back to Landing Page"
            >
              <img
                src="/logo.png"
                alt="AgriPilot"
                className="h-9 w-auto object-contain"
              />
            </button>

            <div className="h-5 w-px bg-[#16a34a]/20 hidden sm:block" />

            <span className="inline-flex items-center gap-1.5 text-[#15803d] text-xs font-mono font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#16a34a]/10 border border-[#16a34a]/30">
              <span className={`w-2 h-2 rounded-full ${liveStreaming ? 'bg-[#16a34a] animate-ping' : 'bg-amber-500'}`} />
              {liveStreaming ? 'Live Farm Monitor' : 'Monitor Paused'}
            </span>

            <span className="hidden md:flex text-xs font-mono text-[#3d664c] items-center gap-1.5">
              {currentTime.toLocaleTimeString()}
            </span>
          </div>

          {/* Center: Tab Navigation */}
          <nav className="hidden lg:flex items-center gap-1 bg-white/60 p-1 rounded-xl border border-[#16a34a]/15">
            {TAB_ITEMS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
                  activeTab === tab.key
                    ? 'bg-[#16a34a] text-white shadow-md'
                    : 'text-[#3d664c] hover:text-[#0c2918] hover:bg-white/80'
                }`}
              >
                <span>{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </nav>

          {/* Right: Controls & User */}
          <div className="flex items-center gap-2.5">
            <LanguageSwitch />

            <button
              onClick={() => onNavigateConsole(consolePrompt)}
              className="btn ghost text-xs py-1.5 px-3 hidden xl:inline-flex items-center gap-1"
              style={{ borderRadius: 9999 }}
              title="Open Standalone Mission Console"
            >
              Console ↗
            </button>

            {canModify && (
              <button
                onClick={() => setActiveTab('console')}
                className="btn text-xs py-1.5 px-4 hidden sm:flex items-center gap-1.5"
                style={{ borderRadius: 9999 }}
              >
                <span>+</span> New Survey
              </button>
            )}

            <div className="flex items-center gap-2">
              <div className="glass-pill text-xs py-1.5 px-3">
                <span className="w-2 h-2 rounded-full bg-[#16a34a]" />
                <span className="text-[#0c2918] max-w-[120px] truncate">{user.email}</span>
                <span className="text-[#15803d] font-bold uppercase ml-1">{user.role}</span>
              </div>
              <button
                onClick={() => {
                  onLogout();
                  onBackToHome();
                }}
                className="btn ghost text-xs py-1.5 px-3"
                style={{ borderRadius: 9999 }}
              >
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Tab Bar */}
        <div className="flex lg:hidden items-center gap-1 mt-2 overflow-x-auto pb-1">
          {TAB_ITEMS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1 ${
                activeTab === tab.key
                  ? 'bg-[#16a34a] text-white shadow'
                  : 'bg-white/50 text-[#3d664c] hover:text-[#0c2918]'
              }`}
            >
              <span>{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      {/* ── Main Dashboard Content ─────────────────────────────────────── */}
      <main className="flex-1 max-w-[1500px] w-full mx-auto px-4 sm:px-8 py-6 relative z-10">

        {/* ━━━ LIVE FARM MONITOR TAB ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        {activeTab === 'live' && (
          <div className="space-y-6 animate-fadeIn">

            {/* 1. Live Farm Monitoring Summary Banner */}
            <div className="glass-panel p-5 sm:p-6 border-[#16a34a]/30 relative overflow-hidden">
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#22c55e]/15 rounded-full blur-3xl pointer-events-none" />
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#16a34a] text-white">
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      LIVE TELEMETRY
                    </span>
                    <span className="text-xs font-mono text-[#15803d] font-semibold">
                      {gpsActive ? 'Live GPS Field' : 'Parcel: Godavari Delta North (25.0 Ha)'}
                    </span>
                    <span className="text-xs font-mono text-[#3d664c]">
                      • {liveGps[0].toFixed(4)}°, {liveGps[1].toFixed(4)}°
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-[#0c2918] tracking-tight">
                    Live Farm Monitoring Dashboard
                  </h1>
                  <p className="text-sm text-[#3d664c] mt-1">
                    Real-time crop health (NDVI), root-zone soil moisture, microclimate, and autonomous UAV survey status for {user.email}.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    onClick={() => setLiveStreaming((s) => !s)}
                    className="btn ghost text-xs py-2 px-4"
                    style={{ borderRadius: 9999 }}
                  >
                    {liveStreaming ? '⏸ Pause Live Feed' : '▶ Resume Live Feed'}
                  </button>
                  {canModify && (
                    <button
                      onClick={() => setActiveTab('console')}
                      className="btn text-sm py-2.5 px-5 flex items-center gap-2"
                    >
                      🛰 Launch Drone Survey
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* 2. Live Environmental & Crop Telemetry Grid (6 Live Readouts) */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              <LiveMetricCard
                icon="🌿"
                label="Mean NDVI"
                value={meanNdvi.toFixed(2)}
                status="Healthy Canopy"
                statusOk={meanNdvi >= 0.65}
              />
              <LiveMetricCard
                icon="💧"
                label="Soil Moisture"
                value={`${soilMoisture}%`}
                status="15cm Root Zone"
                statusOk={soilMoisture >= 35}
              />
              <LiveMetricCard
                icon="🌡"
                label="Canopy Temp"
                value={`${airTemp} °C`}
                status={`Humidity ${humidity}%`}
                statusOk={airTemp < 34}
              />
              <LiveMetricCard
                icon="💨"
                label="Wind Speed"
                value={`${windSpeed} m/s`}
                status={windSpeed <= 5 ? 'Flight Safe (<5 m/s)' : 'High Wind Caution'}
                statusOk={windSpeed <= 5}
              />
              <LiveMetricCard
                icon="🛸"
                label="UAV Altitude"
                value={`${droneAlt} m`}
                status={`Speed ${droneSpeed} m/s`}
                statusOk
              />
              <LiveMetricCard
                icon="🔋"
                label="MAV-01 Battery"
                value={`${droneBattery}%`}
                status="RTK Fixed • Armed"
                statusOk={droneBattery >= 30}
              />
            </div>

            {/* 3. Live Field Zone Health Breakdown + Live UAV Survey & Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {/* Left 2 Columns: Field Block Monitoring Cards */}
              <div className="lg:col-span-2 glass-panel p-5 border-[#16a34a]/25">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <div>
                    <h2 className="text-base font-bold text-[#0c2918] flex items-center gap-2">
                      <span>🌾</span> Live Field Block Health (25.0 Ha Total)
                    </h2>
                    <p className="text-xs text-[#3d664c]">
                      Multispectral NDVI & soil moisture updated from active drone & ground sensors
                    </p>
                  </div>
                  <span className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-[#16a34a]/10 text-[#15803d] font-semibold">
                    4 Active Blocks
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {blocks.map((block) => {
                    const isAlert = block.status === 'Water Stress';
                    const isWarn = block.status === 'Pest Watch';
                    const ndviPct = Math.round(block.ndvi * 100);
                    return (
                      <div
                        key={block.id}
                        className={`p-4 rounded-2xl border transition-all bg-white/75 ${
                          isAlert
                            ? 'border-red-400/60 shadow-sm'
                            : isWarn
                              ? 'border-amber-400/60 shadow-sm'
                              : 'border-[#16a34a]/20 hover:border-[#16a34a]/50'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div>
                            <div className="text-sm font-bold text-[#0c2918]">{block.name}</div>
                            <div className="text-[11px] text-[#3d664c]">
                              {block.crop} • <strong>{block.hectares} Ha</strong>
                            </div>
                          </div>
                          <BlockStatusBadge status={block.status} />
                        </div>

                        {/* NDVI Progress Bar */}
                        <div className="mt-3 mb-2">
                          <div className="flex justify-between text-xs mb-1">
                            <span className="text-[#3d664c] font-medium">NDVI Index</span>
                            <span className="font-mono font-bold text-[#0c2918]">{block.ndvi.toFixed(2)}</span>
                          </div>
                          <div className="w-full h-2 rounded-full bg-emerald-950/10 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                isAlert
                                  ? 'bg-red-500'
                                  : isWarn
                                    ? 'bg-amber-500'
                                    : 'bg-gradient-to-r from-[#16a34a] to-[#22c55e]'
                              }`}
                              style={{ width: `${ndviPct}%` }}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-2 text-[11px] pt-2 border-t border-[#16a34a]/10">
                          <div>
                            <span className="text-[#3d664c] block">Moisture</span>
                            <strong className={block.moisture < 32 ? 'text-red-600' : 'text-[#0c2918]'}>
                              {block.moisture}%
                            </strong>
                          </div>
                          <div>
                            <span className="text-[#3d664c] block">Temp</span>
                            <strong className="text-[#0c2918]">{block.tempC}°C</strong>
                          </div>
                          <div>
                            <span className="text-[#3d664c] block">Last Scan</span>
                            <strong className="text-[#15803d]">{block.lastScan}</strong>
                          </div>
                        </div>

                        {canModify && (
                          <button
                            onClick={() => launchZoneSurvey(block.prompt)}
                            className="mt-3 w-full py-1.5 px-3 rounded-xl bg-[#16a34a]/10 hover:bg-[#16a34a] text-[#15803d] hover:text-white text-xs font-semibold transition-all border border-[#16a34a]/25"
                          >
                            🛰 Dispatch Survey to {block.id} →
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Live UAV Coverage + Live Telemetry Stream */}
              <div className="space-y-5">
                {/* Active UAV Coverage Progress */}
                <div className="glass-panel p-5 border-[#16a34a]/25">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-[#0c2918] flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-ping" />
                      Active Drone Scan (MAV-01)
                    </h3>
                    <span className="text-[11px] font-mono font-bold text-[#15803d] bg-[#16a34a]/10 px-2 py-0.5 rounded">
                      SITL LIVE
                    </span>
                  </div>

                  <div className="flex justify-between items-baseline text-xs mb-1.5">
                    <span className="text-[#3d664c]">Field Coverage</span>
                    <span className="font-mono font-bold text-[#0c2918]">
                      {scannedHa} / 25.0 Ha ({coveragePct}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 bg-[#16a34a]/15 rounded-full overflow-hidden mb-3">
                    <div
                      className="h-full bg-gradient-to-r from-[#16a34a] to-[#84cc16] transition-all duration-500"
                      style={{ width: `${coveragePct}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 rounded-xl bg-white/70 border border-[#16a34a]/15">
                      <span className="text-[11px] text-[#3d664c] block">Active Sensor</span>
                      <strong className="text-[#0c2918]">NDVI + Thermal</strong>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white/70 border border-[#16a34a]/15">
                      <span className="text-[11px] text-[#3d664c] block">Geofence</span>
                      <strong className="text-[#15803d]">Armed • Locked</strong>
                    </div>
                  </div>
                </div>

                {/* Live Farm Alert & Telemetry Feed */}
                <div className="glass-panel p-5 border-[#16a34a]/25">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-[#0c2918] flex items-center gap-2">
                      <span>🔔</span> Live Monitoring Feed
                    </h3>
                    <span className="text-[10px] font-mono text-[#3d664c] uppercase">Real-time</span>
                  </div>

                  <div className="space-y-2 max-h-[270px] overflow-y-auto pr-1">
                    {liveEvents.map((ev, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-xl bg-white/75 border border-[#16a34a]/15 text-xs flex items-start gap-2.5"
                      >
                        <span
                          className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 ${
                            ev.level === 'alert'
                              ? 'bg-red-500 animate-pulse'
                              : ev.level === 'warn'
                                ? 'bg-amber-500'
                                : 'bg-[#16a34a]'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-bold text-[#0c2918]">{ev.source}</span>
                            <span className="text-[10px] font-mono text-[#3d664c]">{ev.time}</span>
                          </div>
                          <p className="text-[11px] text-[#3d664c] mt-0.5 leading-snug">{ev.message}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 4. Live Google Maps Farm Parcel View (Satellite / Hybrid / Terrain / Roadmap) */}
            <div className="glass-panel p-0 overflow-hidden border-[#16a34a]/25">
              <div className="px-5 py-3.5 bg-[#f2fdf5]/95 border-b border-[#16a34a]/20 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-[#0c2918] flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-ping" />
                    Live Google Maps • Farm Crop Health Overlay ({GOOGLE_MAP_LAYERS[farmMapLayer].label})
                  </h3>
                  <p className="text-[11px] text-[#3d664c]">
                    Real-time satellite parcel monitoring for Blocks A1–D4 (Godavari Delta North)
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={requestDeviceGps}
                    className="btn ghost text-xs py-1 px-3"
                    title="Center on current GPS location"
                  >
                    📍 My GPS
                  </button>
                  <div className="flex items-center gap-1 bg-white/80 p-1 rounded-xl border border-[#16a34a]/20">
                    {(Object.keys(GOOGLE_MAP_LAYERS) as GoogleMapLayer[]).map((key) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setFarmMapLayer(key)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                          farmMapLayer === key
                            ? 'bg-[#16a34a] text-white shadow-sm'
                            : 'text-[#3d664c] hover:text-[#0c2918] hover:bg-emerald-50'
                        }`}
                      >
                        {GOOGLE_MAP_LAYERS[key].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {FarmMapComponents ? (
                <FarmMapComponents.MapContainer
                  center={liveGps}
                  zoom={16}
                  style={{ height: '320px', width: '100%' }}
                >
                  <FarmGpsRecenter useMap={FarmMapComponents.useMap} center={liveGps} />
                  <FarmMapComponents.TileLayer
                    key={farmMapLayer}
                    attribution={GOOGLE_MAP_LAYERS[farmMapLayer].attribution}
                    url={GOOGLE_MAP_LAYERS[farmMapLayer].url}
                    maxZoom={21}
                  />
                  {gpsActive && (
                    <FarmMapComponents.CircleMarker
                      center={liveGps}
                      radius={7}
                      pathOptions={{ color: '#ffffff', fillColor: '#2563eb', fillOpacity: 1, weight: 2.5 }}
                    />
                  )}
                  {[
                    { bounds: [[16.5085, 80.6440], [16.5120, 80.6440], [16.5120, 80.6495], [16.5085, 80.6495]], color: '#22c55e' },
                    { bounds: [[16.5065, 80.6500], [16.5105, 80.6500], [16.5105, 80.6555], [16.5065, 80.6555]], color: '#ef4444' },
                    { bounds: [[16.5005, 80.6455], [16.5040, 80.6455], [16.5040, 80.6510], [16.5005, 80.6510]], color: '#f59e0b' },
                    { bounds: [[16.5045, 80.6390], [16.5080, 80.6390], [16.5080, 80.6435], [16.5045, 80.6435]], color: '#16a34a' },
                  ].map((parcel, idx) => (
                    <FarmMapComponents.Polygon
                      key={idx}
                      positions={parcel.bounds}
                      pathOptions={{ color: parcel.color, weight: 2, fillColor: parcel.color, fillOpacity: 0.3 }}
                    />
                  ))}
                </FarmMapComponents.MapContainer>
              ) : (
                <div className="p-8 text-center text-xs text-[#3d664c]">Loading Live Google Maps…</div>
              )}
            </div>

            {/* 5. Mission KPIs & Recent Missions */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <KpiCard
                icon="🎯"
                label="Total Missions"
                value={totalMissions.toString()}
                sub="Recorded surveys"
                color="#16a34a"
                loading={loadingMissions}
              />
              <KpiCard
                icon="✅"
                label="Approved Flights"
                value={approvedMissions.toString()}
                sub={`${totalMissions > 0 ? Math.round((approvedMissions / totalMissions) * 100) : 0}% approval rate`}
                color="#15803d"
                loading={loadingMissions}
              />
              <KpiCard
                icon="🌾"
                label="Hectares Logged"
                value={`${totalHectares.toFixed(1)}`}
                sub="Mission coverage"
                color="#22c55e"
                loading={loadingMissions}
              />
              <KpiCard
                icon="🔴"
                label="Flagged Stress Zones"
                value={totalStressZones.toString()}
                sub="Detected anomalies"
                color="#f97316"
                loading={loadingMissions}
              />
            </div>

            <div className="glass-panel p-5 border-[#16a34a]/20">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-[#0c2918] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#16a34a]/10 flex items-center justify-center text-xs">📋</span>
                  Recent Survey Missions
                </h3>
                <button
                  onClick={() => setActiveTab('history')}
                  className="text-xs text-[#15803d] hover:text-[#16a34a] font-semibold transition-colors"
                >
                  View Full History →
                </button>
              </div>
              {missions.length === 0 ? (
                <div className="text-center py-6 text-sm text-[#3d664c]">
                  No saved missions in this session yet.{' '}
                  {canModify && (
                    <button
                      onClick={() => setActiveTab('console')}
                      className="text-[#15803d] font-semibold underline hover:text-[#16a34a]"
                    >
                      Plan a new survey mission
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {missions.slice(0, 5).map((m, i) => (
                    <div
                      key={m.id || i}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/60 border border-[#16a34a]/15 hover:border-[#16a34a]/40 transition-all"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-lg">{m.status === 'approved' ? '✅' : m.status === 'rejected' ? '❌' : '⏳'}</span>
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-[#0c2918] truncate max-w-[360px]">
                            {m.command || `Mission #${m.id}`}
                          </div>
                          <div className="text-[11px] text-[#3d664c]">
                            {m.created_at ? new Date(m.created_at).toLocaleDateString() : 'Active session'} • {m.hectares || 25} Ha
                          </div>
                        </div>
                      </div>
                      <StatusBadge status={m.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ━━━ CONSOLE TAB ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        {activeTab === 'console' && (
          <div className="animate-fadeIn">
            <DashboardSection
              token={token}
              user={user}
              onLogout={onLogout}
              initialPrompt={consolePrompt}
            />
          </div>
        )}

        {/* ━━━ HISTORY TAB ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        {activeTab === 'history' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-[#0c2918] flex items-center gap-2">
                <span>📋</span> Mission History
              </h2>
              <button
                onClick={fetchMissions}
                className="btn ghost text-xs py-1.5 px-4"
                style={{ borderRadius: 9999 }}
              >
                ↻ Refresh
              </button>
            </div>

            <div className="glass-panel p-0 overflow-hidden border-[#16a34a]/20">
              {loadingMissions ? (
                <div className="p-12 text-center text-sm text-[#3d664c]">
                  <div className="animate-spin inline-block w-6 h-6 border-2 border-[#16a34a] border-t-transparent rounded-full mb-3" />
                  <div>Loading missions…</div>
                </div>
              ) : missions.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="text-4xl mb-3">📭</div>
                  <h4 className="text-lg font-bold text-[#0c2918] mb-2">No Mission Records</h4>
                  <p className="text-sm text-[#3d664c] max-w-md mx-auto mb-4">
                    {canModify
                      ? 'Your mission history will appear here after you create your first autonomous survey.'
                      : 'Missions will be listed once an operator creates them.'}
                  </p>
                  {canModify && (
                    <button
                      onClick={() => setActiveTab('console')}
                      className="btn text-xs py-2 px-5"
                    >
                      Create First Mission
                    </button>
                  )}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#16a34a]/15 bg-[#16a34a]/5">
                        <th className="py-3 px-4 font-semibold text-[#15803d]">#</th>
                        <th className="py-3 px-4 font-semibold text-[#15803d]">Command</th>
                        <th className="py-3 px-4 font-semibold text-[#15803d]">Status</th>
                        <th className="py-3 px-4 font-semibold text-[#15803d]">Hectares</th>
                        <th className="py-3 px-4 font-semibold text-[#15803d]">Stress Zones</th>
                        <th className="py-3 px-4 font-semibold text-[#15803d]">Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {missions.map((m, i) => (
                        <tr
                          key={m.id || i}
                          className="border-b border-[#16a34a]/10 hover:bg-white/50 transition-colors"
                        >
                          <td className="py-3 px-4 font-mono text-[#3d664c]">{i + 1}</td>
                          <td className="py-3 px-4 text-[#0c2918] max-w-[300px] truncate font-medium">
                            {m.command || `Mission #${m.id}`}
                          </td>
                          <td className="py-3 px-4">
                            <StatusBadge status={m.status} />
                          </td>
                          <td className="py-3 px-4 font-mono text-[#0c2918]">{m.hectares || 25.0} Ha</td>
                          <td className="py-3 px-4 font-mono text-[#0c2918]">{m.zones_count || 0}</td>
                          <td className="py-3 px-4 text-[#3d664c]">
                            {m.created_at ? new Date(m.created_at).toLocaleDateString() : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ━━━ FLEET TAB ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━ */}
        {activeTab === 'fleet' && (
          <div className="space-y-6 animate-fadeIn">
            <h2 className="text-xl font-bold text-[#0c2918] flex items-center gap-2">
              <span>✈</span> Fleet Status & Sensor Diagnostics
            </h2>

            <div className="glass-panel p-6 border-[#16a34a]/25 relative overflow-hidden">
              <div className="absolute -top-8 -right-8 w-32 h-32 bg-[#22c55e]/15 rounded-full blur-3xl pointer-events-none" />
              <div className="flex flex-wrap items-start gap-6">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#15803d] to-[#22c55e] flex items-center justify-center text-4xl shadow-lg shadow-emerald-900/20 flex-shrink-0">
                  🛩
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-bold text-[#0c2918] mb-1">MAV-01 • AgriPilot Primary</h3>
                  <p className="text-xs text-[#3d664c] mb-4">Enterprise Agricultural Survey UAV — Multispectral + Thermal + LiDAR</p>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <FleetDetailCard label="Flight Time" value="47 min" icon="⏱" />
                    <FleetDetailCard label="Max Altitude" value="120 m AGL" icon="📐" />
                    <FleetDetailCard label="Cruising Speed" value={`${droneSpeed} m/s`} icon="💨" />
                    <FleetDetailCard label="Battery" value={`${droneBattery}%`} icon="🔋" />
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="glass-panel p-5 border-[#16a34a]/20">
                <h4 className="text-sm font-bold text-[#0c2918] mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#16a34a]/10 flex items-center justify-center text-xs">🧭</span>
                  Avionics & Navigation
                </h4>
                <div className="space-y-2">
                  <FleetIndicator label="Autopilot" value="ArduPilot 4.5.2" status="ok" />
                  <FleetIndicator label="MAVLink" value="v2.0 / SITL Ready" status="ok" />
                  <FleetIndicator label="GPS" value="RTK Fixed (14 sat)" status="ok" />
                  <FleetIndicator label="IMU & Compass" value="Calibrated • Healthy" status="ok" />
                </div>
              </div>

              <div className="glass-panel p-5 border-[#16a34a]/20">
                <h4 className="text-sm font-bold text-[#0c2918] mb-3 flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#16a34a]/10 flex items-center justify-center text-xs">🛡</span>
                  Safety & Sensors
                </h4>
                <div className="space-y-2">
                  <FleetIndicator label="Geofence" value="Armed (25 Ha Polygon)" status="ok" />
                  <FleetIndicator label="DGCA Zone" value="Green Zone Cleared" status="ok" />
                  <FleetIndicator label="Multispectral" value="RedEdge-P Active" status="ok" />
                  <FleetIndicator label="Wind Check" value={`${windSpeed} m/s (Safe)`} status={windSpeed <= 5 ? 'ok' : 'warn'} />
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ── Dashboard Footer ───────────────────────────────────────────── */}
      <footer className="border-t border-[#16a34a]/15 py-4 px-6 text-center text-xs text-[#3d664c] font-mono bg-white/40 backdrop-blur-md">
        AgriPilot Live Farm Monitoring Dashboard • MAVLink 2.0 / QGC WPL 110 Compliant • DGCA Green Zone Safety Locked
      </footer>
    </div>
  );
};

/* ── Helper Sub-Components ─────────────────────────────────────────────── */

const FarmGpsRecenter: React.FC<{ useMap: any; center: [number, number] }> = ({ useMap, center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, 16);
  }, [center, map]);
  return null;
};

const LiveMetricCard: React.FC<{
  icon: string;
  label: string;
  value: string;
  status: string;
  statusOk: boolean;
}> = ({ icon, label, value, status, statusOk }) => (
  <div className="glass-panel p-4 border-[#16a34a]/20 hover:border-[#16a34a]/45 transition-all">
    <div className="flex items-center justify-between mb-2">
      <span className="text-lg">{icon}</span>
      <span
        className={`w-2 h-2 rounded-full ${
          statusOk ? 'bg-[#16a34a]' : 'bg-amber-500 animate-pulse'
        }`}
      />
    </div>
    <div className="text-xl font-extrabold text-[#0c2918] font-mono tracking-tight">{value}</div>
    <div className="text-[11px] font-semibold text-[#3d664c] uppercase tracking-wider mt-0.5">{label}</div>
    <div className={`text-[11px] font-medium mt-1 ${statusOk ? 'text-[#15803d]' : 'text-amber-700'}`}>
      {status}
    </div>
  </div>
);

const BlockStatusBadge: React.FC<{ status: FieldBlock['status'] }> = ({ status }) => {
  const styles: Record<FieldBlock['status'], string> = {
    Healthy: 'bg-emerald-500/15 text-emerald-700 border-emerald-500/30',
    Optimal: 'bg-green-500/15 text-green-800 border-green-500/30',
    'Water Stress': 'bg-red-500/15 text-red-700 border-red-500/30',
    'Pest Watch': 'bg-amber-500/15 text-amber-700 border-amber-500/30',
  };
  return (
    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${styles[status]}`}>
      {status}
    </span>
  );
};

const KpiCard: React.FC<{
  icon: string;
  label: string;
  value: string;
  sub: string;
  color: string;
  loading?: boolean;
}> = ({ icon, label, value, sub, color, loading }) => (
  <div className="glass-panel p-5 border-[#16a34a]/20 relative overflow-hidden group hover:border-[#16a34a]/40 transition-all">
    <div
      className="absolute top-0 right-0 w-16 h-16 rounded-full blur-2xl opacity-20 pointer-events-none"
      style={{ backgroundColor: color }}
    />
    <div className="flex items-start justify-between mb-3">
      <span className="w-10 h-10 rounded-xl flex items-center justify-center text-xl bg-white/80 border border-[#16a34a]/15 shadow-sm">
        {icon}
      </span>
    </div>
    <div className="text-2xl font-extrabold text-[#0c2918] tracking-tight">
      {loading ? (
        <span className="inline-block w-10 h-6 bg-[#16a34a]/10 rounded animate-pulse" />
      ) : (
        value
      )}
    </div>
    <div className="text-xs font-semibold text-[#3d664c] uppercase tracking-wider mt-1">{label}</div>
    <div className="text-[11px] text-[#15803d] mt-0.5">{sub}</div>
  </div>
);

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const cfg: Record<string, { bg: string; text: string; label: string }> = {
    planned: { bg: 'bg-blue-500/15', text: 'text-blue-700', label: 'Planned' },
    approved: { bg: 'bg-emerald-500/15', text: 'text-emerald-700', label: 'Approved' },
    rejected: { bg: 'bg-red-500/15', text: 'text-red-700', label: 'Rejected' },
    in_progress: { bg: 'bg-amber-500/15', text: 'text-amber-700', label: 'In Progress' },
  };
  const s = cfg[status] || { bg: 'bg-gray-500/15', text: 'text-gray-600', label: status };
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold ${s.bg} ${s.text} border border-current/20`}>
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {s.label}
    </span>
  );
};

const FleetIndicator: React.FC<{ label: string; value: string; status: 'ok' | 'warn' | 'error' }> = ({
  label,
  value,
  status,
}) => (
  <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/60 border border-[#16a34a]/10">
    <span className="text-xs text-[#3d664c]">{label}</span>
    <span className="flex items-center gap-1.5 text-xs font-semibold text-[#0c2918]">
      <span
        className={`w-2 h-2 rounded-full ${
          status === 'ok'
            ? 'bg-[#16a34a]'
            : status === 'warn'
              ? 'bg-amber-500 animate-pulse'
              : 'bg-red-500 animate-pulse'
        }`}
      />
      {value}
    </span>
  </div>
);

const FleetDetailCard: React.FC<{ label: string; value: string; icon: string }> = ({ label, value, icon }) => (
  <div className="p-3 rounded-xl bg-white/60 border border-[#16a34a]/10 text-center">
    <div className="text-lg mb-1">{icon}</div>
    <div className="text-sm font-bold text-[#0c2918]">{value}</div>
    <div className="text-[11px] text-[#3d664c]">{label}</div>
  </div>
);

export default DashboardPage;
