import type { ChaosCategory, ConflictStrategy, Visibility } from '@/types/chaos';

export const ALLOWED_EFFECT_KEYS = [
  'shield_ward',
  'phase_aura',
  'tempo_surge',
  'phase_cloak',
  'chaos_spark',
  'tempo_heat',
  'frost_slow',
  'arcane_energy',
  'board_tremor',
] as const;

export type AllowedEffectKey = (typeof ALLOWED_EFFECT_KEYS)[number];

export interface DeclarativeEffect {
  readonly effectKey: AllowedEffectKey;
  readonly priority: number;
  readonly durationTurns: number | null;
  readonly conflictStrategy: ConflictStrategy;
  readonly visibility: Visibility;
}

export interface DeclarativeEvent {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: ChaosCategory;
  readonly visibility: Visibility;
  readonly intervalTurns: number;
  readonly effects: readonly DeclarativeEffect[];
}

export interface DeclarativeAbility {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly category: ChaosCategory;
  readonly cooldownTurns: number;
  readonly effects: readonly DeclarativeEffect[];
}

export interface CustomMechanicPack {
  readonly schemaVersion: 1;
  readonly packId: string;
  readonly name: string;
  readonly author: string;
  readonly events: readonly DeclarativeEvent[];
  readonly abilities: readonly DeclarativeAbility[];
}
