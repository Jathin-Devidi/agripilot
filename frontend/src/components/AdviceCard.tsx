import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import API_BASE from '../api';

interface AdviceCardProps {
  missionId: string;
  token: string;
  zoneIndex: number;
  approved: boolean;
}

const AdviceCard: React.FC<AdviceCardProps> = ({ missionId, token, zoneIndex, approved }) => {
  const { i18n } = useTranslation();
  const [advice, setAdvice] = useState<string>('');
  const [error, setError]   = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!approved) { setAdvice(''); return; }
    const fetchAdvice = async () => {
      setLoading(true);
      setError(null);
      try {
        const lang = i18n.language?.slice(0, 2).toUpperCase() || 'EN';
        const resp = await fetch(
          `${API_BASE}/zones/${zoneIndex}/advice?mission_id=${missionId}&lang=${lang}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!resp.ok) throw new Error('Failed to load advice');
        const data = await resp.json();
        setAdvice(data.advice);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Error loading advice');
      } finally {
        setLoading(false);
      }
    };
    fetchAdvice();
  }, [missionId, token, zoneIndex, approved, i18n.language]);

  if (!approved) return null;

  return (
    <div className="card-ui" style={{ marginBottom: 20 }}>
      <h3 style={{ marginBottom: 10, fontSize: 16, fontWeight: 600 }}>
        Treatment Advice — Zone {zoneIndex + 1}
      </h3>
      {loading && <p style={{ color: 'var(--muted)', fontSize: 14 }}>Loading advice…</p>}
      {error   && <p style={{ color: '#ff6b6b', fontSize: 13 }}>⚠ {error}</p>}
      {advice && !loading && (
        <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text)' }}>{advice}</p>
      )}
      {!advice && !loading && !error && (
        <p style={{ color: 'var(--muted)', fontSize: 13 }}>
          Select a zone on the heatmap above to see advice.
        </p>
      )}
    </div>
  );
};

export default AdviceCard;
