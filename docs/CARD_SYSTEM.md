# Card System

**Status:** Starter cards implemented (Phase 5).

- `src/core/chaos/cards/standardCards.ts` — 4 starter cards (`Ember Scroll`, `Glacier Veil`, `Phase Cloak`, `Chaos Spark`).
- All cards resolve strictly through `ChaosEngine.playCard()` → `EffectResolver.applyBatch()`, sharing priority, conflict resolution, duration expiry, and event chaining (`Chaos Spark` chains into `Solar Flare`).
