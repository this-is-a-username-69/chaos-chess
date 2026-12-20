import { BOARD_PRESETS, type BoardPresetId } from '@/core/board/boardOps';
import type { BoardDimensions } from '@/types/board';

interface BoardPresetPanelProps {
  presetId: BoardPresetId;
  dimensions: BoardDimensions;
  isDynamic: boolean;
  onPresetChange: (presetId: BoardPresetId) => void;
  onResize: (deltaFiles: number, deltaRanks: number) => void;
}

export function BoardPresetPanel({
  presetId,
  dimensions,
  isDynamic,
  onPresetChange,
  onResize,
}: BoardPresetPanelProps) {
  return (
    <div className="controls-card" aria-label="Board configuration">
      <h2 className="section-heading">Board</h2>
      <div className="field-group">
        <label className="field-label">
          <span>
            Layout ({dimensions.files}&times;{dimensions.ranks})
          </span>
          <select
            className="select-input"
            value={presetId}
            onChange={(event) => {
              onPresetChange(event.target.value as BoardPresetId);
            }}
          >
            {BOARD_PRESETS.map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </label>

        {isDynamic && (
          <div className="controls-row">
            <button
              type="button"
              className="btn btn-secondary"
              disabled={dimensions.files >= 12}
              onClick={() => {
                onResize(1, 1);
              }}
            >
              Expand +1
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              disabled={dimensions.files <= 4 || dimensions.ranks <= 4}
              onClick={() => {
                onResize(-1, -1);
              }}
            >
              Shrink -1
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
