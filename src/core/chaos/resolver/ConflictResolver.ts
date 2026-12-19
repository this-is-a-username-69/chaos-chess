import type { ActiveEffect, EffectPayload } from '@/types/chaos';

export interface ConflictResolutionResult {
  readonly nextEffects: ActiveEffect[];
  readonly applied: boolean;
}

function conflictKey(effect: Pick<EffectPayload, 'effectKey' | 'targetId'>): string {
  return `${effect.effectKey}::${effect.targetId ?? 'global'}`;
}

export class ConflictResolver {
  resolve(
    current: readonly ActiveEffect[],
    incoming: EffectPayload,
    appliedAtTurn: number,
  ): ConflictResolutionResult {
    const incomingKey = conflictKey(incoming);
    const matching = current.filter((effect) => conflictKey(effect) === incomingKey);

    const newActive: ActiveEffect = {
      ...incoming,
      remainingTurns: incoming.durationTurns,
      appliedAtTurn,
    };

    if (matching.length === 0 || incoming.conflictStrategy === 'stack') {
      return { nextEffects: [...current, newActive], applied: true };
    }

    switch (incoming.conflictStrategy) {
      case 'ignore':
        return { nextEffects: [...current], applied: false };

      case 'override': {
        const filtered = current.filter((effect) => conflictKey(effect) !== incomingKey);
        return { nextEffects: [...filtered, newActive], applied: true };
      }

      case 'replace_by_priority': {
        const highestExisting = Math.max(...matching.map((effect) => effect.priority));
        if (incoming.priority >= highestExisting) {
          const filtered = current.filter((effect) => conflictKey(effect) !== incomingKey);
          return { nextEffects: [...filtered, newActive], applied: true };
        }
        return { nextEffects: [...current], applied: false };
      }
    }
  }
}
