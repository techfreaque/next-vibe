/**
 * FreedomGPT Provider
 * OpenAI-compatible endpoint that emulates tool calling via prompt engineering.
 * Streaming supported; fixed-cost model (no usage wait). See the shared factory.
 */

import "server-only";

import type { OpenAIChatLanguageModel } from "@ai-sdk/openai/internal";
import type { EndpointLogger } from "next-vibe/logger/types";

import { agentEnv } from "../../env";
import { ApiProvider } from "../../models/models";
import { parseRetryAfterMs } from "../../shared/retry-after";
import {
  activeProviderModelHold,
  providerAccountHoldRetryAfterSeconds,
  providerModelHoldMs,
  recordProviderModelHold,
} from "./route-stall-breaker";
import { createPromptEngineeredProvider } from "./shared/openai-compatible-provider";
import { markResponseFailureLogged } from "./shared/provider-failure-receipt";
import { summarizeUpstreamError } from "./shared/upstream-error";

function holdEdgeRefusal(
  model: string,
  response: Response,
  body: string,
): void {
  if (response.status !== 403) {
    return;
  }
  const refusal = summarizeUpstreamError(
    "FreedomGPT",
    response.status,
    response.headers,
    body,
  );
  if (
    !refusal.isHtmlPage ||
    !refusal.cfRay ||
    !/^[a-f0-9]{16,32}-[A-Z]{3}$/.test(refusal.cfRay)
  ) {
    return;
  }
  // The edge denied the API request before inference. Pause this route so
  // a batch does not keep sending requests to the same blocked endpoint.
  recordProviderModelHold(ApiProvider.FREEDOMGPT, model, {
    code: "edge-forbidden",
    holdMs: providerModelHoldMs(parseRetryAfterMs(response.headers) ?? 0),
    refusal: {
      status: response.status,
      statusText: response.statusText,
      body: refusal.body,
      contentType: "application/json",
    },
  });
}

/**
 * Create a FreedomGPT provider with tool calling support via prompt engineering
 */
export function createFreedomGPT(
  logger: EndpointLogger,
  // Explicit fetch — the fixture engine binds record/replay per execution
  // chain (createFixtureFetch); plain live fetch otherwise. Never global.
  fetchImpl: typeof globalThis.fetch,
): {
  chat: (modelId: string) => OpenAIChatLanguageModel;
} {
  return createPromptEngineeredProvider(logger, fetchImpl, {
    label: "FreedomGPT",
    provider: "freedomgpt",
    apiKey: agentEnv.FREEDOMGPT_API_KEY,
    logTag: "freedomgpt",
    url: ({ path }) => `https://chat.freedomgpt.com/api/v1${path}`,
    waitForUsage: false, // fixed-cost model
    observeHttpError: holdEdgeRefusal,
    heldResponse: (model) => {
      const hold = activeProviderModelHold(ApiProvider.FREEDOMGPT, model);
      if (!hold) {
        return undefined;
      }
      return markResponseFailureLogged(
        new Response(hold.refusal.body, {
          status: hold.refusal.status,
          statusText: hold.refusal.statusText,
          headers: {
            "content-type": "application/json",
            "retry-after": String(providerAccountHoldRetryAfterSeconds(hold)),
          },
        }),
      );
    },
  });
}
