import React, { useEffect, useState } from 'react';
import API_BASE from '../api';
import { getLocalMission } from '../utils/missionSimulator';

interface Zone {
  cell_bounds: [number, number, number, number];
  stress_score: number;
  classification: string;
  confidence: number;
  ndvi?: number;
  soil_moisture_pct?: number;
  canopy_temp_c?: number;
}

interface HeatmapProps {
  missionId: string;
  token: string;
  approved: boolean;
  onSelectZone?: (index: number) => void;
}

const Heatmap: React.FC<HeatmapProps> = ({ missionId, token, approved, onSelectZone }) => {
  const [zones, setZones] = useState<Zone[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<number>(0);

  useEffect(() => {
    if (!approved) {
      setZones([]);
      return;
    }
    const local = getLocalMission(missionId);
    if (local) {
      setZones(local.zones);
      return;
    }

    const fetchZones = async () => {
      setLoading(true);
      try {
        const resp = await fetch(`${API_BASE}/missions/${missionId}/zones`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (resp.ok) setZones(await resp.json());
      } finally {
        setLoading(false);
      }
    };
    fetchZones();
  }, [missionId, token, approved]);

  if (!approved) return null;
  if (loading) {
    return (
      <div className="glass-panel p-5 text-sm text-[#3d664c]">
        Analyzing crop health &amp; soil moisture across all boundary zones…
      </div>
    );
  }
  if (zones.length === 0) return null;

  const healthyCount = zones.filter((z) => z.stress_score < 0.33).length;
  const moderateCount = zones.filter((z) => z.stress_score >= 0.33 && z.stress_score < 0.66).length;
  const highCount = zones.filter((z) => z.stress_score >= 0.66).length;
  const avgStress = zones.reduce((acc, z) => acc + z.stress_score, 0) / zones.length;
  const healthPct = Math.round((1 - avgStress) * 100);
  const avgMoisture = (
    zones.reduce((acc, z) => acc + (z.soil_moisture_pct ?? 40), 0) / zones.length
  ).toFixed(1);

  const cardStyle = (score: number) => {
    if (score >= 0.66) {
      return 'bg-red-500/15 border-red-500/40 text-red-800';
    }
    if (score >= 0.33) {
      return 'bg-amber-500/15 border-amber-500/40 text-amber-800';
    }
    return 'bg-emerald-500/15 border-emerald-500/40 text-emerald-800';
  };

  return (
    <div className="glass-panel p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-lg font-bold text-[#0c2918]">
            Detected Crop Health &amp; Soil Moisture ({zones.length} Zones Inside Boundary)
          </h3>
          <p className="text-xs text-[#3d664c]">
            Click any zone below to view preventive advice for detected issues.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="px-3 py-1 rounded-full bg-[#16a34a]/15 text-[#15803d] border border-[#16a34a]/30">
            Crop Health: {healthPct}%
          </span>
          <span className="px-3 py-1 rounded-full bg-sky-500/15 text-sky-800 border border-sky-500/30">
            Avg Soil Moisture: {avgMoisture}%
          </span>
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-800">
            {healthyCount} Healthy
          </span>
          <span className="px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-800">
            {moderateCount} Moderate
          </span>
          <span className="px-2.5 py-1 rounded-full bg-red-500/15 text-red-800">
            {highCount} High Risk
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        {zones.map((z, idx) => (
          <button
            key={idx}
            onClick={() => {
              setSelected(idx);
              onSelectZone?.(idx);
            }}
            className={`rounded-xl p-3 border text-left transition-all cursor-pointer ${cardStyle(z.stress_score)} ${
              selected === idx ? 'ring-2 ring-[#16a34a] ring-offset-1' : ''
            }`}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-bold text-xs">Zone {idx + 1}</span>
              <span className="font-mono text-[11px] font-bold">
                NDVI {(z.ndvi ?? (0.9 - z.stress_score * 0.5)).toFixed(2)}
              </span>
            </div>
            <div className="text-xs font-medium opacity-90">{z.classification}</div>
            <div className="text-[11px] opacity-80 mt-0.5 flex justify-between">
              <span>Moisture: {(z.soil_moisture_pct ?? 40).toFixed(0)}%</span>
              <span>Stress {(z.stress_score * 100).toFixed(0)}%</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Heatmap;
