import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import API_BASE from '../api';
import { getLocalAdvice, getLocalMission } from '../utils/missionSimulator';

interface AdviceCardProps {
  missionId: string;
  token: string;
  zoneIndex: number;
  approved: boolean;
}

const AdviceCard: React.FC<AdviceCardProps> = ({ missionId, token, zoneIndex, approved }) => {
  const { i18n } = useTranslation();
  const [advice, setAdvice] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!approved) {
      setAdvice('');
      return;
    }

    const lang = i18n.language?.slice(0, 2).toUpperCase() || 'EN';
    const local = getLocalMission(missionId);
    if (local && local.zones[zoneIndex]) {
      setAdvice(getLocalAdvice(local.zones[zoneIndex], lang));
      return;
    }

    const fetchAdvice = async () => {
      setLoading(true);
      setError(null);
      try {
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
    <div className="glass-panel p-6">
      <h3 className="text-base font-bold text-[#0c2918] mb-2">
        Treatment Advice — Zone {zoneIndex + 1}
      </h3>
      {loading && <p className="text-sm text-[#3d664c]">Loading advice…</p>}
      {error && <p className="text-sm text-red-700">⚠ {error}</p>}
      {advice && !loading && (
        <p className="text-sm leading-relaxed text-[#0c2918]">{advice}</p>
      )}
      {!advice && !loading && !error && (
        <p className="text-xs text-[#3d664c]">
          Select a zone on the heatmap above to see advice.
        </p>
      )}
    </div>
  );
};

export default AdviceCard;
