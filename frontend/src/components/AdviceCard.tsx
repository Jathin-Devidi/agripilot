import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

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

  useEffect(() => {
    if (!approved) {
      setAdvice('');
      return;
    }
    const fetchAdvice = async () => {
      setError(null);
      try {
        const resp = await fetch(
          `/api/zones/${zoneIndex}/advice?mission_id=${missionId}&lang=${i18n.language}`,
          { headers: { Authorization: `Bearer ${token}` } }
        );
        if (!resp.ok) throw new Error('Failed to load advice');
        const data = await resp.json();
        setAdvice(data.advice);
      } catch (e: any) {
        setError(e.message);
      }
    };
    fetchAdvice();
  }, [missionId, token, zoneIndex, approved, i18n.language]);

  if (!approved) return null;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!advice) return null;

  return (
    <div className="my-4 p-4 border rounded bg-white">
      <h2 className="font-semibold mb-1">Treatment Advice (Zone {zoneIndex + 1})</h2>
      <p>{advice}</p>
    </div>
  );
};

export default AdviceCard;
