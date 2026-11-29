import React, { useEffect, useState } from 'react';

interface HeroSectionProps {
  userEmail?: string;
  userRole?: string;
  onLogout?: () => void;
  onOpenAuth: (mode: 'login' | 'register') => void;
  onSelectPrompt?: (prompt: string) => void;
  onNavigateConsole?: (prompt?: string) => void;
  onNavigateDashboard?: () => void;
}

type SensorMode = 'ndvi' | 'lidar' | 'thermal';

const SENSOR_CONFIGS: Record<SensorMode, {
  name: string;
  wavelength: string;
  beamColor: string;
  rayColor: string;
  footprintBorder: string;
  footprintBg: string;
  hudTag: string;
}> = {
  ndvi: {
    name: 'Multispectral NDVI',
    wavelength: '780nm / 840nm RedEdge',
    beamColor: 'rgba(56, 189, 248, 0.22)',
    rayColor: '#38bdf8',
    footprintBorder: '#38bdf8',
    footprintBg: 'rgba(16, 185, 129, 0.25)',
    hudTag: 'CHLOROPHYLL DENSITY',
  },
  lidar: {
    name: 'LiDAR Terrain Mesh',
    wavelength: '905nm Pulse Time-of-Flight',
    beamColor: 'rgba(198, 244, 50, 0.22)',
    rayColor: '#c6f432',
    footprintBorder: '#c6f432',
    footprintBg: 'rgba(198, 244, 50, 0.18)',
    hudTag: 'SURFACE TOPOGRAPHY',
  },
  thermal: {
    name: 'Thermal IR Moisture',
    wavelength: '8-14μm LWIR Radiometric',
    beamColor: 'rgba(244, 63, 94, 0.22)',
    rayColor: '#f43f5e',
    footprintBorder: '#f43f5e',
    footprintBg: 'rgba(245, 158, 11, 0.25)',
    hudTag: 'TRANSPIRATION DEFICIT',
  },
};

const SAMPLE_PROMPTS = [
  "Survey north field for early drought stress at 40m",
  "Scan 20-acre paddy parcel for pest infestation",
  "Full coverage NDVI survey with 70% overlap"
];

const HeroSection: React.FC<HeroSectionProps> = ({
  userEmail,
  userRole,
  onLogout,
  onOpenAuth,
  onSelectPrompt,
  onNavigateConsole,
  onNavigateDashboard,
}) => {
  const [alt, setAlt] = useState('42.4');
  const [bat, setBat] = useState(86);
  const [speed, setSpeed] = useState('5.1');
  const [sensorMode, setSensorMode] = useState<SensorMode>('ndvi');

  // Drone flight position simulation across field (0% to 100%)
  const [droneX, setDroneX] = useState(20);
  const [droneY, setDroneY] = useState(25);
  const [banking, setBanking] = useState(6);
  
  // Real-time calculated area metrics
  const [scannedHa, setScannedHa] = useState(8.4);
  const [distanceM, setDistanceM] = useState(412);
  const [waypointsPassed, setWaypointsPassed] = useState(3);
  const totalHa = 25.0;

  // Drone autonomous flight loop across field
  useEffect(() => {
    let t = 0;
    const interval = setInterval(() => {
      t += 0.05;
      const newX = 50 + Math.sin(t) * 35; // sweeps between 15% and 85%
      const newY = 22 + Math.abs(Math.sin(t * 0.35)) * 14;
      const bankAngle = Math.cos(t) > 0 ? 8 : -8;

      setDroneX(newX);
      setDroneY(newY);
      setBanking(bankAngle);

      setScannedHa((prev) => {
        const next = prev + 0.04;
        return next > totalHa ? 4.2 : parseFloat(next.toFixed(2));
      });

      setDistanceM((prev) => (prev > 1600 ? 120 : prev + 3));
      setWaypointsPassed((prev) => (prev >= 12 ? 1 : prev + (Math.floor(t) % 6 === 0 ? 1 : 0)));

      setAlt((42 + Math.sin(t * 1.5) * 1.4).toFixed(1));
      setSpeed((5.0 + Math.cos(t * 2) * 0.3).toFixed(1));
      if (Math.floor(t * 10) % 50 === 0) {
        setBat((prev) => (prev > 20 ? prev - 1 : prev));
      }
    }, 100);

    return () => clearInterval(interval);
  }, []);

  const currentSensor = SENSOR_CONFIGS[sensorMode];
  const coveragePercent = Math.min(100, Math.round((scannedHa / totalHa) * 100));

  const footprintX = droneX;
  const footprintY = 72;
  const footprintW = 140;
  const footprintH = 75;

  return (
    <>
      {/* ── Ambient Glowing Orbs for Glassmorphism ─────────────────────── */}
      <div className="ambient-orb orb-1" aria-hidden="true" />
      <div className="ambient-orb orb-2" aria-hidden="true" />
      <div className="ambient-orb orb-3" aria-hidden="true" />

      {/* ── Floating Frosted Glass Navigation Bar with Sign In / Register ─ */}
      <nav className="gnav" role="navigation">
        <a className="glogo" href="#top" aria-label="AgriPilot Home">
          <img
            src="/logo.png"
            alt="AgriPilot"
            className="h-10 sm:h-11 w-auto object-contain drop-shadow-sm"
          />
        </a>

        <div className="gl">
          <a href="#visualizer">Flight Scanner</a>
          <a href="#how">5 Agents</a>
          <a href="#gallery">Aerial Imagery</a>
          <a
            href="#console"
            onClick={(e) => {
              e.preventDefault();
              onNavigateConsole?.();
            }}
          >
            Console
          </a>
          <a href="#contact">Contact</a>
        </div>

        {/* Top Navbar Authentication Controls */}
        <div className="flex items-center gap-2.5">
          {userEmail ? (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onNavigateDashboard?.()}
                className="glass-pill text-xs py-1.5 px-3 hover:border-[#16a34a]/60 cursor-pointer"
                title="Go to Dashboard"
              >
                <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-pulse" />
                <span className="text-[#0c2918] max-w-[120px] truncate">{userEmail}</span>
                <span className="text-[#15803d] font-bold uppercase ml-1">{userRole}</span>
              </button>
              {onLogout && (
                <button
                  onClick={onLogout}
                  className="btn ghost text-xs py-1.5 px-3"
                  style={{ borderRadius: 9999 }}
                >
                  Logout
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="btn ghost text-xs py-1.5 px-4 font-semibold text-[#14532d] hover:text-[#16a34a]"
                style={{ borderRadius: 9999 }}
              >
                Sign In
              </button>
              <button
                onClick={() => onOpenAuth('register')}
                className="btn text-xs py-1.5 px-4 shadow-sm"
                style={{ borderRadius: 9999 }}
              >
                Demo Login
              </button>
            </div>
          )}
        </div>
      </nav>

      {/* ── Main Hero with Light Green Glassmorphic Farm Field Backdrop ── */}
      <header className="hero-glass" id="top">
        {/* Real Farm Field Image with Light Green Frosted Glass Overlay */}
        <div className="hero-field-backdrop" aria-hidden="true" />
        <div className="hero-grid-bg" />

        {/* Large Decorative Transparent Watermark Typography */}
        <div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[13vw] font-black watermark-text opacity-50 tracking-tight pointer-events-none select-none z-0"
          aria-hidden="true"
        >
          AGRIPILOT
        </div>

        <div className="wrap relative z-10">
          <div className="max-w-3xl mx-auto text-center mb-10">
            {/* Pill Badge */}
            <div className="inline-flex mb-6">
              <span className="glass-pill glass-pill-lime font-semibold">
                <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-ping" />
                Autonomous Field Area Calculation • 5 Coordinated AI Agents
              </span>
            </div>

            {/* ── Transparent Typography (Field Image Shines Through) ── */}
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight leading-[1.05] mb-6">
              <span className="text-transparent-glass block">
                Autonomous Drones
              </span>
              <span className="text-transparent-stroke block mt-2">
                Scanning Field Health
              </span>
            </h1>

            {/* Subtitle with Frosted Clarity over Clear Field Background */}
            <p className="text-base sm:text-xl text-[#0c2918] font-medium max-w-2xl mx-auto leading-relaxed mb-8 bg-white/65 backdrop-blur-md px-6 py-3 rounded-2xl border border-[#16a34a]/20 shadow-sm">
              Describe your field in conversational English, Telugu, or Hindi. Watch the UAV autonomously sweep across crop acreage, calculate parcel area in real time, and pinpoint stress with multispectral rays.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-4 mb-8">
              <button
                onClick={() => onNavigateConsole?.()}
                className="btn text-base py-3.5 px-7 cursor-pointer"
              >
                {userEmail ? 'Open Flight Console' : 'Launch Flight Console'}
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M5 12h14M12 5l7 7-7 7"/>
                </svg>
              </button>
              <a href="#visualizer" className="btn ghost text-base py-3.5 px-6">
                Watch Live Field Scan
              </a>
            </div>

            {/* Quick Prompts */}
            <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
              <span className="text-xs text-[#3d664c] font-semibold mr-1">Quick prompts:</span>
              {SAMPLE_PROMPTS.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => {
                    onSelectPrompt?.(prompt);
                    onNavigateConsole?.(prompt);
                  }}
                  className="glass-pill text-xs py-1 px-3 hover:border-[#16a34a]/60 hover:text-[#15803d] transition-all cursor-pointer text-left"
                >
                  "{prompt}"
                </button>
              ))}
            </div>
          </div>

          {/* ── DRONE FLIGHT ON GLASSMORPHIC FIELD WITH SENSOR RAYS ────────── */}
          <div id="visualizer" className="field-stage-container">
            {/* Real Crop Field Photographic Layer */}
            <div className="stage-field-bg" />
            <div className="stage-glass-veil" />
            <div className="geofence-boundary" />

            {/* Painted Swaths on Ground */}
            <div
              className="surveyed-swaths"
              style={{ ['--scan-progress' as any]: `${coveragePercent}%` }}
            />

            {/* SVG Sensor Rays Projecting from Drone to Ground */}
            <svg
              className="absolute inset-0 w-full h-full pointer-events-none z-10"
              preserveAspectRatio="none"
              viewBox="0 0 1000 500"
            >
              <defs>
                <linearGradient id="sensorConeGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={currentSensor.rayColor} stopOpacity="0.6" />
                  <stop offset="35%" stopColor={currentSensor.rayColor} stopOpacity="0.28" />
                  <stop offset="70%" stopColor={currentSensor.rayColor} stopOpacity="0.14" />
                  <stop offset="100%" stopColor={currentSensor.rayColor} stopOpacity="0.04" />
                </linearGradient>

                <linearGradient id="rayBeamGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
                  <stop offset="30%" stopColor={currentSensor.rayColor} stopOpacity="0.85" />
                  <stop offset="100%" stopColor={currentSensor.rayColor} stopOpacity="0.25" />
                </linearGradient>
              </defs>

              {/* Volumetric Laser Projection Frustum Cone (Wireframe 3D Pyramid) */}
              <polygon
                points={`
                  ${droneX * 10},${droneY * 5 + 28} 
                  ${footprintX * 10 - footprintW * 0.75},${footprintY * 5 + footprintH * 0.6} 
                  ${footprintX * 10 + footprintW * 0.75},${footprintY * 5 + footprintH * 0.6}
                `}
                fill="url(#sensorConeGrad)"
              />

              {/* Intermediate Wireframe Longitudinal Grid Rays (Image 1 Style) */}
              <line
                x1={droneX * 10}
                y1={droneY * 5 + 28}
                x2={footprintX * 10 - footprintW * 0.35}
                y2={footprintY * 5 + footprintH * 0.55}
                stroke={currentSensor.rayColor}
                strokeWidth="1"
                strokeDasharray="4 2"
                opacity="0.65"
              />
              <line
                x1={droneX * 10}
                y1={droneY * 5 + 28}
                x2={footprintX * 10}
                y2={footprintY * 5 + footprintH * 0.6}
                stroke={currentSensor.rayColor}
                strokeWidth="1.2"
                strokeDasharray="5 2.5"
                opacity="0.75"
              />
              <line
                x1={droneX * 10}
                y1={droneY * 5 + 28}
                x2={footprintX * 10 + footprintW * 0.35}
                y2={footprintY * 5 + footprintH * 0.55}
                stroke={currentSensor.rayColor}
                strokeWidth="1"
                strokeDasharray="4 2"
                opacity="0.65"
              />

              {/* Transverse Frustum Cross-Section Scanning Slices (3D Depth Rings) */}
              <ellipse
                cx={droneX * 10 + (footprintX * 10 - droneX * 10) * 0.35}
                cy={(droneY * 5 + 28) + (footprintY * 5 - (droneY * 5 + 28)) * 0.35}
                rx={footprintW * 0.28}
                ry={footprintH * 0.12}
                fill="none"
                stroke={currentSensor.rayColor}
                strokeWidth="1.2"
                className="frustum-scan-ring"
                opacity="0.7"
              />
              <ellipse
                cx={droneX * 10 + (footprintX * 10 - droneX * 10) * 0.65}
                cy={(droneY * 5 + 28) + (footprintY * 5 - (droneY * 5 + 28)) * 0.65}
                rx={footprintW * 0.52}
                ry={footprintH * 0.22}
                fill="none"
                stroke={currentSensor.rayColor}
                strokeWidth="1.4"
                className="frustum-scan-ring"
                opacity="0.8"
              />

              {/* 4 Boundary Laser Rays from Gimbal to Ground Corners */}
              <line
                x1={droneX * 10}
                y1={droneY * 5 + 28}
                x2={footprintX * 10 - footprintW * 0.7}
                y2={footprintY * 5 - footprintH * 0.3}
                stroke="url(#rayBeamGrad)"
                strokeWidth="1.8"
                className="sensor-ray-line"
              />
              <line
                x1={droneX * 10}
                y1={droneY * 5 + 28}
                x2={footprintX * 10 + footprintW * 0.7}
                y2={footprintY * 5 - footprintH * 0.3}
                stroke="url(#rayBeamGrad)"
                strokeWidth="1.8"
                className="sensor-ray-line"
              />
              <line
                x1={droneX * 10}
                y1={droneY * 5 + 28}
                x2={footprintX * 10 - footprintW * 0.75}
                y2={footprintY * 5 + footprintH * 0.6}
                stroke="url(#rayBeamGrad)"
                strokeWidth="2.2"
                className="sensor-ray-line"
              />
              <line
                x1={droneX * 10}
                y1={droneY * 5 + 28}
                x2={footprintX * 10 + footprintW * 0.75}
                y2={footprintY * 5 + footprintH * 0.6}
                stroke="url(#rayBeamGrad)"
                strokeWidth="2.2"
                className="sensor-ray-line"
              />

              {/* Central Precision LiDAR Targeting Laser */}
              <line
                x1={droneX * 10}
                y1={droneY * 5 + 28}
                x2={footprintX * 10}
                y2={footprintY * 5}
                stroke="#c6f432"
                strokeWidth="2.2"
                strokeDasharray="4 2"
                opacity="0.95"
              />
            </svg>

            {/* Ground Footprint Target Area with Live Multispectral NDVI / Thermal Heatmap */}
            <div
              className="ground-footprint z-10"
              style={{
                left: `${footprintX}%`,
                top: `${footprintY}%`,
                width: `${footprintW}px`,
                height: `${footprintH}px`,
                borderColor: currentSensor.footprintBorder,
                background: currentSensor.footprintBg,
              }}
            >
              {/* Dynamic False-Color Heatmap Matrix matching Reference Image 1 */}
              <div className="ndvi-heatmap-projection">
                {Array.from({ length: 40 }).map((_, cellIdx) => {
                  let cellColor = '#22c55e';
                  if (sensorMode === 'ndvi') {
                    // Pattern of crop health: green rows with yellow/orange/red stress patches
                    const stressMap: Record<number, string> = {
                      11: '#f97316', 12: '#ef4444', 19: '#eab308', 20: '#f97316', 
                      21: '#ef4444', 27: '#eab308', 28: '#f97316', 4: '#eab308',
                      13: '#f97316', 35: '#eab308', 36: '#f97316',
                    };
                    cellColor = stressMap[cellIdx] || ((cellIdx % 2 === 0) ? '#16a34a' : '#22c55e');
                  } else if (sensorMode === 'lidar') {
                    const lidarMap = ['#06b6d4', '#10b981', '#84cc16', '#c6f432', '#a3e635'];
                    cellColor = lidarMap[cellIdx % lidarMap.length];
                  } else {
                    const thermalMap = ['#312e81', '#4c1d95', '#be185d', '#f43f5e', '#fbbf24'];
                    cellColor = thermalMap[cellIdx % thermalMap.length];
                  }
                  return (
                    <div
                      key={cellIdx}
                      className="ndvi-cell"
                      style={{ backgroundColor: cellColor, opacity: 0.72 }}
                    />
                  );
                })}
              </div>

              {/* Wireframe Crosshair Grid Reticle */}
              <div className="absolute top-1 left-1 w-2.5 h-2.5 border-t-2 border-l-2 border-white/90" />
              <div className="absolute top-1 right-1 w-2.5 h-2.5 border-t-2 border-r-2 border-white/90" />
              <div className="absolute bottom-1 left-1 w-2.5 h-2.5 border-b-2 border-l-2 border-white/90" />
              <div className="absolute bottom-1 right-1 w-2.5 h-2.5 border-b-2 border-r-2 border-white/90" />
              
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="w-4 h-0.5 bg-[#c6f432] shadow-sm" />
                <span className="w-0.5 h-4 bg-[#c6f432] shadow-sm absolute" />
              </div>

              <div className="radar-sweep" />

              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-mono font-bold text-white bg-black/85 px-2.5 py-0.5 rounded border border-white/20 shadow-lg">
                SWATH: 36.4m • {currentSensor.hudTag}
              </div>
            </div>

            {/* ── PHOTOREALISTIC ENTERPRISE AGRICULTURAL DRONE (DJI Matrice Class) ── */}
            <div
              className="absolute z-20 pointer-events-none transition-all duration-100 ease-linear"
              style={{
                left: `${droneX}%`,
                top: `${droneY}%`,
                transform: `translate(-50%, -50%) rotate(${banking}deg)`,
                filter: 'drop-shadow(0 25px 35px rgba(0, 0, 0, 0.85)) drop-shadow(0 10px 15px rgba(0, 0, 0, 0.6))',
              }}
            >
              <div className="relative w-[240px] sm:w-[270px] select-none">
                {/* High-Resolution Industrial Drone Cutout */}
                <img
                  src="/drone-realistic.png"
                  alt="Enterprise Agricultural Survey Drone in Flight"
                  className="w-full h-auto block transform hover:scale-105 transition-transform"
                  draggable={false}
                />

                {/* Animated Propeller Blur Disks Over Motors */}
                <div 
                  className="absolute top-[8%] left-[7%] w-[24%] h-[12%] rounded-full rotor-spin opacity-65 pointer-events-none"
                  style={{ background: `radial-gradient(ellipse, ${currentSensor.rayColor}55 0%, rgba(255,255,255,0.4) 30%, transparent 70%)` }}
                />
                <div 
                  className="absolute top-[8%] right-[7%] w-[24%] h-[12%] rounded-full rotor-spin opacity-65 pointer-events-none"
                  style={{ background: `radial-gradient(ellipse, ${currentSensor.rayColor}55 0%, rgba(255,255,255,0.4) 30%, transparent 70%)` }}
                />
                <div 
                  className="absolute bottom-[28%] left-[2%] w-[28%] h-[14%] rounded-full rotor-spin opacity-75 pointer-events-none"
                  style={{ background: `radial-gradient(ellipse, ${currentSensor.rayColor}66 0%, rgba(255,255,255,0.45) 30%, transparent 70%)` }}
                />
                <div 
                  className="absolute bottom-[28%] right-[2%] w-[28%] h-[14%] rounded-full rotor-spin opacity-75 pointer-events-none"
                  style={{ background: `radial-gradient(ellipse, ${currentSensor.rayColor}66 0%, rgba(255,255,255,0.45) 30%, transparent 70%)` }}
                />

                {/* Port (Red) & Starboard (Green) Aviation Navigation Strobes */}
                <span className="absolute top-[48%] left-[16%] w-2 h-2 rounded-full bg-red-500 shadow-[0_0_10px_#ef4444] animate-ping" />
                <span className="absolute top-[48%] left-[16%] w-1.5 h-1.5 rounded-full bg-red-400" />
                
                <span className="absolute top-[48%] right-[16%] w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#10b981] animate-ping" />
                <span className="absolute top-[48%] right-[16%] w-1.5 h-1.5 rounded-full bg-emerald-300" />

                {/* Central Optical Gimbal Flare (Synced with Sensor Mode) */}
                <div
                  className="absolute bottom-[26%] left-1/2 -translate-x-1/2 w-4 h-4 rounded-full pointer-events-none animate-pulse"
                  style={{
                    background: `radial-gradient(circle, #ffffff 15%, ${currentSensor.rayColor} 65%, transparent 100%)`,
                    boxShadow: `0 0 14px ${currentSensor.rayColor}`,
                  }}
                />

                {/* Downward Ambient Spotlight Cone from Gimbal */}
                <div
                  className="absolute bottom-[10%] left-1/2 -translate-x-1/2 w-8 h-2 rounded-full blur-[2px] opacity-80"
                  style={{ backgroundColor: currentSensor.rayColor }}
                />
              </div>
            </div>

            {/* Area Calculation HUD */}
            <div className="absolute left-4 top-4 glass-panel p-3.5 max-w-[280px] z-20 text-xs">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="flex items-center gap-1.5 font-bold font-mono text-[#15803d]">
                  <span className="w-2 h-2 rounded-full bg-[#16a34a] animate-ping" />
                  AREA CALCULATOR
                </span>
                <span className="text-[10px] bg-[#16a34a]/15 px-1.5 py-0.5 rounded text-[#15803d] font-bold font-mono">
                  ACTIVE
                </span>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-baseline">
                  <span className="text-[#3d664c]">Calculated Area:</span>
                  <span className="font-mono font-bold text-[#0c2918] text-sm">
                    {scannedHa} <span className="text-[#16a34a] text-xs">/ {totalHa} Ha</span>
                  </span>
                </div>

                <div className="w-full bg-[#16a34a]/15 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#16a34a] to-[#84cc16] transition-all duration-300"
                    style={{ width: `${coveragePercent}%` }}
                  />
                </div>

                <div className="flex justify-between text-[11px] text-[#3d664c] pt-1">
                  <span>Coverage: <strong className="text-[#0c2918]">{coveragePercent}%</strong></span>
                  <span>Swath: <strong className="text-[#0c2918]">{waypointsPassed}/12 wps</strong></span>
                </div>
              </div>
            </div>

            {/* Sensor Switcher */}
            <div className="absolute right-4 top-4 glass-panel p-2.5 z-20 hidden sm:flex flex-col gap-1.5">
              <span className="text-[10px] font-mono font-semibold text-[#3d664c] px-1 uppercase tracking-wider">
                Active Sensor Rays
              </span>
              <div className="flex items-center gap-1.5">
                {(['ndvi', 'lidar', 'thermal'] as SensorMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setSensorMode(mode)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                      sensorMode === mode
                        ? 'bg-[#16a34a] text-white font-bold shadow-md'
                        : 'bg-white/60 hover:bg-white text-[#14532d]'
                    }`}
                  >
                    {mode.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Flight Telemetry Tape */}
            <div className="absolute left-4 right-4 bottom-4 glass-panel py-2 px-4 z-20 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5 text-[#15803d] font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a] animate-pulse" />
                  FLIGHT MAV-01
                </span>
                <span className="text-[#3d664c]/40 hidden sm:inline">|</span>
                <span className="text-[#3d664c]">ALT <strong className="text-[#0c2918]">{alt}m</strong></span>
                <span className="text-[#3d664c]">SPD <strong className="text-[#0c2918]">{speed}m/s</strong></span>
                <span className="text-[#3d664c]">BAT <strong className="text-[#16a34a]">{bat}%</strong></span>
                <span className="text-[#3d664c] hidden md:inline">DIST <strong className="text-[#0c2918]">{distanceM}m</strong></span>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[#3d664c] hidden lg:inline">{currentSensor.wavelength}</span>
                <span className="px-2 py-0.5 rounded bg-[#16a34a]/15 text-[#15803d] border border-[#16a34a]/30 font-semibold text-[11px]">
                  GEOFENCE LOCKED
                </span>
              </div>
            </div>
          </div>

          {/* Metric Glass Counter Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
            <div className="stat-glass-card">
              <div className="stat-num">{scannedHa} Ha</div>
              <div className="text-xs uppercase tracking-wider text-[#3d664c] font-semibold">Area Calculated</div>
              <div className="text-[11px] text-[#15803d] font-medium mt-1">Real-time GPS parcel mesh</div>
            </div>
            <div className="stat-glass-card">
              <div className="stat-num">99.8%</div>
              <div className="text-xs uppercase tracking-wider text-[#3d664c] font-semibold">Safety Assurance</div>
              <div className="text-[11px] text-[#15803d] font-medium mt-1">Zero geofence violation</div>
            </div>
            <div className="stat-glass-card">
              <div className="stat-num">4× Faster</div>
              <div className="text-xs uppercase tracking-wider text-[#3d664c] font-semibold">Field Surveying</div>
              <div className="text-[11px] text-[#15803d] font-medium mt-1">Boustrophedon sweep paths</div>
            </div>
            <div className="stat-glass-card">
              <div className="stat-num">3 Dialects</div>
              <div className="text-xs uppercase tracking-wider text-[#3d664c] font-semibold">Multilingual Care</div>
              <div className="text-[11px] text-[#15803d] font-medium mt-1">English, Telugu, Hindi</div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
};

export default HeroSection;
