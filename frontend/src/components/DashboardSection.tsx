import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import CommandBox from './CommandBox';
import PlanReview from './PlanReview';
import MapView from './MapView';
import Heatmap from './Heatmap';
import AdviceCard from './AdviceCard';
import { AuthUser } from './LoginPanel';

interface DashboardSectionProps {
  token: string;
  user: AuthUser;
  onLogout: () => void;
}

const DashboardSection: React.FC<DashboardSectionProps> = ({ token, user, onLogout }) => {
  const { t } = useTranslation();
  const [missionId, setMissionId] = useState<string>('');
  const [approved, setApproved] = useState<boolean>(false);
  const [selectedZone, setSelectedZone] = useState<number>(0);

  const canModify = user.role === 'admin' || user.role === 'operator';

  const handleMissionCreated = (id: string) => {
    setMissionId(id);
    setApproved(false);
    setSelectedZone(0);
  };

  return (
    <>
      {/* User bar */}
      <div
        className="card-ui"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 24,
          padding: '14px 20px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 20, fontFamily: '"Space Grotesk", sans-serif', fontWeight: 700 }}>
            {t('title')}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>
            {user.email}
          </span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              padding: '3px 10px',
              borderRadius: 999,
              background: 'rgba(198,244,50,0.15)',
              color: 'var(--lime)',
              border: '1px solid rgba(198,244,50,0.3)',
            }}
          >
            {user.role}
          </span>
          <button className="btn ghost" style={{ padding: '6px 14px', fontSize: 13 }} onClick={onLogout}>
            Logout
          </button>
        </div>
      </div>

      {/* Mission command */}
      {canModify ? (
        <CommandBox token={token} onMissionCreated={handleMissionCreated} />
      ) : (
        <div
          className="card-ui"
          style={{ marginBottom: 20, padding: '14px 20px', color: 'var(--muted)', fontSize: 14 }}
        >
          ℹ️ Signed in as <strong style={{ color: 'var(--text)' }}>viewer</strong> (read-only).
          Mission creation and approval are disabled.
        </div>
      )}

      {/* Mission detail panels */}
      {missionId && (
        <>
          <PlanReview
            missionId={missionId}
            token={token}
            canApprove={canModify}
            onApproved={() => setApproved(true)}
          />
          <MapView missionId={missionId} token={token} />
          <Heatmap
            missionId={missionId}
            token={token}
            approved={approved}
            onSelectZone={setSelectedZone}
          />
          <AdviceCard
            missionId={missionId}
            token={token}
            zoneIndex={selectedZone}
            approved={approved}
          />
        </>
      )}

      {!missionId && (
        <div
          className="card-ui"
          style={{
            textAlign: 'center',
            padding: '60px 20px',
            color: 'var(--muted)',
            marginTop: 8,
          }}
        >
          <div style={{ fontSize: 36, marginBottom: 12 }}>🛸</div>
          <p style={{ fontSize: 15 }}>
            {canModify
              ? 'Type a command above to plan your first mission.'
              : 'No missions yet. Ask an operator to create one.'}
          </p>
        </div>
      )}
    </>
  );
};

export default DashboardSection;
