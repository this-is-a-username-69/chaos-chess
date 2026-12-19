import { DecisionController } from '@/ai/agents/DecisionController';
import type { AiSearchRequest, AiSearchResult } from '@/types/ai';

interface WorkerCancelMessage {
  readonly type: 'cancel';
  readonly requestId: number;
}

interface WorkerSearchMessage {
  readonly type: 'search';
  readonly request: AiSearchRequest;
}

type WorkerInMessage = WorkerCancelMessage | WorkerSearchMessage;

const controller = new DecisionController();
let activeRequestId = -1;

self.onmessage = (event: MessageEvent<WorkerInMessage>) => {
  const message = event.data;
  if (message.type === 'cancel') {
    if (message.requestId === activeRequestId) {
      activeRequestId = -1;
    }
    return;
  }

  const { request } = message;
  activeRequestId = request.requestId;

  const result: AiSearchResult = controller.chooseMove(
    request,
    () => activeRequestId !== request.requestId,
  );
  self.postMessage(result);
};
