import type { PieceColor, PromotionPieceType } from '@/types/chess';

const OPTIONS: ReadonlyArray<{ type: PromotionPieceType; label: string; symbol: string }> = [
  { type: 'q', label: 'Queen', symbol: '\u265B' },
  { type: 'r', label: 'Rook', symbol: '\u265C' },
  { type: 'b', label: 'Bishop', symbol: '\u265D' },
  { type: 'n', label: 'Knight', symbol: '\u265E' },
];

interface PromotionPickerProps {
  color: PieceColor;
  onSelect: (piece: PromotionPieceType) => void;
  onCancel: () => void;
}

export function PromotionPicker({ color, onSelect, onCancel }: PromotionPickerProps) {
  return (
    <div className="promotion-overlay" role="dialog" aria-label="Choose promotion piece">
      <div className="promotion-dialog">
        <p className="promotion-title">Promote {color === 'w' ? 'White' : 'Black'} Pawn</p>
        <div className="promotion-options">
          {OPTIONS.map((option) => (
            <button
              key={option.type}
              type="button"
              className="btn promotion-btn"
              onClick={() => {
                onSelect(option.type);
              }}
              aria-label={`Promote to ${option.label}`}
            >
              <span aria-hidden="true">{option.symbol}</span>
              <span>{option.label}</span>
            </button>
          ))}
        </div>
        <button type="button" className="btn btn-secondary" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}
