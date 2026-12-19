export type PieceColor = 'w' | 'b';

export type PieceType = 'k' | 'q' | 'r' | 'b' | 'n' | 'p';

export type PromotionPieceType = Exclude<PieceType, 'k' | 'p'>;

export interface Piece {
  readonly id: string;
  readonly type: PieceType;
  readonly color: PieceColor;
}

export interface MoveRecord {
  readonly index: number;
  readonly from: string;
  readonly to: string;
  readonly piece: PieceType;
  readonly color: PieceColor;
  readonly san: string;
  readonly captured?: PieceType;
  readonly promotion?: PromotionPieceType;
  readonly flags: string;
  readonly fenAfter: string;
}

export type GameResultReason =
  | 'checkmate'
  | 'stalemate'
  | 'insufficient_material'
  | 'threefold_repetition'
  | 'fifty_move_rule'
  | 'draw';

export type GameStatus =
  | { readonly phase: 'active'; readonly inCheck: boolean }
  | {
      readonly phase: 'over';
      readonly reason: GameResultReason;
      readonly winner: PieceColor | null;
    };

export interface LegalMove {
  readonly from: string;
  readonly to: string;
  readonly san: string;
  readonly flags: string;
  readonly promotion?: PromotionPieceType;
  readonly isCapture: boolean;
}
