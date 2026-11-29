import React, { useState, useEffect } from 'react';
import API_BASE from '../api';
import { createLocalMission } from '../utils/missionSimulator';

interface CommandBoxProps {
  token: string;
  onMissionCreated: (missionId: string) => void;
  initialPrompt?: string;
  boundary?: Array<[number, number]>;
  locationLabel?: string;
  onRequireBoundary?: () => void;
}

const CommandBox: React.FC<CommandBoxProps> = ({
  token,
  onMissionCreated,
  initialPrompt,
  boundary,
  locationLabel,
  onRequireBoundary,
}) => {
  const [command, setCommand] = useState(
    'Monitor inside boundary for crop health, soil moisture, and preventive advice at 45m'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialPrompt) {
      setCommand(initialPrompt);
    }
  }, [initialPrompt]);

  const submit = async () => {
    if (!boundary || boundary.length < 3) {
      setError(
        `Please plot at least 3 boundary points on the Google Map above (${boundary?.length || 0}/3 plotted) to define the area the drone should monitor.`
      );
      onRequireBoundary?.();
      return;
    }

    setLoading(true);
    setError(null);

    // When the user has set a custom location & boundary points on Google Maps,
    // generate the geofence-locked survey strictly inside that boundary.
    if (boundary && boundary.length >= 3) {
      const local = createLocalMission(command, boundary, locationLabel);
      // Best-effort notify backend if online
      fetch(`${API_BASE}/missions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ command }),
      }).catch(() => {});
      setLoading(false);
      onMissionCreated(local.id);
      return;
    }

    try {
      const resp = await fetch(`${API_BASE}/missions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ command }),
      });
      const text = await resp.text();
      const data = text ? JSON.parse(text) : {};
      if (!resp.ok) {
        if (resp.status >= 500 && !data.detail) {
          const local = createLocalMission(command, boundary, locationLabel);
          onMissionCreated(local.id);
          return;
        }
        throw new Error(data.detail || 'Failed to create mission');
      }
      onMissionCreated(data.id);
    } catch (e: unknown) {
      if (e instanceof TypeError || e instanceof SyntaxError) {
        const local = createLocalMission(command, boundary, locationLabel);
        onMissionCreated(local.id);
        return;
      }
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel p-6 mb-6">
      <div className="flex items-center justify-between mb-3">
        <label className="text-sm font-bold text-[#0c2918] flex items-center gap-2">
          <span>Step 2: Configure Monitoring Goal</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-[#16a34a]/10 text-[#15803d] border border-[#16a34a]/30 font-semibold">
            Boundary Locked
          </span>
        </label>
        <span className="text-xs text-[#3d664c]">Supports English, Telugu &amp; Hindi</span>
      </div>

      <div className="relative mb-3">
        <textarea
          className="w-full bg-white/85 border border-[#16a34a]/25 focus:border-[#16a34a] focus:ring-1 focus:ring-[#16a34a] rounded-xl p-3.5 text-sm text-[#0c2918] placeholder-[#3d664c]/50 resize-y transition-all outline-none font-mono"
          rows={2}
          placeholder='e.g. "Monitor inside boundary for crop health, soil moisture, and preventive advice"'
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          disabled={loading}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#3d664c]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
          <span>
            Drone monitors <strong>only inside</strong> your boundary, checks crop health &amp; soil moisture, and prepares preventive advice
          </span>
        </div>

        <button
          className="btn"
          onClick={submit}
          disabled={loading || !command.trim()}
        >
          {loading ? (
            <>
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
              </svg>
              Launching Boundary Survey…
            </>
          ) : (
            <>
              Start Survey Inside Boundary
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-700 text-xs flex items-center gap-2">
          <span>⚠</span>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default CommandBox;
