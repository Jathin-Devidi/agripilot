import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import API_BASE from '../api';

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
  const [zones, setZones]     = useState<Zone[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<number>(0);

  useEffect(() => {
    if (!approved) { setZones([]); return; }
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
  if (loading)   return <div className="card-ui" style={{ color: 'var(--muted)', padding: 20 }}>Loading zones…</div>;
  if (zones.length === 0) return null;

  const bg = (score: number) => {
    if (score >= 0.66) return { background: 'rgba(255,59,47,0.2)',  border: '1px solid rgba(255,59,47,0.4)',  color: '#ff6b6b' };
    if (score >= 0.33) return { background: 'rgba(255,176,46,0.2)', border: '1px solid rgba(255,176,46,0.4)', color: '#ffb02e' };
    return               { background: 'rgba(59,224,108,0.2)',  border: '1px solid rgba(59,224,108,0.4)',  color: '#3be06c' };
  };

  return (
    <div className="card-ui" style={{ marginBottom: 20 }}>
      <h3 style={{ marginBottom: 12, fontSize: 16, fontWeight: 600 }}>
        Field Stress Heatmap
      </h3>
      <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 16 }}>
        Click a zone to get treatment advice.
      </p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8 }}>
        {zones.map((z, idx) => (
          <button
            key={idx}
            onClick={() => { setSelected(idx); onSelectZone?.(idx); }}
            style={{
              ...bg(z.stress_score),
              borderRadius: 10,
              padding: '10px 8px',
              cursor: 'pointer',
              textAlign: 'left',
              outline: selected === idx ? '2px solid var(--lime)' : 'none',
              outlineOffset: 2,
            }}
          >
            <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 3 }}>Zone {idx + 1}</div>
            <div style={{ fontSize: 11, opacity: 0.85 }}>{z.classification}</div>
            <div style={{ fontSize: 11 }}>Stress {z.stress_score.toFixed(2)}</div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Heatmap;
