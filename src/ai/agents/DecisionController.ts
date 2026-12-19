import { AI_DIFFICULTIES, AI_PERSONALITIES } from '@/ai/personalities/profiles';
import { MinimaxSearch } from '@/ai/search/MinimaxSearch';
import { ChessJsAdapter } from '@/core/chess/ChessJsAdapter';
import type { AiSearchRequest, AiSearchResult } from '@/types/ai';

export class DecisionController {
  private readonly searchEngine: MinimaxSearch;

  constructor(searchEngine = new MinimaxSearch()) {
    this.searchEngine = searchEngine;
  }

  chooseMove(request: AiSearchRequest, shouldCancel?: () => boolean): AiSearchResult {
    const startTime = Date.now();
    const engine = new ChessJsAdapter(request.fen);
    const difficulty = AI_DIFFICULTIES[request.difficulty];
    const personality = AI_PERSONALITIES[request.personality];

    const searchOptions = {
      ...(request.seed !== undefined ? { seed: request.seed } : {}),
      ...(shouldCancel ? { shouldCancel } : {}),
    };

    const output = this.searchEngine.search(engine, difficulty, personality, searchOptions);

    return {
      requestId: request.requestId,
      action: output.action,
      score: output.score,
      depthReached: output.depthReached,
      nodesEvaluated: output.nodesEvaluated,
      durationMs: Date.now() - startTime,
      cancelled: output.cancelled,
    };
  }
}
