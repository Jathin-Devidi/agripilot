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
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#15803d] to-[#22c55e] flex items-center justify-center text-white font-bold text-lg shadow-md shadow-emerald-900/15">
            ✈
          </div>
          <div>
            <span className="text-base font-bold text-[#0c2918] tracking-tight block">
              {t('title')}
            </span>
            <span className="text-xs text-[#3d664c]">
              MAVLink telemetry: <span className="text-[#15803d] font-semibold">Standby (SITL Mode)</span>
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-xs font-medium text-[#0c2918]">{user.email}</div>
            <div className="text-[11px] text-[#3d664c] capitalize">{user.role} Privilege</div>
          </div>
          <span className="text-xs font-bold font-mono uppercase px-2.5 py-1 rounded-full bg-[#16a34a]/15 text-[#15803d] border border-[#16a34a]/30">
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
        <div className="glass-panel p-4 mb-6 text-sm text-[#3d664c] flex items-center gap-2 border-amber-500/40">
          <span className="text-amber-600 text-base">ℹ</span>
          <span>
            Signed in as <strong className="text-[#0c2918]">viewer</strong> (read-only). Mission creation and approval require an operator account.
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
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#16a34a]/10 border border-[#16a34a]/25 flex items-center justify-center text-3xl">
            🛰
          </div>
          <h4 className="text-lg font-bold text-[#0c2918] mb-2">No Active Survey Mission</h4>
          <p className="text-sm text-[#3d664c] max-w-md mx-auto">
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
