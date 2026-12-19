import { Chess, type Square } from 'chess.js';
import { createEmptyBoard, setSquarePiece } from '@/core/board/board';
import { STANDARD_BOARD_DIMENSIONS } from '@/core/board/coordinates';
import type { ChessEngine, ChessMoveInput } from '@/core/chess/ChessEngine';
import type { BoardState } from '@/types/board';
import type {
  GameStatus,
  LegalMove,
  MoveRecord,
  PieceColor,
  PromotionPieceType,
} from '@/types/chess';

const DEFAULT_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';

function isPromotionPiece(value: string | undefined): value is PromotionPieceType {
  return value === 'q' || value === 'r' || value === 'b' || value === 'n';
}

function buildMoveFlags(move: {
  isCapture: () => boolean;
  isPromotion: () => boolean;
  isEnPassant: () => boolean;
  isKingsideCastle: () => boolean;
  isQueensideCastle: () => boolean;
  isBigPawn: () => boolean;
}): string {
  let flags = '';
  if (move.isCapture()) flags += 'c';
  if (move.isPromotion()) flags += 'p';
  if (move.isEnPassant()) flags += 'e';
  if (move.isKingsideCastle()) flags += 'k';
  if (move.isQueensideCastle()) flags += 'q';
  if (move.isBigPawn()) flags += 'b';
  return flags || 'n';
}

export class ChessJsAdapter implements ChessEngine {
  private chess: Chess;
  private moveHistory: MoveRecord[] = [];

  constructor(initialFen?: string) {
    this.chess = new Chess(initialFen ?? DEFAULT_FEN);
  }

  getBoard(): BoardState {
    let board = createEmptyBoard(STANDARD_BOARD_DIMENSIONS);
    const matrix = this.chess.board();
    for (const row of matrix) {
      for (const cell of row) {
        if (!cell) continue;
        board = setSquarePiece(board, cell.square, {
          id: `${cell.color}-${cell.type}-${cell.square}`,
          color: cell.color,
          type: cell.type,
        });
      }
    }
    return board;
  }

  getTurn(): PieceColor {
    return this.chess.turn();
  }

  getFen(): string {
    return this.chess.fen();
  }

  getStatus(): GameStatus {
    if (this.chess.isCheckmate()) {
      const winner: PieceColor = this.chess.turn() === 'w' ? 'b' : 'w';
      return { phase: 'over', reason: 'checkmate', winner };
    }
    if (this.chess.isStalemate()) {
      return { phase: 'over', reason: 'stalemate', winner: null };
    }
    if (this.chess.isInsufficientMaterial()) {
      return { phase: 'over', reason: 'insufficient_material', winner: null };
    }
    if (this.chess.isThreefoldRepetition()) {
      return { phase: 'over', reason: 'threefold_repetition', winner: null };
    }
    if (this.chess.isDrawByFiftyMoves()) {
      return { phase: 'over', reason: 'fifty_move_rule', winner: null };
    }
    if (this.chess.isDraw()) {
      return { phase: 'over', reason: 'draw', winner: null };
    }
    return { phase: 'active', inCheck: this.chess.inCheck() };
  }

  getLegalMoves(from?: string): readonly LegalMove[] {
    const rawMoves = from
      ? this.chess.moves({ square: from as Square, verbose: true })
      : this.chess.moves({ verbose: true });

    return rawMoves.map((move) => {
      const base: LegalMove = {
        from: move.from,
        to: move.to,
        san: move.san,
        flags: buildMoveFlags(move),
        isCapture: move.isCapture(),
      };
      if (isPromotionPiece(move.promotion)) {
        return { ...base, promotion: move.promotion };
      }
      return base;
    });
  }

  getHistory(): readonly MoveRecord[] {
    return this.moveHistory;
  }

  getMoveNumber(): number {
    return this.chess.moveNumber();
  }

  getHalfMoveClock(): number {
    const parts = this.chess.fen().split(' ');
    const clock = parts[4];
    return clock ? Number.parseInt(clock, 10) : 0;
  }

  makeMove(input: ChessMoveInput): MoveRecord | null {
    try {
      const moveObj = input.promotion
        ? { from: input.from, to: input.to, promotion: input.promotion }
        : { from: input.from, to: input.to };
      const result = this.chess.move(moveObj);
      const recordBase: MoveRecord = {
        index: this.moveHistory.length,
        from: result.from,
        to: result.to,
        piece: result.piece,
        color: result.color,
        san: result.san,
        flags: buildMoveFlags(result),
        fenAfter: this.chess.fen(),
      };
      const withCaptured = result.captured
        ? { ...recordBase, captured: result.captured }
        : recordBase;
      const record = isPromotionPiece(result.promotion)
        ? { ...withCaptured, promotion: result.promotion }
        : withCaptured;
      this.moveHistory = [...this.moveHistory, record];
      return record;
    } catch {
      return null;
    }
  }

  undo(): MoveRecord | null {
    const undone = this.chess.undo();
    if (!undone) return null;
    const removed = this.moveHistory[this.moveHistory.length - 1] ?? null;
    this.moveHistory = this.moveHistory.slice(0, -1);
    return removed;
  }

  reset(fen?: string): void {
    this.chess = new Chess(fen ?? DEFAULT_FEN);
    this.moveHistory = [];
  }

  clone(): ChessEngine {
    const copy = new ChessJsAdapter(this.chess.fen());
    copy.moveHistory = [...this.moveHistory];
    return copy;
  }
}
