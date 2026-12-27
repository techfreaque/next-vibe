/**
 * A chat request cancelled before the provider sent response headers (a
 * user stop or a failover while the provider still read the prompt) leaves
 * no generation id, no usage chunk and no receipt, yet the provider may
 * have billed the prefill: prod 2026-12-18 22:43 (hhTicXzYjZua7LNC) a stop
 * during a 26 s Venice prefill of a ~420k-token Kimi prompt left ~$1 of
 * Venice spend without any ledger or attempt row. Every provider's HTTP
 * attempt passes this wrapper (ProviderFactory), so the attempt is stored
 * as a pending estimate at the serving route's tariff and the settle task
 * decides whether the turn's charge covers it or it is absorbed cost.
 */

import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";

import type { ApiProvider, ModelOptionBase } from "../../models/models";
import {
  readProviderRequestBody,
  requestApiProvider,
} from "../providers/shared/stream-transport";
import { openAiRequestBodySchema } from "../providers/shared/tool-calling-prompt-engineering";
import {
  createUnreportedChatAttemptRecorder,
  estimateChatRequestChars,
} from "./estimated-attempts";

export interface CancelEstimateRoute {
  apiProvider: ApiProvider;
  id: string;
  providerModel: string;
  inputTokenCost?: number;
  outputTokenCost?: number;
  creditCost?: ModelOptionBase["creditCost"];
}

export function withCancelledBeforeHeadersEstimate(
  fetchImpl: typeof globalThis.fetch,
  /** The factory's route first, then the routes its client fails over to. */
  routes: readonly [
    CancelEstimateRoute,
    ...(CancelEstimateRoute | undefined)[],
  ],
  logger: EndpointLogger,
  context: { threadId?: string; messageId?: string; runSignal?: AbortSignal },
  createRecorder: typeof createUnreportedChatAttemptRecorder = createUnreportedChatAttemptRecorder,
): typeof globalThis.fetch {
  const [primary] = routes;
  const record = (
    input: RequestInfo | URL,
    init: RequestInit,
    body: string,
    startedAt: Date,
  ): void => {
    const request = openAiRequestBodySchema.safeParse(
      readProviderRequestBody(init),
    );
    if (!request.success) {
      return;
    }
    const serving = requestApiProvider(input, primary.apiProvider);
    // A host no route names is served under the primary route's tariff
    // (same model), recorded under the provider that received it.
    const route = routes.find(
      (candidate) => candidate?.apiProvider === serving,
    ) ?? {
      ...primary,
      apiProvider: serving ?? primary.apiProvider,
      providerModel: request.data.model,
    };
    createRecorder(
      route,
      logger,
      context,
    )?.({
      endedBy: "cancelled",
      finishReason: null,
      outputChars: 0,
      requestChars: estimateChatRequestChars(
        body.length,
        request.data.messages,
      ),
      startedAt,
    });
  };
  return Object.assign(
    (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const body = init?.body;
      const signal = init?.signal;
      // Never sent (already cancelled) or not a chat POST: nothing billed.
      if (
        typeof body !== "string" ||
        init?.method?.toUpperCase() !== "POST" ||
        !signal ||
        signal.aborted
      ) {
        return fetchImpl(input, init);
      }
      const startedAt = new Date();
      return fetchImpl(input, init).catch((error: Error) => {
        if (signal.aborted) {
          record(input, init, body, startedAt);
        }
        return Promise.reject(error);
      });
    },
    { preconnect: fetchImpl.preconnect },
  );
}
