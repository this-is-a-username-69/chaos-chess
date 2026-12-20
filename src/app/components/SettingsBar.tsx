interface SettingsBarProps {
  soundMuted: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  onToggleSound: () => void;
  onToggleHighContrast: () => void;
  onToggleReducedMotion: () => void;
}

export function SettingsBar({
  soundMuted,
  highContrast,
  reducedMotion,
  onToggleSound,
  onToggleHighContrast,
  onToggleReducedMotion,
}: SettingsBarProps) {
  return (
    <div className="settings-bar" aria-label="Accessibility and audio settings">
      <button
        type="button"
        className="btn settings-btn"
        aria-pressed={!soundMuted}
        onClick={onToggleSound}
      >
        {soundMuted ? 'Sound: Off' : 'Sound: On'}
      </button>
      <button
        type="button"
        className="btn settings-btn"
        aria-pressed={highContrast}
        onClick={onToggleHighContrast}
      >
        {highContrast ? 'High Contrast: On' : 'High Contrast: Off'}
      </button>
      <button
        type="button"
        className="btn settings-btn"
        aria-pressed={reducedMotion}
        onClick={onToggleReducedMotion}
      >
        {reducedMotion ? 'Motion: Reduced' : 'Motion: Full'}
      </button>
    </div>
  );
}
