import { useState } from 'react';
import { exportSampleMechanicPack } from '@/core/chaos/community/MechanicLoader';

interface CommunityPackPanelProps {
  onImportJson: (rawJson: string) => string;
}

export function CommunityPackPanel({ onImportJson }: CommunityPackPanelProps) {
  const [jsonText, setJsonText] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  return (
    <div className="controls-card" aria-label="Custom mechanic packs">
      <h2 className="section-heading">Custom Pack (JSON)</h2>
      <div className="field-group">
        <textarea
          className="select-input pack-textarea"
          rows={3}
          aria-label="Custom mechanic pack JSON"
          placeholder="Paste declarative pack JSON..."
          value={jsonText}
          onChange={(event) => {
            setJsonText(event.target.value);
          }}
        />
        <div className="controls-row">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setJsonText(exportSampleMechanicPack());
              setStatus('Loaded sample pack template.');
            }}
          >
            Load Sample
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => {
              setStatus(onImportJson(jsonText));
            }}
          >
            Import
          </button>
        </div>
        {status && <p className="chaos-meta">{status}</p>}
      </div>
    </div>
  );
}
