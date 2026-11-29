import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import BoundaryPickerMap from './BoundaryPickerMap';
import CommandBox from './CommandBox';
import PlanReview from './PlanReview';
import MapView from './MapView';
import Heatmap from './Heatmap';
import AdviceCard from './AdviceCard';
import { AuthUser } from './LoginPanel';
import { getLocalMission, markLocalReportSent } from '../utils/missionSimulator';

interface DashboardSectionProps {
  token: string;
  user: AuthUser;
  onLogout: () => void;
  initialPrompt?: string;
}

const DashboardSection: React.FC<DashboardSectionProps> = ({
  token,
  user,
  onLogout,
  initialPrompt,
}) => {
  const { t } = useTranslation();
  const [missionId, setMissionId] = useState<string>('');
  const [approved, setApproved] = useState<boolean>(false);
  const [surveyCompleted, setSurveyCompleted] = useState<boolean>(false);
  const [selectedZone, setSelectedZone] = useState<number>(0);
  const [reportSent, setReportSent] = useState<boolean>(false);

  const [boundary, setBoundary] = useState<Array<[number, number]>>([]);
  const [locationLabel, setLocationLabel] = useState<string>('Godavari Delta North');
  const [needsBoundaryPrompt, setNeedsBoundaryPrompt] = useState<boolean>(false);

  const canModify = user.role === 'admin' || user.role === 'operator';

  const handleMissionCreated = (id: string) => {
    setMissionId(id);
    setApproved(false);
    setSurveyCompleted(false);
    setReportSent(false);
    setSelectedZone(0);
  };

  const buildFullReportPayload = () => {
    const local = getLocalMission(missionId);
    return {
      mission_id: missionId,
      operator: user.email,
      location: local?.location_label || locationLabel,
      area_hectares: local?.hectares || 25.0,
      boundary_points: local?.plan.boundary || boundary,
      waypoints_count: local?.plan.waypoints.length || 0,
      geofence_locked: true,
      completed_at: new Date().toISOString(),
      zones: local?.zones || [],
    };
  };

  const handleSendAllData = () => {
    markLocalReportSent(missionId);
    setReportSent(true);
  };

  const handleDownloadJson = () => {
    const payload = buildFullReportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `agripilot-survey-${missionId || 'report'}.json`;
    a.click();
    URL.revokeObjectURL(url);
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
              MAVLink telemetry: <span className="text-[#15803d] font-semibold">Boundary Geofence &amp; Google Maps Active</span>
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

      {/* ── Step 1: Location & Boundary Picker + Step 2: CommandBox ──── */}
      {canModify ? (
        <>
          <BoundaryPickerMap
            boundary={boundary}
            onChangeBoundary={(pts) => {
              setBoundary(pts);
              if (pts.length >= 3) setNeedsBoundaryPrompt(false);
            }}
            locationLabel={locationLabel}
            onChangeLocationLabel={setLocationLabel}
            highlightPrompt={needsBoundaryPrompt}
          />
          <CommandBox
            token={token}
            onMissionCreated={handleMissionCreated}
            initialPrompt={initialPrompt}
            boundary={boundary}
            locationLabel={locationLabel}
            onRequireBoundary={() => setNeedsBoundaryPrompt(true)}
          />
        </>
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
            surveyCompleted={surveyCompleted}
          />
          <MapView
            missionId={missionId}
            token={token}
            approved={approved}
            onSurveyCompleted={() => setSurveyCompleted(true)}
          />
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

          {/* ── Send All Collected Data & Preventive Report Panel ─────── */}
          {surveyCompleted && (
            <div className="glass-panel p-6 border-[#16a34a]/35 bg-[#f2fdf5]/90">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-[#0c2918] flex items-center gap-2">
                    <span>📤</span> Send All Field Data &amp; Preventive Advice
                  </h3>
                  <p className="text-xs text-[#3d664c] mt-1">
                    Includes boundary coordinates ({boundary.length} points), crop health (NDVI), soil moisture %, canopy temperature, and preventive recommendations for {locationLabel}.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleDownloadJson}
                    className="btn ghost text-xs py-2 px-4"
                  >
                    ⬇ Download JSON Report
                  </button>
                  <button
                    type="button"
                    onClick={handleSendAllData}
                    disabled={reportSent}
                    className="btn text-xs py-2 px-5"
                  >
                    {reportSent ? '✓ All Data Sent!' : 'Send All Survey Data →'}
                  </button>
                </div>
              </div>

              {reportSent && (
                <div className="mt-4 p-3 rounded-xl bg-emerald-500/15 border border-emerald-600/30 text-xs text-emerald-900 font-medium">
                  ✓ Complete survey package (Crop Health, Soil Moisture, Canopy Temp &amp; Preventive Advice) has been transmitted for {locationLabel}.
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        <div className="glass-panel py-16 px-6 text-center">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-[#16a34a]/10 border border-[#16a34a]/25 flex items-center justify-center text-3xl">
            🛰
          </div>
          <h4 className="text-lg font-bold text-[#0c2918] mb-2">Ready to Monitor Your Boundary</h4>
          <p className="text-sm text-[#3d664c] max-w-md mx-auto">
            {canModify
              ? 'Set your farm location & boundary points on Google Maps above, then click "Start Survey Inside Boundary".'
              : 'Waiting for an operator to initialize the next agricultural flight.'}
          </p>
        </div>
      )}
    </>
  );
};

export default DashboardSection;
