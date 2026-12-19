import type { ChaosContext, ChaosEventDefinition } from '@/types/chaos';

export const DEFAULT_MAX_CHAIN_DEPTH = 8;

export class TriggerManager {
  private readonly maxChainDepth: number;

  constructor(maxChainDepth = DEFAULT_MAX_CHAIN_DEPTH) {
    this.maxChainDepth = maxChainDepth;
  }

  findEligibleEvents(
    events: readonly ChaosEventDefinition[],
    context: ChaosContext,
  ): readonly ChaosEventDefinition[] {
    return events.filter((event) => this.matchesTrigger(event, context));
  }

  matchesTrigger(event: ChaosEventDefinition, context: ChaosContext): boolean {
    const { trigger } = event;
    switch (trigger.type) {
      case 'turn_based': {
        const interval = trigger.intervalTurns ?? 1;
        return interval > 0 && context.turnNumber > 0 && context.turnNumber % interval === 0;
      }
      case 'conditional':
        return trigger.condition ? trigger.condition(context) : false;
      case 'event_chain':
        return trigger.sourceEventId !== undefined && trigger.sourceEventId === context.lastEventId;
      case 'environmental':
        return (
          trigger.environmentId !== undefined && trigger.environmentId === context.environmentId
        );
      case 'delayed':
      case 'random_interval':
      case 'player_activated':
        return false;
    }
  }

  getMaxChainDepth(): number {
    return this.maxChainDepth;
  }
}
