import { SeededRandom } from '@/core/chaos/SeededRandom';
import {
  createChaosRegistries,
  type ChaosRegistries,
} from '@/core/chaos/registry/MechanicRegistry';
import { EffectResolver } from '@/core/chaos/resolver/EffectResolver';
import { TriggerManager } from '@/core/chaos/triggers/TriggerManager';
import type {
  ActiveEffect,
  ChaosContext,
  ChaosHistoryEntry,
  PublicChaosState,
  QueuedHiddenEvent,
  TriggerType,
} from '@/types/chaos';
import type { PieceColor } from '@/types/chess';

export interface ChaosEngineOptions {
  readonly seed?: number;
  readonly registries?: ChaosRegistries;
  readonly maxChainDepth?: number;
  readonly maxActiveEffects?: number;
}

export class ChaosEngine {
  readonly registries: ChaosRegistries;
  private readonly rng: SeededRandom;
  private readonly triggerManager: TriggerManager;
  private readonly effectResolver: EffectResolver;

  private activeEffects: ActiveEffect[] = [];
  private hiddenQueue: QueuedHiddenEvent[] = [];
  private history: ChaosHistoryEntry[] = [];
  private activeEnvironmentId: string | null = null;
  private sequence = 0;

  constructor(options: ChaosEngineOptions = {}) {
    this.registries = options.registries ?? createChaosRegistries();
    this.rng = new SeededRandom(options.seed ?? 1);
    this.triggerManager = new TriggerManager(options.maxChainDepth);
    this.effectResolver = new EffectResolver(undefined, options.maxActiveEffects);
  }

  getRandom(): SeededRandom {
    return this.rng;
  }

  setEnvironment(environmentId: string | null): void {
    this.activeEnvironmentId = environmentId;
  }

  scheduleEvent(eventId: string, triggerAtTurn: number): boolean {
    const def = this.registries.events.get(eventId);
    if (!def) return false;
    this.hiddenQueue.push({
      eventId,
      triggerAtTurn,
      visibility: def.visibility,
    });
    return true;
  }

  advanceTurn(turnNumber: number, activeColor: PieceColor): readonly ChaosHistoryEntry[] {
    this.activeEffects = this.effectResolver.tickDurations(this.activeEffects);
    const createdEntries: ChaosHistoryEntry[] = [];

    // 1. Fire any due hidden/delayed queued events
    const due = this.hiddenQueue.filter((item) => item.triggerAtTurn <= turnNumber);
    this.hiddenQueue = this.hiddenQueue.filter((item) => item.triggerAtTurn > turnNumber);
    for (const item of due) {
      createdEntries.push(
        ...this.executeEventWithChains(item.eventId, turnNumber, activeColor, 'delayed'),
      );
    }

    // 2. Evaluate registered turn-based / conditional / environmental triggers
    const context = this.buildContext(turnNumber, activeColor);
    const eligible = this.triggerManager.findEligibleEvents(this.registries.events.list(), context);
    for (const event of eligible) {
      createdEntries.push(
        ...this.executeEventWithChains(event.id, turnNumber, activeColor, event.trigger.type),
      );
    }

    return createdEntries;
  }

  activateAbility(
    abilityId: string,
    turnNumber: number,
    actor: PieceColor,
    targetId?: string,
  ): ChaosHistoryEntry | null {
    const ability = this.registries.abilities.get(abilityId);
    if (!ability) return null;

    const context = this.buildContext(turnNumber, actor);
    if (!ability.canActivate(context, actor)) return null;

    const effects = ability.createEffects(context, actor, targetId);
    const summary = this.effectResolver.applyBatch(this.activeEffects, effects, turnNumber);
    this.activeEffects = summary.nextEffects;

    const entry = this.recordHistory(
      turnNumber,
      'ability',
      ability.id,
      'player_activated',
      summary.appliedEffectIds,
      'public',
    );

    for (const chainedId of summary.chainedEventIds) {
      this.executeEventWithChains(chainedId, turnNumber, actor, 'event_chain');
    }

    return entry;
  }

  playCard(
    cardId: string,
    turnNumber: number,
    actor: PieceColor,
    targetId?: string,
  ): ChaosHistoryEntry | null {
    const card = this.registries.cards.get(cardId);
    if (!card) return null;

    const context = this.buildContext(turnNumber, actor);
    if (!card.canPlay(context, actor)) return null;

    const effects = card.createEffects(context, actor, targetId);
    const summary = this.effectResolver.applyBatch(this.activeEffects, effects, turnNumber);
    this.activeEffects = summary.nextEffects;

    const entry = this.recordHistory(
      turnNumber,
      'card',
      card.id,
      'player_activated',
      summary.appliedEffectIds,
      card.visibility,
    );

    for (const chainedId of summary.chainedEventIds) {
      this.executeEventWithChains(chainedId, turnNumber, actor, 'event_chain');
    }

    return entry;
  }

  /**
   * Returns only public information safe for UI rendering and AI observation.
   * Hidden future events are never exposed.
   */
  getPublicState(): PublicChaosState {
    return {
      activeEffects: this.activeEffects.filter((effect) => effect.visibility === 'public'),
      history: this.history.filter((entry) => entry.visibility === 'public'),
      pendingHiddenCount: this.hiddenQueue.length,
      activeEnvironmentId: this.activeEnvironmentId,
    };
  }

  reset(seed?: number): void {
    if (seed !== undefined) {
      this.rng.setState(seed);
    }
    this.activeEffects = [];
    this.hiddenQueue = [];
    this.history = [];
    this.activeEnvironmentId = null;
    this.sequence = 0;
  }

  private buildContext(
    turnNumber: number,
    activeColor: PieceColor,
    lastEventId?: string,
  ): ChaosContext {
    return {
      turnNumber,
      activeColor,
      activeEffects: this.activeEffects,
      ...(lastEventId !== undefined ? { lastEventId } : {}),
      ...(this.activeEnvironmentId !== null ? { environmentId: this.activeEnvironmentId } : {}),
    };
  }

  private executeEventWithChains(
    rootEventId: string,
    turnNumber: number,
    activeColor: PieceColor,
    initialTrigger: TriggerType,
  ): ChaosHistoryEntry[] {
    const entries: ChaosHistoryEntry[] = [];
    const queue: Array<{ eventId: string; triggerType: TriggerType; depth: number }> = [
      { eventId: rootEventId, triggerType: initialTrigger, depth: 0 },
    ];
    const visited = new Set<string>();
    const maxDepth = this.triggerManager.getMaxChainDepth();

    while (queue.length > 0) {
      const current = queue.shift();
      if (!current) break;
      if (current.depth > maxDepth) break;
      if (visited.has(current.eventId)) continue;
      visited.add(current.eventId);

      const event = this.registries.events.get(current.eventId);
      if (!event) continue;

      const context = this.buildContext(turnNumber, activeColor, current.eventId);
      const effects = event.createEffects(context);
      const summary = this.effectResolver.applyBatch(this.activeEffects, effects, turnNumber);
      this.activeEffects = summary.nextEffects;

      entries.push(
        this.recordHistory(
          turnNumber,
          'event',
          event.id,
          current.triggerType,
          summary.appliedEffectIds,
          event.visibility,
        ),
      );

      for (const chainedId of summary.chainedEventIds) {
        if (!visited.has(chainedId) && current.depth + 1 <= maxDepth) {
          queue.push({ eventId: chainedId, triggerType: 'event_chain', depth: current.depth + 1 });
        }
      }

      const chainTriggered = this.registries.events
        .list()
        .filter((candidate) => candidate.trigger.type === 'event_chain')
        .filter((candidate) => this.triggerManager.matchesTrigger(candidate, context));

      for (const candidate of chainTriggered) {
        if (!visited.has(candidate.id) && current.depth + 1 <= maxDepth) {
          queue.push({
            eventId: candidate.id,
            triggerType: 'event_chain',
            depth: current.depth + 1,
          });
        }
      }
    }

    return entries;
  }

  private recordHistory(
    turnNumber: number,
    sourceType: 'event' | 'ability' | 'card',
    sourceId: string,
    triggerType: TriggerType,
    appliedEffectIds: readonly string[],
    visibility: 'public' | 'hidden',
  ): ChaosHistoryEntry {
    this.sequence += 1;
    const entry: ChaosHistoryEntry = {
      sequence: this.sequence,
      turnNumber,
      sourceType,
      sourceId,
      triggerType,
      appliedEffectIds,
      visibility,
    };
    this.history = [...this.history, entry];
    return entry;
  }
}
