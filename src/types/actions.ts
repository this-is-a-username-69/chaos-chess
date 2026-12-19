import type { PromotionPieceType } from '@/types/chess';

export interface MoveAction {
  readonly type: 'move';
  readonly from: string;
  readonly to: string;
  readonly promotion?: PromotionPieceType;
}

export interface UndoAction {
  readonly type: 'undo';
}

export interface RestartAction {
  readonly type: 'restart';
  readonly fen?: string;
}

export type GameAction = MoveAction | UndoAction | RestartAction;

export type ActionResult = { readonly ok: true } | { readonly ok: false; readonly error: string };
