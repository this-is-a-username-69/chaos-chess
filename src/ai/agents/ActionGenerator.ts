import type { ChessEngine } from '@/core/chess/ChessEngine';
import type { MoveAction } from '@/types/actions';
import type { LegalMove } from '@/types/chess';

export interface GeneratedAction {
  readonly action: MoveAction;
  readonly move: LegalMove;
  readonly priority: number;
}

const PIECE_PRIORITY_VALUE: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};

function squareToIndex(square: string): number {
  const file = square.charCodeAt(0) - 97; // 'a' = 0
  const rank = Number.parseInt(square[1] ?? '1', 10); // '1'..'8'
  const row = 8 - rank;
  if (file < 0 || file > 7 || row < 0 || row > 7) return -1;
  return row * 8 + file;
}

function buildPieceMapFromFen(fen: string): string[] {
  const board = new Array<string>(64).fill('');
  const placement = fen.split(' ')[0] ?? '';
  let row = 0;
  let col = 0;
  for (let i = 0; i < placement.length; i += 1) {
    const ch = placement[i];
    if (!ch) continue;
    if (ch === '/') {
      row += 1;
      col = 0;
      continue;
    }
    const digit = ch.charCodeAt(0) - 48;
    if (digit >= 1 && digit <= 8) {
      col += digit;
      continue;
    }
    if (row < 8 && col < 8) {
      board[row * 8 + col] = ch.toLowerCase();
      col += 1;
    }
  }
  return board;
}

function moveKey(action: MoveAction): string {
  return action.promotion
    ? `${action.from}${action.to}${action.promotion}`
    : `${action.from}${action.to}`;
}

export class ActionGenerator {
  generateMoves(engine: ChessEngine, ttBestMove?: string): readonly GeneratedAction[] {
    const status = engine.getStatus();
    if (status.phase === 'over') return [];

    const pieceMap = buildPieceMapFromFen(engine.getFen());
    const legalMoves = engine.getLegalMoves();
    const actions: GeneratedAction[] = legalMoves.map((move) =>
      this.scoreMove(move, pieceMap, ttBestMove),
    );

    actions.sort((a, b) => b.priority - a.priority);
    return actions;
  }

  /**
   * Returns only tactical moves (captures, promotions, checks) for quiescence search.
   */
  generateTacticalMoves(engine: ChessEngine): readonly GeneratedAction[] {
    const status = engine.getStatus();
    if (status.phase === 'over') return [];

    const pieceMap = buildPieceMapFromFen(engine.getFen());
    const legalMoves = engine.getLegalMoves();
    const tactical: GeneratedAction[] = [];

    for (const move of legalMoves) {
      if (move.isCapture || move.promotion !== undefined || move.san.includes('+')) {
        tactical.push(this.scoreMove(move, pieceMap));
      }
    }

    tactical.sort((a, b) => b.priority - a.priority);
    return tactical;
  }

  private scoreMove(
    move: LegalMove,
    pieceMap: readonly string[],
    ttBestMove?: string,
  ): GeneratedAction {
    const action: MoveAction = move.promotion
      ? { type: 'move', from: move.from, to: move.to, promotion: move.promotion }
      : { type: 'move', from: move.from, to: move.to };

    let priority = 0;

    if (ttBestMove && moveKey(action) === ttBestMove) {
      priority += 1_000_000;
    }

    if (move.san.includes('#')) {
      priority += 100_000;
    }

    if (move.isCapture) {
      const fromIdx = squareToIndex(move.from);
      const toIdx = squareToIndex(move.to);
      const attackerPiece = fromIdx >= 0 ? (pieceMap[fromIdx] ?? 'p') : 'p';
      // En passant target square is empty in FEN; victim is a pawn
      const victimPiece = toIdx >= 0 && pieceMap[toIdx] ? (pieceMap[toIdx] ?? 'p') : 'p';
      const victimValue = PIECE_PRIORITY_VALUE[victimPiece] ?? 100;
      const attackerValue = PIECE_PRIORITY_VALUE[attackerPiece] ?? 100;
      // MVV-LVA: prioritize high-value victims taken by low-value attackers
      priority += 10_000 + victimValue * 10 - attackerValue;
    }

    if (move.promotion) {
      priority += 9_000 + (PIECE_PRIORITY_VALUE[move.promotion] ?? 0);
    }

    if (move.san.includes('+')) {
      priority += 500;
    }

    return { action, move, priority };
  }
}

export { moveKey };
