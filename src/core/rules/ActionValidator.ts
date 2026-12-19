import type { ChessEngine } from '@/core/chess/ChessEngine';
import type { ActionResult, GameAction } from '@/types/actions';

export class ActionValidator {
  validate(engine: ChessEngine, action: GameAction): ActionResult {
    switch (action.type) {
      case 'restart':
        return { ok: true };
      case 'undo':
        return engine.getHistory().length > 0
          ? { ok: true }
          : { ok: false, error: 'No moves available to undo.' };
      case 'move': {
        const status = engine.getStatus();
        if (status.phase === 'over') {
          return { ok: false, error: 'Game is already over.' };
        }
        const legalMoves = engine.getLegalMoves(action.from);
        const candidates = legalMoves.filter((m) => m.to === action.to);
        if (candidates.length === 0) {
          return { ok: false, error: `Illegal move: ${action.from} to ${action.to}.` };
        }
        const needsPromotion = candidates.some((m) => m.promotion !== undefined);
        if (needsPromotion && !action.promotion) {
          return { ok: false, error: 'Pawn promotion piece must be specified.' };
        }
        if (
          needsPromotion &&
          action.promotion &&
          !candidates.some((m) => m.promotion === action.promotion)
        ) {
          return { ok: false, error: `Invalid promotion piece: ${action.promotion}.` };
        }
        return { ok: true };
      }
    }
  }
}
