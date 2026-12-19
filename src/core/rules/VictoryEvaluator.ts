import type { BoardState } from '@/types/board';
import type { GameStatus, PieceColor } from '@/types/chess';

export type VictoryOutcome =
  | { readonly phase: 'active'; readonly inCheck: boolean }
  | {
      readonly phase: 'over';
      readonly reason:
        | 'checkmate'
        | 'stalemate'
        | 'insufficient_material'
        | 'threefold_repetition'
        | 'fifty_move_rule'
        | 'draw'
        | 'center_throne';
      readonly winner: PieceColor | null;
    };

/**
 * Evaluates standard victory conditions alongside the Phase 5 alternative
 * objective victory ("Center Throne" / King of the Hill).
 * Priority: checkmate / standard game-over > Center Throne objective.
 */
export function evaluateVictory(
  baseStatus: GameStatus,
  board: BoardState,
  chaosEnabled: boolean,
): VictoryOutcome {
  if (baseStatus.phase === 'over' || !chaosEnabled) {
    return baseStatus;
  }

  const { files, ranks } = board.dimensions;
  const minCenterFile = Math.floor((files - 1) / 2);
  const maxCenterFile = Math.ceil((files - 1) / 2);
  const minCenterRank = Math.floor((ranks - 1) / 2);
  const maxCenterRank = Math.ceil((ranks - 1) / 2);

  for (const square of Object.values(board.squares)) {
    const piece = square.piece;
    if (piece?.type !== 'k') continue;
    const { file, rank } = square.position;
    if (
      file >= minCenterFile &&
      file <= maxCenterFile &&
      rank >= minCenterRank &&
      rank <= maxCenterRank
    ) {
      return {
        phase: 'over',
        reason: 'center_throne',
        winner: piece.color,
      };
    }
  }

  return baseStatus;
}
