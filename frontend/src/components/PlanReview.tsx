import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface PlanReviewProps {
  missionId: string;
  token: string;
  canApprove: boolean;
  onApproved?: () => void;
}

const PlanReview: React.FC<PlanReviewProps> = ({
  missionId,
  token,
  canApprove,
  onApproved,
}) => {
  const { t } = useTranslation();
  const [safety, setSafety] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSafety = async () => {
      try {
        const resp = await fetch(`/api/missions/${missionId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!resp.ok) throw new Error('Failed to load mission');
        const data = await resp.json();
        setSafety(data.safety);
      } catch (e: any) {
        setError(e.message);
      }
    };
    fetchSafety();
  }, [missionId, token]);

  const approve = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`/api/missions/${missionId}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.detail || 'Approve failed');
      }
      const data = await resp.json();
      setSafety(data.safety);
      if (data.approved) {
        onApproved?.();
      }
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  if (error) return <p className="text-red-600">{error}</p>;
  if (!safety) return <p>{t('Loading safety report...')}</p>;

  return (
    <div className="my-4 p-2 border rounded bg-white">
      <h2 className="font-semibold mb-2">{t('Safety Report')}</h2>
      <ul>
        {safety.reasons.length === 0 ? (
          <li className="text-green-600">{t('All checks passed')}</li>
        ) : (
          safety.reasons.map((r: string, i: number) => (
            <li key={i} className="text-red-600">{r}</li>
          ))
        )}
      </ul>
      {canApprove ? (
        <button
          className="mt-2 px-3 py-1 bg-green-600 text-white rounded disabled:opacity-50"
          onClick={approve}
          disabled={loading || safety.passed === false}
        >
          {loading ? t('Approving...') : t('Approve')}
        </button>
      ) : (
        <p className="mt-2 text-xs text-gray-500">
          Read-only role: operator or admin required to approve.
        </p>
      )}
    </div>
  );
};

export default PlanReview;
