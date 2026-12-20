import type { CustomMechanicPack } from '@/core/chaos/community/MechanicSchema';
import { validateCustomMechanicPack } from '@/core/chaos/community/MechanicValidator';
import type { ChaosEngine } from '@/core/chaos/events/ChaosEngine';

export interface LoadPackResult {
  readonly ok: boolean;
  readonly errors: readonly string[];
  readonly registeredEvents: number;
  readonly registeredAbilities: number;
}

export function loadCustomMechanicPackJson(engine: ChaosEngine, rawJson: string): LoadPackResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return {
      ok: false,
      errors: ['Invalid JSON syntax.'],
      registeredEvents: 0,
      registeredAbilities: 0,
    };
  }

  const validation = validateCustomMechanicPack(parsed);
  if (!validation.valid || !validation.pack) {
    return {
      ok: false,
      errors: validation.errors,
      registeredEvents: 0,
      registeredAbilities: 0,
    };
  }

  const pack = validation.pack;
  let registeredEvents = 0;
  let registeredAbilities = 0;

  for (const evt of pack.events) {
    if (engine.registries.events.has(evt.id)) continue;
    engine.registries.events.register({
      id: evt.id,
      name: evt.name,
      description: evt.description,
      category: evt.category,
      visibility: evt.visibility,
      trigger: { type: 'turn_based', intervalTurns: evt.intervalTurns },
      createEffects: (ctx) =>
        evt.effects.map((eff, index) => ({
          id: `${evt.id}-${String(index)}-${String(ctx.turnNumber)}`,
          sourceId: evt.id,
          category: evt.category,
          effectKey: eff.effectKey,
          priority: eff.priority,
          durationTurns: eff.durationTurns,
          conflictStrategy: eff.conflictStrategy,
          visibility: eff.visibility,
        })),
    });
    registeredEvents += 1;
  }

  for (const ab of pack.abilities) {
    if (engine.registries.abilities.has(ab.id)) continue;
    engine.registries.abilities.register({
      id: ab.id,
      name: ab.name,
      description: ab.description,
      category: ab.category,
      cooldownTurns: ab.cooldownTurns,
      canActivate: () => true,
      createEffects: (ctx, actor) =>
        ab.effects.map((eff, index) => ({
          id: `${ab.id}-${actor}-${String(index)}-${String(ctx.turnNumber)}`,
          sourceId: ab.id,
          category: ab.category,
          effectKey: eff.effectKey,
          targetId: actor,
          priority: eff.priority,
          durationTurns: eff.durationTurns,
          conflictStrategy: eff.conflictStrategy,
          visibility: eff.visibility,
        })),
    });
    registeredAbilities += 1;
  }

  return { ok: true, errors: [], registeredEvents, registeredAbilities };
}

export function exportSampleMechanicPack(): string {
  const sample: CustomMechanicPack = {
    schemaVersion: 1,
    packId: 'sample-storm-pack',
    name: 'Sample Storm Pack',
    author: 'Community',
    events: [
      {
        id: 'custom-ion-pulse',
        name: 'Ion Pulse',
        description: 'Adds brief arcane energy every 6 turns.',
        category: 'environmental_effect',
        visibility: 'public',
        intervalTurns: 6,
        effects: [
          {
            effectKey: 'arcane_energy',
            priority: 20,
            durationTurns: 2,
            conflictStrategy: 'override',
            visibility: 'public',
          },
        ],
      },
    ],
    abilities: [
      {
        id: 'custom-aegis',
        name: 'Aegis',
        description: 'Temporary ward for the active side.',
        category: 'special_ability',
        cooldownTurns: 2,
        effects: [
          {
            effectKey: 'shield_ward',
            priority: 30,
            durationTurns: 2,
            conflictStrategy: 'override',
            visibility: 'public',
          },
        ],
      },
    ],
  };
  return JSON.stringify(sample, null, 2);
}
