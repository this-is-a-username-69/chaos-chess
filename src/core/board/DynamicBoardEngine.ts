import { setSquarePiece } from '@/core/board/board';
import { buildPresetBoard, resizeBoard, type BoardPresetId } from '@/core/board/boardOps';
import { generateDynamicMoves } from '@/core/board/dynamicMoves';
import type { ActionResult, MoveAction } from '@/types/actions';
import type { BoardDimensions, BoardState } from '@/types/board';
import type { GameStatus, LegalMove, MoveRecord, Piece, PieceColor } from '@/types/chess';

interface Snapshot {
  board: BoardState;
  turn: PieceColor;
  history: MoveRecord[];
}

export class DynamicBoardEngine {
  private presetId: BoardPresetId;
  private board: BoardState;
  private turn: PieceColor = 'w';
  private history: MoveRecord[] = [];
  private snapshots: Snapshot[] = [];
  private lastEvicted: Piece[] = [];

  constructor(presetId: BoardPresetId = 'mini-6x6') {
    this.presetId = presetId;
    this.board = buildPresetBoard(presetId);
  }

  getBoard(): BoardState {
    return this.board;
  }

  getTurn(): PieceColor {
    return this.turn;
  }

  getHistory(): readonly MoveRecord[] {
    return this.history;
  }

  getLastEvicted(): readonly Piece[] {
    return this.lastEvicted;
  }

  getStatus(): GameStatus {
    let whiteKing = false;
    let blackKing = false;
    for (const sq of Object.values(this.board.squares)) {
      if (sq.piece?.type === 'k') {
        if (sq.piece.color === 'w') whiteKing = true;
        if (sq.piece.color === 'b') blackKing = true;
      }
    }
    if (!whiteKing) return { phase: 'over', reason: 'checkmate', winner: 'b' };
    if (!blackKing) return { phase: 'over', reason: 'checkmate', winner: 'w' };
    return { phase: 'active', inCheck: false };
  }

  getLegalMoves(from?: string): readonly LegalMove[] {
    return generateDynamicMoves(this.board, this.turn, from);
  }

  makeMove(action: MoveAction): ActionResult {
    if (this.getStatus().phase === 'over') {
      return { ok: false, error: 'Game is already over.' };
    }
    const move = this.getLegalMoves(action.from).find((m) => m.to === action.to);
    if (!move) {
      return { ok: false, error: `Illegal move: ${action.from} to ${action.to}.` };
    }

    const fromSq = this.board.squares[action.from];
    const toSq = this.board.squares[action.to];
    if (!fromSq?.piece || !toSq) {
      return { ok: false, error: 'Invalid square reference.' };
    }

    this.snapshots.push({ board: this.board, turn: this.turn, history: [...this.history] });

    const movingPiece = fromSq.piece;
    const capturedPiece = toSq.piece;
    let finalTo = action.to;
    let nextBoard = setSquarePiece(this.board, action.from, null);

    // Resolve portal teleportation when destination is a linked open portal
    if (toSq.tileType === 'portal' && toSq.portalTargetId) {
      const portalDest = nextBoard.squares[toSq.portalTargetId];
      if (
        portalDest &&
        portalDest.accessible &&
        portalDest.tileType !== 'void' &&
        !portalDest.piece
      ) {
        finalTo = portalDest.id;
      }
    }

    // Auto-promote pawns reaching far rank
    const isPromotionRank =
      movingPiece.type === 'p' &&
      ((movingPiece.color === 'w' &&
        (nextBoard.squares[finalTo]?.position.rank ?? 0) === nextBoard.dimensions.ranks - 1) ||
        (movingPiece.color === 'b' && (nextBoard.squares[finalTo]?.position.rank ?? 0) === 0));

    const placedPiece: Piece = isPromotionRank
      ? { ...movingPiece, type: action.promotion ?? 'q' }
      : movingPiece;

    nextBoard = setSquarePiece(nextBoard, finalTo, placedPiece);

    const record: MoveRecord = {
      index: this.history.length,
      from: action.from,
      to: finalTo,
      piece: movingPiece.type,
      color: movingPiece.color,
      san: finalTo !== action.to ? `${move.san}⇢${finalTo}` : move.san,
      flags: move.flags,
      fenAfter: `dynamic:${String(nextBoard.dimensions.files)}x${String(nextBoard.dimensions.ranks)}`,
      ...(capturedPiece ? { captured: capturedPiece.type } : {}),
      ...(isPromotionRank ? { promotion: action.promotion ?? 'q' } : {}),
    };

    this.board = nextBoard;
    this.history = [...this.history, record];
    this.turn = this.turn === 'w' ? 'b' : 'w';
    return { ok: true };
  }

  resize(dimensions: BoardDimensions): readonly Piece[] {
    this.snapshots.push({ board: this.board, turn: this.turn, history: [...this.history] });
    const result = resizeBoard(this.board, dimensions);
    this.board = result.board;
    this.lastEvicted = [...result.evictedPieces];
    return result.evictedPieces;
  }

  undo(): boolean {
    const prev = this.snapshots.pop();
    if (!prev) return false;
    this.board = prev.board;
    this.turn = prev.turn;
    this.history = prev.history;
    return true;
  }

  reset(presetId?: BoardPresetId): void {
    if (presetId) this.presetId = presetId;
    this.board = buildPresetBoard(this.presetId);
    this.turn = 'w';
    this.history = [];
    this.snapshots = [];
    this.lastEvicted = [];
  }
}
