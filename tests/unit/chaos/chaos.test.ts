import { describe, expect, it } from 'vitest';
import { ChaosEngine } from '@/core/chaos/events/ChaosEngine';
import { SeededRandom } from '@/core/chaos/SeededRandom';
import { ConflictResolver } from '@/core/chaos/resolver/ConflictResolver';
import { EffectResolver } from '@/core/chaos/resolver/EffectResolver';
import type { ActiveEffect, ChaosEventDefinition, EffectPayload } from '@/types/chaos';

function makeEffect(overrides: Partial<EffectPayload> = {}): EffectPayload {
  return {
    id: overrides.id ?? 'eff-1',
    sourceId: overrides.sourceId ?? 'src-1',
    category: overrides.category ?? 'random_event',
    effectKey: overrides.effectKey ?? 'freeze',
    priority: overrides.priority ?? 10,
    durationTurns: overrides.durationTurns === undefined ? 2 : overrides.durationTurns,
    conflictStrategy: overrides.conflictStrategy ?? 'override',
    visibility: overrides.visibility ?? 'public',
    ...(overrides.targetId !== undefined ? { targetId: overrides.targetId } : {}),
    ...(overrides.chainEventIds !== undefined ? { chainEventIds: overrides.chainEventIds } : {}),
  };
}

describe('SeededRandom', () => {
  it('produces reproducible sequences for the same seed and state snapshot', () => {
    const a = new SeededRandom(12345);
    const b = new SeededRandom(12345);
    expect([a.next(), a.next(), a.nextInt(1, 10)]).toEqual([b.next(), b.next(), b.nextInt(1, 10)]);

    const saved = a.getState();
    const expected = a.next();
    a.setState(saved);
    expect(a.next()).toBe(expected);
  });
});

describe('ConflictResolver & EffectResolver', () => {
  it('resolves override, ignore, stack, and replace_by_priority strategies', () => {
    const resolver = new ConflictResolver();
    const base: ActiveEffect[] = [
      { ...makeEffect({ id: 'a', priority: 10 }), remainingTurns: 2, appliedAtTurn: 1 },
    ];

    const ignored = resolver.resolve(base, makeEffect({ id: 'b', conflictStrategy: 'ignore' }), 2);
    expect(ignored.applied).toBe(false);
    expect(ignored.nextEffects).toHaveLength(1);

    const stacked = resolver.resolve(base, makeEffect({ id: 'c', conflictStrategy: 'stack' }), 2);
    expect(stacked.applied).toBe(true);
    expect(stacked.nextEffects).toHaveLength(2);

    const overridden = resolver.resolve(
      base,
      makeEffect({ id: 'd', conflictStrategy: 'override' }),
      2,
    );
    expect(overridden.nextEffects).toHaveLength(1);
    expect(overridden.nextEffects[0]?.id).toBe('d');

    const lowPriority = resolver.resolve(
      base,
      makeEffect({ id: 'e', priority: 5, conflictStrategy: 'replace_by_priority' }),
      2,
    );
    expect(lowPriority.applied).toBe(false);

    const highPriority = resolver.resolve(
      base,
      makeEffect({ id: 'f', priority: 20, conflictStrategy: 'replace_by_priority' }),
      2,
    );
    expect(highPriority.applied).toBe(true);
    expect(highPriority.nextEffects[0]?.id).toBe('f');
  });

  it('orders effects by priority, enforces active-effect cap, and expires durations', () => {
    const effects = new EffectResolver(undefined, 1);
    const summary = effects.applyBatch(
      [],
      [
        makeEffect({ id: 'low', priority: 1, conflictStrategy: 'stack', durationTurns: 1 }),
        makeEffect({ id: 'high', priority: 50, conflictStrategy: 'stack', durationTurns: 2 }),
      ],
      1,
    );
    expect(summary.appliedEffectIds).toEqual(['high']);
    expect(summary.rejectedEffectIds).toEqual(['low']);

    const afterTick1 = effects.tickDurations(summary.nextEffects);
    expect(afterTick1[0]?.remainingTurns).toBe(1);
    expect(effects.tickDurations(afterTick1)).toHaveLength(0);
  });
});

describe('ChaosEngine', () => {
  it('registers mechanics dynamically and rejects duplicate ids', () => {
    const engine = new ChaosEngine({ seed: 7 });
    const event: ChaosEventDefinition = {
      id: 'evt-pulse',
      name: 'Pulse',
      description: 'Triggers every 2 turns',
      category: 'random_event',
      visibility: 'public',
      trigger: { type: 'turn_based', intervalTurns: 2 },
      createEffects: () => [makeEffect({ id: 'eff-pulse', durationTurns: 2 })],
    };

    engine.registries.events.register(event);
    expect(() => {
      engine.registries.events.register(event);
    }).toThrow(/already registered/i);

    expect(engine.advanceTurn(1, 'w')).toHaveLength(0);
    expect(engine.advanceTurn(2, 'b')).toHaveLength(1);
    expect(engine.getPublicState().activeEffects).toHaveLength(1);
  });

  it('hides future queued events and hidden effects from public state', () => {
    const engine = new ChaosEngine({ seed: 9 });
    engine.registries.events.register({
      id: 'evt-secret',
      name: 'Secret',
      description: 'Hidden event',
      category: 'random_event',
      visibility: 'hidden',
      trigger: { type: 'delayed', delayTurns: 2 },
      createEffects: () => [makeEffect({ id: 'eff-secret', visibility: 'hidden' })],
    });

    expect(engine.scheduleEvent('evt-secret', 3)).toBe(true);
    const before = engine.getPublicState();
    expect(before.pendingHiddenCount).toBe(1);
    expect(before.history).toHaveLength(0);

    engine.advanceTurn(3, 'w');
    const after = engine.getPublicState();
    expect(after.pendingHiddenCount).toBe(0);
    expect(after.activeEffects).toHaveLength(0);
    expect(after.history).toHaveLength(0);
  });

  it('prevents infinite event chains via cycle detection', () => {
    const engine = new ChaosEngine({ seed: 11, maxChainDepth: 4 });
    engine.registries.events.register({
      id: 'evt-a',
      name: 'A',
      description: 'Chains to B',
      category: 'random_event',
      visibility: 'public',
      trigger: { type: 'turn_based', intervalTurns: 1 },
      createEffects: () => [makeEffect({ id: 'eff-a', chainEventIds: ['evt-b'] })],
    });
    engine.registries.events.register({
      id: 'evt-b',
      name: 'B',
      description: 'Chains back to A',
      category: 'random_event',
      visibility: 'public',
      trigger: { type: 'event_chain', sourceEventId: 'evt-a' },
      createEffects: () => [makeEffect({ id: 'eff-b', chainEventIds: ['evt-a'] })],
    });

    const fired = engine.advanceTurn(1, 'w');
    expect(fired.map((entry) => entry.sourceId)).toEqual(['evt-a', 'evt-b']);
  });
});
