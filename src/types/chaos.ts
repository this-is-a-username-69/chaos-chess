import type { PieceColor } from '@/types/chess';

export type ChaosCategory =
  | 'random_event'
  | 'special_ability'
  | 'board_modification'
  | 'piece_transformation'
  | 'card_modifier'
  | 'rule_modification'
  | 'environmental_effect';

export type Visibility = 'public' | 'hidden';

export type TriggerType =
  | 'turn_based'
  | 'random_interval'
  | 'conditional'
  | 'player_activated'
  | 'delayed'
  | 'event_chain'
  | 'environmental';

export type ConflictStrategy = 'override' | 'stack' | 'ignore' | 'replace_by_priority';

export interface EffectPayload {
  readonly id: string;
  readonly sourceId: string;
  readonly category: ChaosCategory;
  readonly effectKey: string;
  readonly priority: number;
  readonly durationTurns: number | null;
  readonly conflictStrategy: ConflictStrategy;
  readonly targetId?: string;
  readonly visibility: Visibility;
  readonly metadata?: Readonly<Record<string, string | number | boolean>>;
  readonly chainEventIds?: readonly string[];
}

export interface ActiveEffect extends EffectPayload {
  readonly remainingTurns: number | null;
  readonly appliedAtTurn: number;
}

export interface ChaosContext {
  readonly turnNumber: number;
  readonly activeColor: PieceColor;
  readonly activeEffects: readonly ActiveEffect[];
  readonly lastEventId?: string;
  readonly environmentId?: string;
}

export interface TriggerDefinition {
  readonly type: TriggerType;
  readonly intervalTurns?: number;
  readonly delayTurns?: number;
  readonly sourceEventId?: string;
  readonly environmentId?: string;
  readonly condition?: (context: ChaosContext) => boolean;
}

export interface ChaosEventDefinition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: ChaosCategory;
  readonly visibility: Visibility;
  readonly trigger: TriggerDefinition;
  readonly weight?: number;
  readonly createEffects: (context: ChaosContext) => readonly EffectPayload[];
}

export interface AbilityDefinition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: ChaosCategory;
  readonly cooldownTurns: number;
  readonly canActivate: (context: ChaosContext, actor: PieceColor) => boolean;
  readonly createEffects: (
    context: ChaosContext,
    actor: PieceColor,
    targetId?: string,
  ) => readonly EffectPayload[];
}

export interface CardDefinition {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: ChaosCategory;
  readonly visibility: Visibility;
  readonly cost: number;
  readonly durationTurns: number | null;
  readonly canPlay: (context: ChaosContext, actor: PieceColor) => boolean;
  readonly createEffects: (
    context: ChaosContext,
    actor: PieceColor,
    targetId?: string,
  ) => readonly EffectPayload[];
}

export interface QueuedHiddenEvent {
  readonly eventId: string;
  readonly triggerAtTurn: number;
  readonly visibility: Visibility;
}

export interface ChaosHistoryEntry {
  readonly sequence: number;
  readonly turnNumber: number;
  readonly sourceType: 'event' | 'ability' | 'card';
  readonly sourceId: string;
  readonly triggerType: TriggerType;
  readonly appliedEffectIds: readonly string[];
  readonly visibility: Visibility;
}

export interface PublicChaosState {
  readonly activeEffects: readonly ActiveEffect[];
  readonly history: readonly ChaosHistoryEntry[];
  readonly pendingHiddenCount: number;
  readonly activeEnvironmentId: string | null;
}
