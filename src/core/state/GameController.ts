import type { ChessEngine } from '@/core/chess/ChessEngine';
import { ChessJsAdapter } from '@/core/chess/ChessJsAdapter';
import { ActionValidator } from '@/core/rules/ActionValidator';
import type { ActionResult, GameAction } from '@/types/actions';
import type { LegalMove } from '@/types/chess';
import type { GameState } from '@/types/state';

export class GameController {
  private readonly engine: ChessEngine;
  private readonly validator: ActionValidator;
  private state: GameState;

  constructor(engine: ChessEngine = new ChessJsAdapter(), validator = new ActionValidator()) {
    this.engine = engine;
    this.validator = validator;
    this.state = this.buildSnapshot();
  }

  getState(): GameState {
    return this.state;
  }

  getLegalMoves(from?: string): readonly LegalMove[] {
    return this.engine.getLegalMoves(from);
  }

  dispatch(action: GameAction): ActionResult {
    const validation = this.validator.validate(this.engine, action);
    if (!validation.ok) return validation;

    switch (action.type) {
      case 'move': {
        const moveInput = action.promotion
          ? { from: action.from, to: action.to, promotion: action.promotion }
          : { from: action.from, to: action.to };
        const moved = this.engine.makeMove(moveInput);
        if (!moved) {
          return { ok: false, error: `Failed to execute move: ${action.from} to ${action.to}.` };
        }
        break;
      }
      case 'undo':
        this.engine.undo();
        break;
      case 'restart':
        try {
          this.engine.reset(action.fen);
        } catch {
          return { ok: false, error: 'Invalid starting FEN string.' };
        }
        break;
    }

    this.state = this.buildSnapshot();
    return { ok: true };
  }

  private buildSnapshot(): GameState {
    return {
      board: this.engine.getBoard(),
      turn: this.engine.getTurn(),
      status: this.engine.getStatus(),
      history: this.engine.getHistory(),
      fen: this.engine.getFen(),
      moveNumber: this.engine.getMoveNumber(),
      halfMoveClock: this.engine.getHalfMoveClock(),
    };
  }
}
