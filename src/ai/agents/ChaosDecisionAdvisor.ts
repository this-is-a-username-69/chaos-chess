import type { AiDifficulty, AiPersonalityProfile } from '@/types/ai';
import type { PublicChaosState } from '@/types/chaos';
import type { PieceColor } from '@/types/chess';

export type RecommendedChaosAction =
  | { readonly kind: 'ability'; readonly id: string; readonly reason: string }
  | { readonly kind: 'card'; readonly id: string; readonly reason: string };

/**
 * Suggests a public-information-only ability or card play for the AI side.
 */
export class ChaosDecisionAdvisor {
  recommend(
    chaosState: PublicChaosState,
    actor: PieceColor,
    difficulty: AiDifficulty,
    personality: AiPersonalityProfile,
  ): RecommendedChaosAction | null {
    if (difficulty < 3) return null;

    const hasFrostSlow = chaosState.activeEffects.some((e) => e.effectKey === 'frost_slow');
    if (hasFrostSlow) {
      return {
        kind: 'ability',
        id: 'ab-cleansing-pulse',
        reason: 'Clear active frost_slow penalty.',
      };
    }

    const hasOwnWard = chaosState.activeEffects.some(
      (e) => e.effectKey === 'shield_ward' && e.targetId === actor,
    );
    if (!hasOwnWard && personality.id === 'defensive') {
      return {
        kind: 'ability',
        id: 'ab-iron-resolve',
        reason: 'Reinforce king safety with Iron Resolve.',
      };
    }

    if (
      difficulty >= 4 &&
      (personality.id === 'aggressive' || personality.id === 'chaotic') &&
      !chaosState.activeEffects.some((e) => e.effectKey === 'chaos_spark')
    ) {
      return {
        kind: 'card',
        id: 'card-chaos-spark',
        reason: 'Chain Chaos Spark into Solar Flare for tempo.',
      };
    }

    return null;
  }
}
