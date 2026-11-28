import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import API_BASE from '../api';

interface CommandBoxProps {
  token: string;
  onMissionCreated: (missionId: string) => void;
}

const CommandBox: React.FC<CommandBoxProps> = ({ token, onMissionCreated }) => {
  const { t } = useTranslation();
  const [command, setCommand] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    <div className="card-ui mb-6">
      <h3 style={{ marginBottom: 12, fontSize: 16, fontWeight: 600 }}>
        {t('Enter mission command')}
      </h3>
      <textarea
        style={{
          width: '100%',
          background: 'rgba(0,0,0,0.3)',
          border: '1px solid var(--line)',
          borderRadius: 10,
          padding: '10px 14px',
          color: 'var(--text)',
          fontSize: 14,
          fontFamily: 'ui-monospace, Menlo, Consolas, monospace',
          resize: 'vertical',
          marginBottom: 12,
        }}
        rows={3}
        placeholder='e.g. "Survey the north field at 50 m and flag anything abnormal"'
        value={command}
        onChange={(e) => setCommand(e.target.value)}
        disabled={loading}
      />
      <button
        className="btn"
        onClick={submit}
        disabled={loading || !command.trim()}
      >
        {loading ? 'Planning mission…' : t('submit')}
      </button>
      {error && (
        <p style={{ color: '#ff6b6b', marginTop: 10, fontSize: 13 }}>⚠ {error}</p>
      )}
    </div>
  );
};

export default CommandBox;
