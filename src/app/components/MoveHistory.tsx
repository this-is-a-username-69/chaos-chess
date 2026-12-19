import type { MoveRecord } from '@/types/chess';

interface MoveHistoryProps {
  history: readonly MoveRecord[];
}

export function MoveHistory({ history }: MoveHistoryProps) {
  const rows: Array<{ moveNumber: number; white: MoveRecord; black?: MoveRecord }> = [];
  for (let i = 0; i < history.length; i += 2) {
    const white = history[i];
    if (!white) continue;
    const black = history[i + 1];
    rows.push(black ? { moveNumber: i / 2 + 1, white, black } : { moveNumber: i / 2 + 1, white });
  }

  return (
    <div className="history-panel" aria-label="Move history">
      <h2 className="section-heading">Move History</h2>
      {rows.length === 0 ? (
        <p className="history-empty">No moves yet.</p>
      ) : (
        <ol className="history-list">
          {rows.map((row) => (
            <li key={row.moveNumber} className="history-row">
              <span className="history-num">{row.moveNumber}.</span>
              <span className="history-san">{row.white.san}</span>
              <span className="history-san">{row.black?.san ?? ''}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
