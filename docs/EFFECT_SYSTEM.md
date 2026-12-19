# Effect System

**Status:** Implemented (Phase 4).

- `src/core/chaos/resolver/ConflictResolver.ts` — resolves competing effects sharing `effectKey::targetId` using `override`, `stack`, `ignore`, or `replace_by_priority`.
- `src/core/chaos/resolver/EffectResolver.ts` — sorts incoming batches by descending priority, applies conflict resolution, enforces `DEFAULT_MAX_ACTIVE_EFFECTS` (100) for stacked effects, collects chained event IDs, and ticks/expires effect durations each turn.
