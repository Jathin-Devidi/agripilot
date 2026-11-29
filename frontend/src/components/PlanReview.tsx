import React, { useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import API_BASE from '../api';
import { approveLocalMission, getLocalMission } from '../utils/missionSimulator';

interface PlanReviewProps {
  missionId: string;
  token: string;
  canApprove: boolean;
  onApproved?: () => void;
  surveyCompleted?: boolean;
}

const PlanReview: React.FC<PlanReviewProps> = ({
  missionId,
  token,
  canApprove,
  onApproved,
  surveyCompleted,
}) => {
  const { t } = useTranslation();
  const [safety, setSafety] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [approved, setApproved] = useState(false);

  const approve = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const local = getLocalMission(missionId);
      if (local) {
        approveLocalMission(missionId);
        setApproved(true);
        onApproved?.();
        return;
      }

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
  }, [missionId, token, onApproved]);

  useEffect(() => {
    const fetchSafety = async () => {
      setError(null);
      const local = getLocalMission(missionId);
      if (local) {
        setSafety(local.safety);
        setApproved(local.approved);
        if (local.safety.passed && !local.approved && canApprove) {
          approveLocalMission(missionId);
          setApproved(true);
          onApproved?.();
        }
        return;
      }

      try {
        const resp = await fetch(`${API_BASE}/missions/${missionId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!resp.ok) throw new Error('Failed to load mission');
        const data = await resp.json();
        setSafety(data.safety);
        const isApproved = data.approved ?? false;
        setApproved(isApproved);
        // Auto-approve and start full-land survey when safety checks pass
        if (data.safety?.passed && !isApproved && canApprove) {
          approve();
        } else if (isApproved) {
          onApproved?.();
        }
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Error loading plan');
      }
    };
    fetchSafety();
  }, [missionId, token, canApprove, approve, onApproved]);

  if (error) return <p className="text-red-700 text-sm mb-3">⚠ {error}</p>;
  if (!safety) {
    return (
      <div className="glass-panel p-5 text-sm text-[#3d664c]">
        {t('Loading safety report...')}
      </div>
    );
  }

  const passed: boolean = safety.passed ?? false;
  const reasons: string[] = safety.reasons ?? [];

  return (
    <div className="glass-panel p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-[#0c2918] mb-1">
            {t('Safety Report')} &amp; Mission Dispatch
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${
                passed
                  ? 'bg-emerald-500/15 text-emerald-800 border-emerald-500/30'
                  : 'bg-red-500/15 text-red-700 border-red-500/30'
              }`}
            >
              {passed ? '✓ All safety checks passed (Geofence, Altitude, Wind)' : '✗ Safety check failed'}
            </span>

            {approved && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#16a34a]/15 text-[#15803d] border border-[#16a34a]/30">
                <span className={`w-2 h-2 rounded-full ${surveyCompleted ? 'bg-[#16a34a]' : 'bg-[#16a34a] animate-ping'}`} />
                {surveyCompleted
                  ? '✓ Full Land Survey & Crop Health Check Completed'
                  : '🛸 Drone Surveying Given Land…'}
              </span>
            )}
          </div>
        </div>

        {!approved && canApprove && (
          <button
            className="btn text-xs py-2 px-4"
            onClick={approve}
            disabled={loading || !passed}
          >
            {loading ? t('Approving...') : t('Approve')}
          </button>
        )}
      </div>

      {reasons.length > 0 && (
        <ul className="mt-3 space-y-1">
          {reasons.map((r: string, i: number) => (
            <li key={i} className="text-red-700 text-xs">
              • {r}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PlanReview;
