import { listSquaresTopDown } from '@/core/board/board';
import { fileIndexToLabel } from '@/core/board/coordinates';
import { PieceGlyph } from '@/rendering/pieces/PieceGlyph';
import type { BoardState } from '@/types/board';
import type { LegalMove, MoveRecord } from '@/types/chess';

const SQUARE_SIZE = 72;

interface ChessBoardProps {
  board: BoardState;
  selectedSquare: string | null;
  legalMoves: readonly LegalMove[];
  lastMove: MoveRecord | null;
  checkedSquare: string | null;
  onSquareClick: (squareId: string) => void;
}

export function ChessBoard({
  board,
  selectedSquare,
  legalMoves,
  lastMove,
  checkedSquare,
  onSquareClick,
}: ChessBoardProps) {
  const { files, ranks } = board.dimensions;
  const width = files * SQUARE_SIZE;
  const height = ranks * SQUARE_SIZE;
  const squares = listSquaresTopDown(board);
  const legalMoveTargets = new Map<string, LegalMove>();
  for (const move of legalMoves) {
    legalMoveTargets.set(move.to, move);
  }

  return (
    <div className="board-wrapper">
      <svg
        viewBox={`0 0 ${String(width)} ${String(height)}`}
        className="chess-board"
        role="grid"
        aria-label="Chessboard"
      >
        {squares.map((square) => {
          const { file, rank } = square.position;
          const x = file * SQUARE_SIZE;
          const y = (ranks - 1 - rank) * SQUARE_SIZE;
          const isLight = (file + rank) % 2 === 1;
          const isSelected = selectedSquare === square.id;
          const isLastMove = lastMove?.from === square.id || lastMove?.to === square.id;
          const isChecked = checkedSquare === square.id;
          const targetMove = legalMoveTargets.get(square.id);

          let fill = isLight ? 'var(--board-light)' : 'var(--board-dark)';
          if (isLastMove) fill = isLight ? 'var(--board-last-light)' : 'var(--board-last-dark)';
          if (isSelected) fill = 'var(--board-selected)';
          if (isChecked) fill = 'var(--board-check)';

          return (
            <g
              key={square.id}
              data-square={square.id}
              role="gridcell"
              aria-label={`Square ${square.id}`}
              className="board-square"
              onClick={() => {
                onSquareClick(square.id);
              }}
            >
              <rect x={x} y={y} width={SQUARE_SIZE} height={SQUARE_SIZE} fill={fill} />

              {file === 0 && (
                <text
                  x={x + 5}
                  y={y + 15}
                  className={
                    isLight ? 'board-coord board-coord--dark' : 'board-coord board-coord--light'
                  }
                  style={{ pointerEvents: 'none', userSelect: 'none' }}
                >
                  {rank + 1}
                </text>
              )}

              {rank === 0 && (
                <text
                  x={x + SQUARE_SIZE - 5}
                  y={y + SQUARE_SIZE - 5}
                  textAnchor="end"
                  className={
                    isLight ? 'board-coord board-coord--dark' : 'board-coord board-coord--light'
                  }
                  style={{ pointerEvents: 'none', userSelect: 'none' }}
                >
                  {fileIndexToLabel(file)}
                </text>
              )}

              {targetMove && !targetMove.isCapture && (
                <circle
                  cx={x + SQUARE_SIZE / 2}
                  cy={y + SQUARE_SIZE / 2}
                  r={SQUARE_SIZE * 0.16}
                  className="legal-move-dot"
                  style={{ pointerEvents: 'none' }}
                />
              )}

              {targetMove && targetMove.isCapture && (
                <circle
                  cx={x + SQUARE_SIZE / 2}
                  cy={y + SQUARE_SIZE / 2}
                  r={SQUARE_SIZE * 0.42}
                  className="legal-capture-ring"
                  style={{ pointerEvents: 'none' }}
                />
              )}

              {square.piece && <PieceGlyph piece={square.piece} x={x} y={y} size={SQUARE_SIZE} />}
            </g>
          );
        })}
      </svg>
    </div>
  );
}
