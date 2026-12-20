import type { AiPersonalityProfile } from '@/types/ai';
import type { BoardState } from '@/types/board';
import type { PublicChaosState } from '@/types/chaos';
import type { PieceColor } from '@/types/chess';

export interface ChaosEvaluationInput {
  readonly board: BoardState;
  readonly turn: PieceColor;
  readonly chaosState: PublicChaosState;
  readonly personality: AiPersonalityProfile;
  readonly centerThroneEnabled: boolean;
}

const EFFECT_SCORE_BY_KEY: Readonly<Record<string, number>> = {
  shield_ward: 35,
  phase_aura: 25,
  tempo_surge: 30,
  phase_cloak: 40,
  chaos_spark: 20,
  tempo_heat: 12,
  frost_slow: -18,
  arcane_energy: 15,
  board_tremor: -8,
};

/**
 * Evaluates public chaos state, Center Throne objective proximity, and
 * dynamic tile positioning WITHOUT accessing any hidden future events.
 */
export class ChaosEvaluator {
  evaluate(input: ChaosEvaluationInput): number {
    const { board, turn, chaosState, personality, centerThroneEnabled } = input;
    const { files, ranks } = board.dimensions;
    const centerF = (files - 1) / 2;
    const centerR = (ranks - 1) / 2;
    let score = 0;

    // 1. Public active effects weighted by ownership & personality
    for (const effect of chaosState.activeEffects) {
      const baseValue = EFFECT_SCORE_BY_KEY[effect.effectKey] ?? 0;
      if (effect.targetId === 'w') {
        score += baseValue;
      } else if (effect.targetId === 'b') {
        score -= baseValue;
      } else {
        // Global effect slightly favors aggressive/chaotic side when positive
        const bias = personality.id === 'chaotic' || personality.id === 'aggressive' ? 1 : 0.4;
        score += (turn === 'w' ? 1 : -1) * baseValue * bias;
      }
    }

    // 2. Probabilistic caution/excitement for unknown pending hidden events
    if (chaosState.pendingHiddenCount > 0) {
      const riskPerHidden =
        personality.id === 'chaotic' ? 12 : personality.id === 'defensive' ? -15 : -5;
      score += (turn === 'w' ? 1 : -1) * riskPerHidden * chaosState.pendingHiddenCount;
    }

    // 3. Center Throne proximity + dynamic tile bonuses
    for (const square of Object.values(board.squares)) {
      const piece = square.piece;
      if (!piece) continue;
      const sign = piece.color === 'w' ? 1 : -1;

      if (centerThroneEnabled && piece.type === 'k') {
        const dist =
          Math.abs(square.position.file - centerF) + Math.abs(square.position.rank - centerR);
        score += sign * Math.max(0, 6 - dist) * 28;
      }

      if (square.tileType === 'portal') {
        score += sign * 18;
      } else if (square.tileType === 'fire' && personality.id === 'aggressive') {
        score += sign * 10;
      } else if (square.tileType === 'ice' && personality.id === 'defensive') {
        score += sign * 10;
      }
    }

    return Math.round(score);
  }
}
