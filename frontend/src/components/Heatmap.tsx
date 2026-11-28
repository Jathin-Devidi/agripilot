import React, { useEffect, useState } from 'react';

interface Zone {
  cell_bounds: [number, number, number, number];
  stress_score: number;
  classification: string;
  confidence: number;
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

  useEffect(() => {
    if (!approved) {
      setZones([]);
      return;
    }
    const fetchZones = async () => {
      setLoading(true);
      try {
        const resp = await fetch(`/api/missions/${missionId}/zones`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (resp.ok) {
          const data = await resp.json();
          setZones(data);
        }
      } finally {
        setLoading(false);
      }
    };
    fetchZones();
  }, [missionId, token, approved]);

  if (!approved) return null;
  if (loading) return <p className="mt-4">Loading zones...</p>;
  if (zones.length === 0) return null;

  const getColor = (score: number) => {
    if (score >= 0.66) return 'bg-red-500 text-white';
    if (score >= 0.33) return 'bg-yellow-400 text-black';
    return 'bg-green-500 text-white';
  };

  return (
    <div className="my-4 p-4 border rounded bg-white">
      <h2 className="font-semibold mb-2">Field Stress Heatmap (Click a zone for advice)</h2>
      <div className="grid grid-cols-4 gap-2">
        {zones.map((z, idx) => (
          <button
            key={idx}
            onClick={() => onSelectZone?.(idx)}
            className={`p-2 rounded text-xs text-left ${getColor(z.stress_score)}`}
          >
            <div className="font-bold">Zone {idx + 1}</div>
            <div>{z.classification} ({Math.round(z.confidence * 100)}%)</div>
            <div>Stress: {z.stress_score.toFixed(2)}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Heatmap;
