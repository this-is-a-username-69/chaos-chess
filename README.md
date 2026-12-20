# Chaos Chess

An experimental, modular chess platform combining traditional chess with extensible chaos mechanics, special abilities, dynamic board dimensions, environmental effects, cards, declarative community packs, AI opponents, and an authoritative multiplayer room protocol.

## Current Development Status

**Release:** `v1.0.0` — Phases 1–10 Complete

- **Phases 1–6:** Project foundation, standard 8×8 chess, AI foundation (Web Worker), Chaos framework, Chaos content & modes, dynamic boards (`6×6`, `10×8`, `Portal Arena`, runtime expand/shrink, void/fire/ice/portal tiles).
- **Phase 7:** Chaos-aware AI (`ChaosEvaluator`, `ChaosDecisionAdvisor`).
- **Phase 8:** Visual polish & accessibility (`SoundManager`, `EventToast`, `SettingsBar`, high-contrast & reduced-motion toggles).
- **Phase 9:** Sandboxed declarative community content (`MechanicSchema`, `MechanicValidator`, `MechanicLoader`, `CommunityPackPanel`).
- **Phase 10:** Multiplayer protocol & authoritative local room server (`protocol.ts`, `LocalRoomServer`, `MultiplayerPanel`).
- **Deferred improvements:** Tracked in [To Be Fixed](docs/TO_BE_FIXED.md).

## Commands

| Command                | Description                                           |
| ---------------------- | ----------------------------------------------------- |
| `npm run dev`          | Start Vite development server                         |
| `npm run build`        | Type-check and build production bundle to `dist/`     |
| `npm run preview`      | Preview the production build locally                  |
| `npm run typecheck`    | Run strict TypeScript checking without emitting files |
| `npm run lint`         | Run ESLint across the repository                      |
| `npm run format`       | Format files with Prettier                            |
| `npm run format:check` | Verify Prettier formatting                            |
| `npm test`             | Run Vitest unit and integration tests                 |
| `npm run test:watch`   | Run Vitest in watch mode                              |
