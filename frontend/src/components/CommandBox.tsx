import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import API_BASE from '../api';

interface CommandBoxProps {
  token: string;
  onMissionCreated: (missionId: string) => void;
  initialPrompt?: string;
}

const CommandBox: React.FC<CommandBoxProps> = ({ token, onMissionCreated, initialPrompt }) => {
  const { t } = useTranslation();
  const [command, setCommand] = useState(
    'Survey the north field at 50m altitude with 70% overlap and flag abnormal crop stress'
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialPrompt) {
      setCommand(initialPrompt);
    }
  }, [initialPrompt]);

  const submit = async () => {
    setLoading(true);
    setError(null);
    try {
      const resp = await fetch(`${API_BASE}/missions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ command }),
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error((err as any).detail || 'Failed to create mission');
      }
      const data = await resp.json();
      onMissionCreated(data.id);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-panel p-6 mb-6">
      <div className="flex items-center justify-between mb-3">
        <label className="text-sm font-bold text-[#0c2918] flex items-center gap-2">
          <span>Prompt The AI Agent Team</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-[#16a34a]/10 text-[#15803d] border border-[#16a34a]/30 font-semibold">
            Natural Language
          </span>
        </label>
        <span className="text-xs text-[#3d664c]">Supports English, Telugu &amp; Hindi</span>
      </div>

      <div className="relative mb-3">
        <textarea
          className="w-full bg-white/85 border border-[#16a34a]/25 focus:border-[#16a34a] focus:ring-1 focus:ring-[#16a34a] rounded-xl p-3.5 text-sm text-[#0c2918] placeholder-[#3d664c]/50 resize-y transition-all outline-none font-mono"
          rows={3}
          placeholder='e.g. "Survey the north corn field at 40m and detect early nitrogen deficit"'
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          disabled={loading}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs text-[#3d664c]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#16a34a]" />
          <span>Planner + Safety will validate before arming</span>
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
              Coordinating Agents…
            </>
          ) : (
            <>
              Generate Survey Plan
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7"/>
              </svg>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="mt-3 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-400 text-xs flex items-center gap-2">
          <span>⚠</span>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

export default CommandBox;
