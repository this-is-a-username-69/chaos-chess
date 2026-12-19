import { AI_DIFFICULTY_LIST, AI_PERSONALITY_LIST } from '@/ai/personalities/profiles';
import type { AiDifficulty, AiMatchSettings, AiPersonalityId } from '@/types/ai';

interface AiSettingsPanelProps {
  settings: AiMatchSettings;
  thinking: boolean;
  onChange: (next: AiMatchSettings) => void;
}

export function AiSettingsPanel({ settings, thinking, onChange }: AiSettingsPanelProps) {
  return (
    <div className="controls-card" aria-label="AI opponent settings">
      <h2 className="section-heading">Opponent</h2>
      <div className="field-group">
        <label className="toggle-row">
          <input
            type="checkbox"
            checked={settings.enabled}
            onChange={(event) => {
              onChange({ ...settings, enabled: event.target.checked });
            }}
          />
          <span>Play vs AI (Black)</span>
        </label>

        {settings.enabled && (
          <>
            <label className="field-label">
              <span>Difficulty</span>
              <select
                className="select-input"
                value={settings.difficulty}
                onChange={(event) => {
                  onChange({
                    ...settings,
                    difficulty: Number(event.target.value) as AiDifficulty,
                  });
                }}
              >
                {AI_DIFFICULTY_LIST.map((diff) => (
                  <option key={diff.level} value={diff.level}>
                    {diff.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="field-label">
              <span>Personality</span>
              <select
                className="select-input"
                value={settings.personality}
                onChange={(event) => {
                  onChange({
                    ...settings,
                    personality: event.target.value as AiPersonalityId,
                  });
                }}
              >
                {AI_PERSONALITY_LIST.map((profile) => (
                  <option key={profile.id} value={profile.id}>
                    {profile.label}
                  </option>
                ))}
              </select>
            </label>

            {thinking && (
              <p className="ai-status" role="status" aria-live="polite">
                AI thinking&hellip;
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
