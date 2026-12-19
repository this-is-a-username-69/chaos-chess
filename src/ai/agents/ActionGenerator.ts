import type { ChessEngine } from '@/core/chess/ChessEngine';
import type { MoveAction } from '@/types/actions';
import type { LegalMove } from '@/types/chess';

export interface GeneratedAction {
  readonly action: MoveAction;
  readonly move: LegalMove;
  readonly priority: number;
}

export class ActionGenerator {
  generateMoves(engine: ChessEngine): readonly GeneratedAction[] {
    const status = engine.getStatus();
    if (status.phase === 'over') return [];

    const legalMoves = engine.getLegalMoves();
    const actions: GeneratedAction[] = legalMoves.map((move) => {
      const action: MoveAction = move.promotion
        ? { type: 'move', from: move.from, to: move.to, promotion: move.promotion }
        : { type: 'move', from: move.from, to: move.to };

      let priority = 0;
      if (move.isCapture) priority += 100;
      if (move.promotion) priority += 90;
      if (move.san.includes('+')) priority += 40;
      if (move.san.includes('#')) priority += 1000;

      return { action, move, priority };
    });

    actions.sort((a, b) => b.priority - a.priority);
    return actions;
  }
}
