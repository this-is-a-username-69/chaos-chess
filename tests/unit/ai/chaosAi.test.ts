import { describe, expect, it } from 'vitest';
import { ChaosDecisionAdvisor } from '@/ai/agents/ChaosDecisionAdvisor';
import { ChaosEvaluator } from '@/ai/evaluation/ChaosEvaluator';
import { AI_PERSONALITIES } from '@/ai/personalities/profiles';
import { createEmptyBoard, setSquarePiece } from '@/core/board/board';
import { linkPortals } from '@/core/board/boardOps';
import { STANDARD_BOARD_DIMENSIONS } from '@/core/board/coordinates';
import type { PublicChaosState } from '@/types/chaos';

const emptyChaos: PublicChaosState = {
  activeEffects: [],
  history: [],
  pendingHiddenCount: 0,
  activeEnvironmentId: null,
};

describe('Phase 7 Chaos-Aware AI', () => {
  it('rewards Center Throne proximity and portal control without reading hidden events', () => {
    const evaluator = new ChaosEvaluator();
    let board = createEmptyBoard(STANDARD_BOARD_DIMENSIONS);
    board = setSquarePiece(board, 'e4', { id: 'w-k', type: 'k', color: 'w' });
    board = setSquarePiece(board, 'a8', { id: 'b-k', type: 'k', color: 'b' });
    board = linkPortals(board, 'e4', 'h8');

    const score = evaluator.evaluate({
      board,
      turn: 'w',
      chaosState: emptyChaos,
      personality: AI_PERSONALITIES.balanced,
      centerThroneEnabled: true,
    });
    expect(score).toBeGreaterThan(100);
  });

  it('weights pendingHiddenCount differently for defensive vs chaotic personalities', () => {
    const evaluator = new ChaosEvaluator();
    const board = createEmptyBoard(STANDARD_BOARD_DIMENSIONS);
    const hiddenChaos: PublicChaosState = { ...emptyChaos, pendingHiddenCount: 2 };

    const defensive = evaluator.evaluate({
      board,
      turn: 'w',
      chaosState: hiddenChaos,
      personality: AI_PERSONALITIES.defensive,
      centerThroneEnabled: false,
    });
    const chaotic = evaluator.evaluate({
      board,
      turn: 'w',
      chaosState: hiddenChaos,
      personality: AI_PERSONALITIES.chaotic,
      centerThroneEnabled: false,
    });
    expect(chaotic).toBeGreaterThan(defensive);
  });

  it('recommends cleansing frost_slow and respects difficulty gating', () => {
    const advisor = new ChaosDecisionAdvisor();
    const frosted: PublicChaosState = {
      ...emptyChaos,
      activeEffects: [
        {
          id: 'eff-f',
          sourceId: 'evt-cold-snap',
          category: 'environmental_effect',
          effectKey: 'frost_slow',
          priority: 15,
          durationTurns: 2,
          remainingTurns: 2,
          appliedAtTurn: 1,
          conflictStrategy: 'override',
          visibility: 'public',
        },
      ],
    };

    expect(advisor.recommend(frosted, 'b', 1, AI_PERSONALITIES.balanced)).toBeNull();
    expect(advisor.recommend(frosted, 'b', 3, AI_PERSONALITIES.balanced)?.id).toBe(
      'ab-cleansing-pulse',
    );
    expect(advisor.recommend(emptyChaos, 'b', 4, AI_PERSONALITIES.aggressive)?.id).toBe(
      'card-chaos-spark',
    );
  });
});
