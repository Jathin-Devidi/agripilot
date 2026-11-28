import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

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
      const resp = await fetch('/api/missions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ command }),
      });
      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}));
        throw new Error(err.detail || 'Failed to create mission');
      }
      const data = await resp.json();
      onMissionCreated(data.id);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-4">
      <textarea
        className="w-full p-2 border rounded mb-2"
        rows={3}
        placeholder={t('Enter mission command')}
        value={command}
        onChange={(e) => setCommand(e.target.value)}
        disabled={loading}
      />
      <button
        className="px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
        onClick={submit}
        disabled={loading || !command.trim()}
      >
        {loading ? t('Submitting...') : t('submit')}
      </button>
      {error && <p className="text-red-600 mt-2">{error}</p>}
    </div>
  );
};

export default CommandBox;
