import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import API_BASE from '../api';

interface PlanReviewProps {
  missionId: string;
  token: string;
  canApprove: boolean;
  onApproved?: () => void;
}

const PlanReview: React.FC<PlanReviewProps> = ({ missionId, token, canApprove, onApproved }) => {
  const { t } = useTranslation();
  const [safety, setSafety]   = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);
  const [approved, setApproved] = useState(false);

  useEffect(() => {
    const fetchSafety = async () => {
      try {
        const resp = await fetch(`${API_BASE}/missions/${missionId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!resp.ok) throw new Error('Failed to load mission');
        const data = await resp.json();
        setSafety(data.safety);
        setApproved(data.approved ?? false);
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Error loading plan');
      }
    };
    fetchSafety();
  }, [missionId, token]);

  const approve = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`${API_BASE}/missions/${missionId}/approve`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error((err as any).detail || 'Approve failed');
      }
      const data = await resp.json();
      setSafety(data.safety);
      if (data.approved) {
        setApproved(true);
        onApproved?.();
      }
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Error approving mission');
    } finally {
      setLoading(false);
    }
  };

  if (error) return <p style={{ color: '#ff6b6b', marginBottom: 12 }}>⚠ {error}</p>;
  if (!safety) return (
    <div className="card-ui" style={{ padding: 20, color: 'var(--muted)' }}>
      {t('Loading safety report...')}
    </div>
  );

  const passed: boolean = safety.passed ?? false;
  const reasons: string[] = safety.reasons ?? [];

  return (
    <div className="card-ui" style={{ marginBottom: 20 }}>
      <h3 style={{ marginBottom: 12, fontSize: 16, fontWeight: 600 }}>
        {t('Safety Report')}
      </h3>

      <div style={{ marginBottom: 12 }}>
        <span style={{
          display: 'inline-block',
          padding: '3px 12px',
          borderRadius: 999,
          fontSize: 12,
          fontWeight: 700,
          background: passed ? 'rgba(59,224,108,0.15)' : 'rgba(255,59,47,0.15)',
          color: passed ? '#3be06c' : '#ff3b2f',
          border: `1px solid ${passed ? 'rgba(59,224,108,0.3)' : 'rgba(255,59,47,0.3)'}`,
        }}>
          {passed ? '✓ All safety checks passed' : '✗ Safety check failed'}
        </span>
      </div>

      {reasons.length > 0 && (
        <ul style={{ listStyle: 'none', padding: 0, marginBottom: 12 }}>
          {reasons.map((r: string, i: number) => (
            <li key={i} style={{ color: '#ff6b6b', fontSize: 13, marginBottom: 4 }}>
              • {r}
            </li>
          ))}
        </ul>
      )}

      {approved ? (
        <span style={{ color: 'var(--lime)', fontSize: 13, fontWeight: 600 }}>
          ✓ Mission approved — analysis running
        </span>
      ) : canApprove ? (
        <button
          className="btn"
          onClick={approve}
          disabled={loading || !passed}
          style={{ marginTop: 4 }}
        >
          {loading ? t('Approving...') : t('Approve')}
        </button>
      ) : (
        <p style={{ color: 'var(--muted)', fontSize: 12, marginTop: 4 }}>
          Operator or admin role required to approve.
        </p>
      )}

      {error && <p style={{ color: '#ff6b6b', marginTop: 8, fontSize: 13 }}>⚠ {error}</p>}
    </div>
  );
};

export default PlanReview;
