import { ConflictResolver } from '@/core/chaos/resolver/ConflictResolver';
import type { ActiveEffect, EffectPayload } from '@/types/chaos';

export const DEFAULT_MAX_ACTIVE_EFFECTS = 100;

export interface EffectResolutionSummary {
  readonly nextEffects: ActiveEffect[];
  readonly appliedEffectIds: string[];
  readonly rejectedEffectIds: string[];
  readonly chainedEventIds: string[];
}

export class EffectResolver {
  private readonly conflictResolver: ConflictResolver;
  private readonly maxActiveEffects: number;

  constructor(
    conflictResolver = new ConflictResolver(),
    maxActiveEffects = DEFAULT_MAX_ACTIVE_EFFECTS,
  ) {
    this.conflictResolver = conflictResolver;
    this.maxActiveEffects = maxActiveEffects;
  }

  applyBatch(
    current: readonly ActiveEffect[],
    incoming: readonly EffectPayload[],
    turnNumber: number,
  ): EffectResolutionSummary {
    const ordered = [...incoming].sort((a, b) => b.priority - a.priority);
    let nextEffects = [...current];
    const appliedEffectIds: string[] = [];
    const rejectedEffectIds: string[] = [];
    const chainedEventIds: string[] = [];

    for (const effect of ordered) {
      if (nextEffects.length >= this.maxActiveEffects && effect.conflictStrategy === 'stack') {
        rejectedEffectIds.push(effect.id);
        continue;
      }
      const resolution = this.conflictResolver.resolve(nextEffects, effect, turnNumber);
      nextEffects = resolution.nextEffects;
      if (resolution.applied) {
        appliedEffectIds.push(effect.id);
        if (effect.chainEventIds) {
          chainedEventIds.push(...effect.chainEventIds);
        }
      } else {
        rejectedEffectIds.push(effect.id);
      }
    }

    return {
      nextEffects,
      appliedEffectIds,
      rejectedEffectIds,
      chainedEventIds,
    };
  }

  tickDurations(current: readonly ActiveEffect[]): ActiveEffect[] {
    const surviving: ActiveEffect[] = [];
    for (const effect of current) {
      if (effect.remainingTurns === null) {
        surviving.push(effect);
        continue;
      }
      const remaining = effect.remainingTurns - 1;
      if (remaining > 0) {
        surviving.push({ ...effect, remainingTurns: remaining });
      }
    }
    return surviving;
  }
}
