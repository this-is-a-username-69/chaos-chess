import { describe, expect, it } from 'vitest';
import {
  exportSampleMechanicPack,
  loadCustomMechanicPackJson,
} from '@/core/chaos/community/MechanicLoader';
import { validateCustomMechanicPack } from '@/core/chaos/community/MechanicValidator';
import { ChaosEngine } from '@/core/chaos/events/ChaosEngine';

describe('Phase 9 Community Content (Sandboxed Declarative Packs)', () => {
  it('validates and loads the sample declarative pack into ChaosEngine', () => {
    const engine = new ChaosEngine({ seed: 1 });
    const raw = exportSampleMechanicPack();
    const loaded = loadCustomMechanicPackJson(engine, raw);

    expect(loaded.ok).toBe(true);
    expect(loaded.registeredEvents).toBe(1);
    expect(loaded.registeredAbilities).toBe(1);
    expect(engine.registries.events.has('custom-ion-pulse')).toBe(true);
    expect(engine.registries.abilities.has('custom-aegis')).toBe(true);
  });

  it('rejects packs containing executable script keys or invalid effect operations', () => {
    const malicious = {
      schemaVersion: 1,
      packId: 'bad-pack',
      name: 'Bad Pack',
      author: 'Anon',
      events: [
        {
          id: 'bad-event',
          name: 'Bad',
          description: 'Contains script',
          category: 'random_event',
          visibility: 'public',
          intervalTurns: 2,
          script: 'alert(1)',
          effects: [
            {
              effectKey: 'delete_all',
              priority: 10,
              durationTurns: 1,
              conflictStrategy: 'override',
              visibility: 'public',
            },
          ],
        },
      ],
      abilities: [],
    };

    const result = validateCustomMechanicPack(malicious);
    expect(result.valid).toBe(false);
    expect(result.errors.some((e) => e.includes('Forbidden executable key'))).toBe(true);
    expect(result.errors.some((e) => e.includes('sandboxed effect operations'))).toBe(true);
  });
});
