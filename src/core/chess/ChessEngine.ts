import type { BoardState } from '@/types/board';
import type {
  GameStatus,
  LegalMove,
  MoveRecord,
  PieceColor,
  PromotionPieceType,
} from '@/types/chess';

export interface ChessMoveInput {
  readonly from: string;
  readonly to: string;
  readonly promotion?: PromotionPieceType;
}

export interface ChessEngine {
  getBoard(): BoardState;
  getTurn(): PieceColor;
  getFen(): string;
  getStatus(): GameStatus;
  getLegalMoves(from?: string): readonly LegalMove[];
  getHistory(): readonly MoveRecord[];
  getMoveNumber(): number;
  getHalfMoveClock(): number;
  makeMove(input: ChessMoveInput): MoveRecord | null;
  undo(): MoveRecord | null;
  reset(fen?: string): void;
  clone(): ChessEngine;
}
