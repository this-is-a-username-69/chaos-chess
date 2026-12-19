import { DecisionController } from '@/ai/agents/DecisionController';
import type { AiSearchRequest, AiSearchResult } from '@/types/ai';

export class AiWorkerClient {
  private worker: Worker | null = null;
  private latestRequestId = 0;
  private pendingResolve: ((result: AiSearchResult) => void) | null = null;
  private readonly fallbackController = new DecisionController();

  constructor() {
    if (typeof Worker !== 'undefined') {
      this.worker = new Worker(new URL('./ai.worker.ts', import.meta.url), { type: 'module' });
      this.worker.onmessage = (event: MessageEvent<AiSearchResult>) => {
        const result = event.data;
        if (result.requestId !== this.latestRequestId) return;
        const resolve = this.pendingResolve;
        this.pendingResolve = null;
        resolve?.(result);
      };
    }
  }

  requestMove(request: Omit<AiSearchRequest, 'requestId'>): Promise<AiSearchResult> {
    this.cancel();
    this.latestRequestId += 1;
    const fullRequest: AiSearchRequest = {
      ...request,
      requestId: this.latestRequestId,
    };

    if (!this.worker) {
      return Promise.resolve(this.fallbackController.chooseMove(fullRequest));
    }

    return new Promise((resolve) => {
      this.pendingResolve = resolve;
      this.worker?.postMessage({ type: 'search', request: fullRequest });
    });
  }

  cancel(): void {
    if (this.worker && this.latestRequestId > 0) {
      this.worker.postMessage({ type: 'cancel', requestId: this.latestRequestId });
    }
    this.pendingResolve = null;
  }

  dispose(): void {
    this.cancel();
    this.worker?.terminate();
    this.worker = null;
  }
}
