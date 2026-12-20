import type { Piece } from '@/types/chess';

export type TileType = 'normal' | 'fire' | 'ice' | 'portal' | 'void';

export interface BoardPosition {
  readonly file: number;
  readonly rank: number;
}

export interface BoardDimensions {
  readonly files: number;
  readonly ranks: number;
}

export interface BoardSquare {
  readonly id: string;
  readonly position: BoardPosition;
  readonly accessible: boolean;
  readonly tileType?: TileType;
  readonly portalTargetId?: string;
  readonly piece: Piece | null;
}

export interface BoardState {
  readonly dimensions: BoardDimensions;
  readonly squares: Readonly<Record<string, BoardSquare>>;
}
