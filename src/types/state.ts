import type { BoardState } from '@/types/board';
import type { GameStatus, MoveRecord, PieceColor } from '@/types/chess';

export interface GameState {
  readonly board: BoardState;
  readonly turn: PieceColor;
  readonly status: GameStatus;
  readonly history: readonly MoveRecord[];
  readonly fen: string;
  readonly moveNumber: number;
  readonly halfMoveClock: number;
}
