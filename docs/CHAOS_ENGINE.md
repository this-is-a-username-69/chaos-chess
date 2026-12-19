# Chaos Engine

**Status:** Framework (Phase 4) + standard content pack (Phase 5) implemented.

- `src/core/chaos/SeededRandom.ts` — deterministic Mulberry32 PRNG.
- `src/core/chaos/registry/MechanicRegistry.ts` — generic registry bundle (`events`, `abilities`, `cards`).
- `src/core/chaos/triggers/TriggerManager.ts` — trigger evaluation with chain-depth cap.
- `src/core/chaos/events/ChaosEngine.ts` — turn advancement, ability/card activation, cycle-safe chaining, hidden queue, and `getPublicState()` redaction.
- `src/core/chaos/events/standardEvents.ts` — 5 events (`Solar Flare`, `Cold Snap`, `Arcane Surge`, `Hidden Omen`, `Aftershock`).
- `src/core/chaos/abilities/standardAbilities.ts` — 5 abilities (`Frost Ward`, `Blink Step`, `Iron Resolve`, `Overclock`, `Cleansing Pulse`).
- `src/core/chaos/cards/standardCards.ts` — 4 cards (`Ember Scroll`, `Glacier Veil`, `Phase Cloak`, `Chaos Spark`).
- `src/core/chaos/environments/standardEnvironments.ts` — `Classic`, `Ice`, `Fire`.
- `src/core/chaos/registerStandardContent.ts` — content registration bootstrap.
