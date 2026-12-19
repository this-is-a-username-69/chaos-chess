import type { ChessEngine } from '@/core/chess/ChessEngine';
import type { AiPersonalityProfile } from '@/types/ai';
import type { PieceColor, PieceType } from '@/types/chess';

const PIECE_VALUES: Record<PieceType, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

const CHECKMATE_SCORE = 100000;

function isCenterSquare(file: number, rank: number, files: number, ranks: number): boolean {
  const midF = (files - 1) / 2;
  const midR = (ranks - 1) / 2;
  return Math.abs(file - midF) <= 1.1 && Math.abs(rank - midR) <= 1.1;
}

export class PositionEvaluator {
  /**
   * Returns a score from White's perspective (+ favours White, - favours Black).
   */
  evaluate(engine: ChessEngine, personality: AiPersonalityProfile): number {
    const status = engine.getStatus();
    if (status.phase === 'over') {
      if (status.reason === 'checkmate') {
        return status.winner === 'w' ? CHECKMATE_SCORE : -CHECKMATE_SCORE;
      }
      return 0;
    }

    const board = engine.getBoard();
    const { files, ranks } = board.dimensions;

    let material = 0;
    let centerControl = 0;
    let kingSafety = 0;

    for (const square of Object.values(board.squares)) {
      const piece = square.piece;
      if (!piece) continue;
      const sign = piece.color === 'w' ? 1 : -1;

      if (piece.type !== 'k') {
        material += sign * PIECE_VALUES[piece.type];
      }

      if (isCenterSquare(square.position.file, square.position.rank, files, ranks)) {
        const bonus = piece.type === 'p' ? 18 : piece.type === 'n' || piece.type === 'b' ? 22 : 10;
        centerControl += sign * bonus;
      }

      if (piece.type === 'k') {
        // Light positional preference: stay off open center in standard games
        const backRank = piece.color === 'w' ? 0 : ranks - 1;
        const onBackRank = square.position.rank === backRank ? 16 : -12;
        const edgeDist = Math.abs(square.position.file - (files - 1) / 2);
        kingSafety += sign * (onBackRank + edgeDist * 6);
      }
    }

    const mobilitySign: PieceColor = engine.getTurn();
    const mobility =
      (mobilitySign === 'w' ? 1 : -1) * Math.min(engine.getLegalMoves().length, 40) * 3;

    const checkBonus = status.inCheck
      ? (mobilitySign === 'w' ? -1 : 1) * personality.checkBonus
      : 0;

    return (
      material * personality.materialWeight +
      centerControl * personality.centerControlWeight +
      mobility * personality.mobilityWeight +
      kingSafety * personality.kingSafetyWeight +
      checkBonus
    );
  }
}
