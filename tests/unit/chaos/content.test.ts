import { describe, expect, it } from 'vitest';
import { STANDARD_ABILITIES } from '@/core/chaos/abilities/standardAbilities';
import { STANDARD_CARDS } from '@/core/chaos/cards/standardCards';
import { STANDARD_ENVIRONMENTS } from '@/core/chaos/environments/standardEnvironments';
import { ChaosEngine } from '@/core/chaos/events/ChaosEngine';
import { STANDARD_EVENTS } from '@/core/chaos/events/standardEvents';
import { registerStandardChaosContent } from '@/core/chaos/registerStandardContent';
import { createEmptyBoard, setSquarePiece } from '@/core/board/board';
import { STANDARD_BOARD_DIMENSIONS } from '@/core/board/coordinates';
import { evaluateVictory } from '@/core/rules/VictoryEvaluator';

describe('Phase 5 Chaos Content', () => {
  it('registers 5 events, 5 abilities, 4 cards, and schedules 1 hidden omen', () => {
    const engine = new ChaosEngine({ seed: 100 });
    registerStandardChaosContent(engine);

    expect(STANDARD_EVENTS).toHaveLength(5);
    expect(STANDARD_ABILITIES).toHaveLength(5);
    expect(STANDARD_CARDS).toHaveLength(4);
    expect(STANDARD_ENVIRONMENTS.filter((e) => e.id !== 'default')).toHaveLength(2);
    expect(engine.getPublicState().pendingHiddenCount).toBe(1);
  });

  it('chains Solar Flare into Aftershock on turn 4 and hides Hidden Omen on turn 3', () => {
    const engine = new ChaosEngine({ seed: 100 });
    registerStandardChaosContent(engine);

    engine.advanceTurn(3, 'w');
    expect(engine.getPublicState().pendingHiddenCount).toBe(0);
    expect(
      engine.getPublicState().history.some((entry) => entry.sourceId === 'evt-hidden-omen'),
    ).toBe(false);

    engine.advanceTurn(4, 'b');
    const ids = engine.getPublicState().history.map((entry) => entry.sourceId);
    expect(ids).toContain('evt-solar-flare');
    expect(ids).toContain('evt-aftershock');
  });

  it('activates abilities and cards through the shared effect resolver', () => {
    const engine = new ChaosEngine({ seed: 100 });
    registerStandardChaosContent(engine);

    expect(engine.activateAbility('ab-frost-ward', 1, 'w')?.sourceId).toBe('ab-frost-ward');
    expect(engine.playCard('card-chaos-spark', 2, 'w')?.sourceId).toBe('card-chaos-spark');

    const keys = engine.getPublicState().activeEffects.map((e) => e.effectKey);
    expect(keys).toContain('shield_ward');
    expect(keys).toContain('chaos_spark');
    expect(keys).toContain('tempo_heat');
    expect(keys).toContain('board_tremor');
  });

  it('evaluates Center Throne alternative victory and respects checkmate priority', () => {
    const board = setSquarePiece(createEmptyBoard(STANDARD_BOARD_DIMENSIONS), 'e4', {
      id: 'w-k-e4',
      type: 'k',
      color: 'w',
    });

    expect(evaluateVictory({ phase: 'active', inCheck: false }, board, true)).toEqual({
      phase: 'over',
      reason: 'center_throne',
      winner: 'w',
    });

    expect(evaluateVictory({ phase: 'active', inCheck: false }, board, false)).toEqual({
      phase: 'active',
      inCheck: false,
    });

    expect(
      evaluateVictory({ phase: 'over', reason: 'checkmate', winner: 'b' }, board, true),
    ).toEqual({
      phase: 'over',
      reason: 'checkmate',
      winner: 'b',
    });
  });
});
