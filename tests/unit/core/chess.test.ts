import { describe, expect, it } from 'vitest';
import { GameController } from '@/core/state/GameController';

describe('Standard chess engine & GameController', () => {
  it('initializes standard 8x8 starting position', () => {
    const controller = new GameController();
    const state = controller.getState();

    expect(state.turn).toBe('w');
    expect(state.status).toEqual({ phase: 'active', inCheck: false });
    expect(state.history).toHaveLength(0);
    expect(state.board.squares.e1?.piece?.type).toBe('k');
    expect(state.board.squares.e8?.piece?.type).toBe('k');
  });

  it('validates legal moves and rejects illegal moves', () => {
    const controller = new GameController();
    expect(controller.dispatch({ type: 'move', from: 'e2', to: 'e5' }).ok).toBe(false);
    expect(controller.dispatch({ type: 'move', from: 'e2', to: 'e4' }).ok).toBe(true);
    expect(controller.getState().turn).toBe('b');
    expect(controller.getState().history[0]?.san).toBe('e4');
  });

  it('detects castling (kingside)', () => {
    const controller = new GameController();
    controller.dispatch({
      type: 'restart',
      fen: 'r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1',
    });
    const res = controller.dispatch({ type: 'move', from: 'e1', to: 'g1' });
    expect(res.ok).toBe(true);
    expect(controller.getState().board.squares.g1?.piece?.type).toBe('k');
    expect(controller.getState().board.squares.f1?.piece?.type).toBe('r');
  });

  it('handles en passant capture', () => {
    const controller = new GameController();
    controller.dispatch({ type: 'move', from: 'e2', to: 'e4' });
    controller.dispatch({ type: 'move', from: 'a7', to: 'a6' });
    controller.dispatch({ type: 'move', from: 'e4', to: 'e5' });
    controller.dispatch({ type: 'move', from: 'd7', to: 'd5' });
    const ep = controller.dispatch({ type: 'move', from: 'e5', to: 'd6' });

    expect(ep.ok).toBe(true);
    expect(controller.getState().board.squares.d5?.piece).toBeNull();
    expect(controller.getState().board.squares.d6?.piece?.type).toBe('p');
  });

  it('requires promotion piece and promotes pawn cleanly', () => {
    const controller = new GameController();
    controller.dispatch({
      type: 'restart',
      fen: '4k3/P7/8/8/8/8/8/4K3 w - - 0 1',
    });

    const missing = controller.dispatch({ type: 'move', from: 'a7', to: 'a8' });
    expect(missing.ok).toBe(false);

    const promoted = controller.dispatch({
      type: 'move',
      from: 'a7',
      to: 'a8',
      promotion: 'q',
    });
    expect(promoted.ok).toBe(true);
    expect(controller.getState().board.squares.a8?.piece?.type).toBe('q');
  });

  it('detects checkmate (Fool’s Mate)', () => {
    const controller = new GameController();
    controller.dispatch({ type: 'move', from: 'f2', to: 'f3' });
    controller.dispatch({ type: 'move', from: 'e7', to: 'e5' });
    controller.dispatch({ type: 'move', from: 'g2', to: 'g4' });
    controller.dispatch({ type: 'move', from: 'd8', to: 'h4' });

    expect(controller.getState().status).toEqual({
      phase: 'over',
      reason: 'checkmate',
      winner: 'b',
    });
    expect(controller.dispatch({ type: 'move', from: 'a2', to: 'a3' }).ok).toBe(false);
  });

  it('detects stalemate and insufficient material', () => {
    const controller = new GameController();
    controller.dispatch({
      type: 'restart',
      fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1',
    });
    expect(controller.getState().status).toEqual({
      phase: 'over',
      reason: 'stalemate',
      winner: null,
    });

    controller.dispatch({
      type: 'restart',
      fen: '4k3/8/8/8/8/8/8/4K3 w - - 0 1',
    });
    expect(controller.getState().status).toEqual({
      phase: 'over',
      reason: 'insufficient_material',
      winner: null,
    });
  });

  it('supports undo and restart', () => {
    const controller = new GameController();
    expect(controller.dispatch({ type: 'undo' }).ok).toBe(false);

    controller.dispatch({ type: 'move', from: 'e2', to: 'e4' });
    controller.dispatch({ type: 'move', from: 'c7', to: 'c5' });
    expect(controller.getState().history).toHaveLength(2);

    expect(controller.dispatch({ type: 'undo' }).ok).toBe(true);
    expect(controller.getState().history).toHaveLength(1);
    expect(controller.getState().turn).toBe('b');

    expect(controller.dispatch({ type: 'restart' }).ok).toBe(true);
    expect(controller.getState().history).toHaveLength(0);
    expect(controller.getState().turn).toBe('w');
  });
});
