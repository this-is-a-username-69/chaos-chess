import { STANDARD_ABILITIES } from '@/core/chaos/abilities/standardAbilities';
import { STANDARD_CARDS } from '@/core/chaos/cards/standardCards';
import type { ChaosEngine } from '@/core/chaos/events/ChaosEngine';
import { STANDARD_EVENTS } from '@/core/chaos/events/standardEvents';

/**
 * Registers the standard Phase 5 content pack into a ChaosEngine instance
 * without modifying any core engine code.
 */
export function registerStandardChaosContent(engine: ChaosEngine): void {
  for (const event of STANDARD_EVENTS) {
    if (!engine.registries.events.has(event.id)) {
      engine.registries.events.register(event);
    }
  }
  for (const ability of STANDARD_ABILITIES) {
    if (!engine.registries.abilities.has(ability.id)) {
      engine.registries.abilities.register(ability);
    }
  }
  for (const card of STANDARD_CARDS) {
    if (!engine.registries.cards.has(card.id)) {
      engine.registries.cards.register(card);
    }
  }
  // Schedule one concealed future omen so hidden-event tracking is live in Chaos Mode
  engine.scheduleEvent('evt-hidden-omen', 3);
}
