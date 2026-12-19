# Chaos Engine

**Status:** Framework implemented (Phase 4); initial mechanic content scheduled for Phase 5.

- `src/types/chaos.ts` — categories, visibility (`public` / `hidden`), trigger types, conflict strategies, effect payloads, event/ability/card definitions, history entries, and `PublicChaosState`.
- `src/core/chaos/SeededRandom.ts` — deterministic, serializable Mulberry32 PRNG.
- `src/core/chaos/registry/MechanicRegistry.ts` — generic `MechanicRegistry<T>` and `ChaosRegistries` (`events`, `abilities`, `cards`) preventing duplicate IDs.
- `src/core/chaos/triggers/TriggerManager.ts` — evaluates `turn_based`, `conditional`, `event_chain`, and `environmental` triggers with chain-depth cap.
- `src/core/chaos/events/ChaosEngine.ts` — orchestrates registries, RNG, hidden delayed queue, turn advancement, ability/card activation, cycle-safe event chains, and `getPublicState()` redaction (hidden future events and hidden effects are never leaked to UI or AI).
