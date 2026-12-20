import { describe, expect, it } from 'vitest';
import { ActionGenerator } from '@/ai/agents/ActionGenerator';
import { DecisionController } from '@/ai/agents/DecisionController';
import { PositionEvaluator } from '@/ai/evaluation/PositionEvaluator';
import { AI_PERSONALITIES, AI_PERSONALITY_LIST } from '@/ai/personalities/profiles';
import { ChessJsAdapter } from '@/core/chess/ChessJsAdapter';
import { GameController } from '@/core/state/GameController';

describe('AI foundation & engine upgrades', () => {
  it('exposes 7 distinct personality profiles sharing one engine', () => {
    expect(AI_PERSONALITY_LIST).toHaveLength(7);
    expect(AI_PERSONALITIES.aggressive.captureBonus).toBeGreaterThan(
      AI_PERSONALITIES.defensive.captureBonus,
    );
    expect(AI_PERSONALITIES.chaotic.randomnessFactor).toBeGreaterThan(
      AI_PERSONALITIES.tactical.randomnessFactor,
    );
  });

  it('evaluates material advantage accurately from White perspective', () => {
    const evaluator = new PositionEvaluator();
    const whiteUpQueen = new ChessJsAdapter('4k3/8/8/8/8/8/8/3QK3 w - - 0 1');
    const blackUpQueen = new ChessJsAdapter('3qk3/8/8/8/8/8/8/4K3 w - - 0 1');

    expect(evaluator.evaluate(whiteUpQueen, AI_PERSONALITIES.balanced)).toBeGreaterThan(500);
    expect(evaluator.evaluate(blackUpQueen, AI_PERSONALITIES.balanced)).toBeLessThan(-500);
  });

  it('rewards centralized knights via piece-square tables', () => {
    const evaluator = new PositionEvaluator();
    const centralKnight = new ChessJsAdapter('4k3/p7/8/8/4N3/8/P7/4K3 w - - 0 1');
    const cornerKnight = new ChessJsAdapter('4k3/p7/8/8/8/8/P7/N3K3 w - - 0 1');

    expect(evaluator.evaluate(centralKnight, AI_PERSONALITIES.balanced)).toBeGreaterThan(
      evaluator.evaluate(cornerKnight, AI_PERSONALITIES.balanced),
    );
  });

  it('awards bishop pair bonus over bishop plus knight', () => {
    const evaluator = new PositionEvaluator();
    const bishopPair = new ChessJsAdapter('4k3/8/8/8/3BB3/8/8/4K3 w - - 0 1');
    const bishopKnight = new ChessJsAdapter('4k3/8/8/8/3BN3/8/8/4K3 w - - 0 1');

    expect(evaluator.evaluate(bishopPair, AI_PERSONALITIES.balanced)).toBeGreaterThan(
      evaluator.evaluate(bishopKnight, AI_PERSONALITIES.balanced),
    );
  });

  it('scores passed pawns higher than doubled isolated pawns', () => {
    const evaluator = new PositionEvaluator();
    const passed = new ChessJsAdapter('4k3/8/4P3/8/8/8/8/4K3 w - - 0 1');
    const doubled = new ChessJsAdapter('4k3/8/8/4p3/8/4P3/4P3/4K3 w - - 0 1');

    expect(evaluator.evaluate(passed, AI_PERSONALITIES.balanced)).toBeGreaterThan(
      evaluator.evaluate(doubled, AI_PERSONALITIES.balanced),
    );
  });

  it('encourages king centralization in endgames', () => {
    const evaluator = new PositionEvaluator();
    const centralKing = new ChessJsAdapter('7k/p7/8/4K3/8/8/P7/8 w - - 0 1');
    const cornerKing = new ChessJsAdapter('7k/p7/8/8/8/8/P7/K7 w - - 0 1');

    expect(evaluator.evaluate(centralKing, AI_PERSONALITIES.balanced)).toBeGreaterThan(
      evaluator.evaluate(cornerKing, AI_PERSONALITIES.balanced),
    );
  });

  it('orders MVV-LVA captures so PxQ ranks ahead of QxP', () => {
    const generator = new ActionGenerator();
    // White pawn on d4 can capture Black queen on e5; White queen on d1 can capture Black pawn on d5
    const engine = new ChessJsAdapter('4k3/8/8/3pq3/3P4/8/8/3QK3 w - - 0 1');
    const moves = generator.generateMoves(engine);
    const first = moves[0]?.action;

    expect(first).toEqual({ type: 'move', from: 'd4', to: 'e5' });
  });

  it('returns a legal move that passes centralized ActionValidator', () => {
    const game = new GameController();
    const ai = new DecisionController();

    const result = ai.chooseMove({
      requestId: 1,
      fen: game.getState().fen,
      difficulty: 2,
      personality: 'balanced',
      seed: 42,
    });

    expect(result.cancelled).toBe(false);
    expect(result.action).not.toBeNull();
    if (result.action) {
      expect(game.dispatch(result.action).ok).toBe(true);
    }
  });

  it('finds an immediate mate-in-1 at intermediate difficulty', () => {
    const game = new GameController();
    game.dispatch({ type: 'move', from: 'f2', to: 'f3' });
    game.dispatch({ type: 'move', from: 'e7', to: 'e5' });
    game.dispatch({ type: 'move', from: 'g2', to: 'g4' });

    const ai = new DecisionController();
    const result = ai.chooseMove({
      requestId: 2,
      fen: game.getState().fen,
      difficulty: 3,
      personality: 'tactical',
      seed: 1,
    });

    expect(result.action).toEqual({ type: 'move', from: 'd8', to: 'h4' });
  });

  it('honors cancellation callback and returns safe fallback', () => {
    const game = new GameController();
    const ai = new DecisionController();

    const result = ai.chooseMove(
      {
        requestId: 3,
        fen: game.getState().fen,
        difficulty: 5,
        personality: 'balanced',
        seed: 7,
      },
      () => true,
    );

    expect(result.cancelled).toBe(true);
    expect(result.action).not.toBeNull();
  });

  it('returns null action when game is already over', () => {
    const ai = new DecisionController();
    const result = ai.chooseMove({
      requestId: 4,
      fen: '7k/5Q2/6K1/8/8/8/8/8 b - - 0 1',
      difficulty: 1,
      personality: 'balanced',
    });

    expect(result.action).toBeNull();
  });
});
