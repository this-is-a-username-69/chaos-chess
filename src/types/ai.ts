import type { MoveAction } from '@/types/actions';
import type { PieceColor } from '@/types/chess';

export type AiDifficulty = 1 | 2 | 3 | 4 | 5;

export type AiPersonalityId =
  'balanced' | 'aggressive' | 'defensive' | 'tactical' | 'chaotic' | 'adaptive' | 'opportunistic';

export interface AiPersonalityProfile {
  readonly id: AiPersonalityId;
  readonly label: string;
  readonly description: string;
  readonly materialWeight: number;
  readonly mobilityWeight: number;
  readonly centerControlWeight: number;
  readonly captureBonus: number;
  readonly checkBonus: number;
  readonly kingSafetyWeight: number;
  readonly randomnessFactor: number;
}

export interface AiDifficultyConfig {
  readonly level: AiDifficulty;
  readonly label: string;
  readonly maxDepth: number;
  readonly timeBudgetMs: number;
  readonly noise: number;
  readonly useAlphaBeta: boolean;
}

export interface AiSearchRequest {
  readonly requestId: number;
  readonly fen: string;
  readonly difficulty: AiDifficulty;
  readonly personality: AiPersonalityId;
  readonly seed?: number;
}

export interface AiSearchResult {
  readonly requestId: number;
  readonly action: MoveAction | null;
  readonly score: number;
  readonly depthReached: number;
  readonly nodesEvaluated: number;
  readonly durationMs: number;
  readonly cancelled: boolean;
}

export interface AiMatchSettings {
  readonly enabled: boolean;
  readonly aiColor: PieceColor;
  readonly difficulty: AiDifficulty;
  readonly personality: AiPersonalityId;
}
