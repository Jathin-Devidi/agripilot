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
  initialPrompt?: string;
}

const DashboardSection: React.FC<DashboardSectionProps> = ({ token, user, onLogout, initialPrompt }) => {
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
      {/* ── Glassmorphic User Status Bar ───────────────────────────────── */}
      <div className="glass-panel p-4 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#10b981] to-[#c6f432] flex items-center justify-center text-[#05170d] font-bold text-lg shadow-lg shadow-emerald-900/40">
            ✈
          </div>
          <div>
            <span className="text-base font-bold text-white tracking-tight block">
              {t('title')}
            </span>
            <span className="text-xs text-[#95af9c]">
              MAVLink telemetry: <span className="text-emerald-400">Standby (SITL Mode)</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-xs font-medium text-white">{user.email}</div>
            <div className="text-[11px] text-[#95af9c] capitalize">{user.role} Privilege</div>
          </div>
          <span className="text-xs font-bold font-mono uppercase px-2.5 py-1 rounded-full bg-[#c6f432]/15 text-[#c6f432] border border-[#c6f432]/30">
            {user.role}
          </span>
          <button
            className="btn ghost text-xs py-1.5 px-3"
            onClick={onLogout}
          >
            Logout
          </button>
        </div>
      </div>

      {/* ── Mission Command Input ────────────────────────────────────── */}
      {canModify ? (
        <CommandBox
          token={token}
          onMissionCreated={handleMissionCreated}
          initialPrompt={initialPrompt}
        />
      ) : (
        <div className="glass-panel p-4 mb-6 text-sm text-[#95af9c] flex items-center gap-2 border-amber-500/30">
          <span className="text-amber-400 text-base">ℹ</span>
          <span>
            Signed in as <strong className="text-white">viewer</strong> (read-only). Mission creation and approval require an operator account.
          </span>
        </div>
      )}

      {/* ── Active Mission Glass Panes ────────────────────────────────── */}
      {missionId ? (
        <div className="space-y-6">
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
        </div>
      ) : (
        <div className="glass-panel py-16 px-6 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl">
            🛰
          </div>
          <h4 className="text-lg font-bold text-white mb-2">No Active Survey Mission</h4>
          <p className="text-sm text-[#95af9c] max-w-md mx-auto">
            {canModify
              ? 'Type a plain language prompt above to trigger the 5-agent planning sequence.'
              : 'Waiting for an operator to initialize the next agricultural flight.'}
          </p>
        </div>
      )}
    </>
  );
};

export default DashboardSection;
