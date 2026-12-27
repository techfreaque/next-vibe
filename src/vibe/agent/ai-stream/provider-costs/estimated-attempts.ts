/**
 * Chat calls a provider bills but never reports a cost for: a stream the
 * consumer cancelled, the socket cut, or one that ended without the usage
 * chunk. Venice reports `cost.usd` only on a finished stream, so these calls
 * were invisible to the wallet reconcile (prod 2026-12-14: $0.27-0.36 hours
 * with stream-ended-early and slow-upstream errors). The attempt is stored
 * as unledgered cost estimated from what we sent and streamed, at the
 * route's token tariff (cost_source = estimate); users are never billed.
 */

import type { EndpointLogger } from "next-vibe/logger/types";

import { CREDIT_VALUE_USD } from "@/products/constants";

import type { ApiProvider, ModelOptionBase } from "../../models/models";
import { forwardWireObserver } from "../providers/shared/stream-transport";
import type { OpenAIMessage } from "../providers/shared/tool-calling-prompt-engineering";
import { closedBodyEnd } from "./body-end";
import { recordAbsorbedProviderCharge } from "./recorder";
import { replacedAnswerReason } from "./replaced-answer";

/** Rough token size of English text; the estimate is marked, never billed. */
const CHARS_PER_TOKEN = 4;
// Match the approximate vision-token overhead in the prompt estimator.
const ESTIMATED_IMAGE_TOKENS = 400;

/** Count structured images as vision input, independent of transport size. */
export function estimateChatRequestChars(
  serializedChars: number,
  messages: readonly Pick<OpenAIMessage, "content">[],
): number {
  let chars = serializedChars;
  for (const { content } of messages) {
    if (!Array.isArray(content)) {
      continue;
    }
    for (const part of content) {
      const image = part["image_url"];
      if (
        part.type === "image_url" &&
        image &&
        typeof image === "object" &&
        !Array.isArray(image) &&
        typeof image["url"] === "string"
      ) {
        chars +=
          ESTIMATED_IMAGE_TOKENS * CHARS_PER_TOKEN -
          (JSON.stringify(image["url"]).length - 2);
      }
    }
  }
  return chars;
}

export interface UnreportedChatAttempt {
  endedBy: "body" | "cancelled" | "body-error";
  finishReason: string | null;
  /** Characters of the request body we sent. */
  requestChars: number;
  /** Characters of streamed content and reasoning. */
  outputChars: number;
  startedAt: Date;
}

export type UnreportedChatAttemptRecorder = (
  attempt: UnreportedChatAttempt,
) => void;

export function estimateChatAttemptCostUsd(params: {
  requestChars: number;
  outputChars: number;
  /** USD per 1M tokens. */
  inputTokenCost: number;
  outputTokenCost: number;
}): number {
  return (
    ((params.requestChars / CHARS_PER_TOKEN) * params.inputTokenCost +
      (params.outputChars / CHARS_PER_TOKEN) * params.outputTokenCost) /
    1_000_000
  );
}

/**
 * Recorder bound to one route; undefined when the route has no price. A flat
 * per-request route (UncensoredLM) is charged per request, so its estimate is
 * that price whatever was sent or streamed. It had no recorder before, which
 * left a stop before the response headers without any row.
 */
export function createUnreportedChatAttemptRecorder(
  route: {
    apiProvider: ApiProvider;
    id: string;
    providerModel: string;
    inputTokenCost?: number;
    outputTokenCost?: number;
    /** Credits per request; a function on token-priced routes. */
    creditCost?: ModelOptionBase["creditCost"];
  },
  logger: EndpointLogger,
  context?: { threadId?: string; messageId?: string; runSignal?: AbortSignal },
): UnreportedChatAttemptRecorder | undefined {
  const { inputTokenCost, outputTokenCost, creditCost } = route;
  const estimateUsd =
    typeof creditCost === "number"
      ? (): number => creditCost * CREDIT_VALUE_USD
      : inputTokenCost !== undefined && outputTokenCost !== undefined
        ? (attempt: UnreportedChatAttempt): number =>
            estimateChatAttemptCostUsd({
              requestChars: attempt.requestChars,
              outputChars: attempt.outputChars,
              inputTokenCost,
              outputTokenCost,
            })
        : undefined;
  if (!estimateUsd) {
    return undefined;
  }
  return (attempt): void => {
    void recordAbsorbedProviderCharge(
      {
        apiProvider: route.apiProvider,
        modelId: route.id,
        providerModel: route.providerModel,
        providerJobId: null,
        httpStatus: 200,
        costUsd: estimateUsd(attempt),
        startedAt: attempt.startedAt,
        costSource: "estimate",
        endedBy: attempt.endedBy,
        finishReason: attempt.finishReason,
        threadId: context?.threadId,
        messageId: context?.messageId,
        absorptionReason: replacedAnswerReason(
          context?.runSignal,
          attempt.endedBy,
        ),
        // The normal path may have billed the cut-off step already.
        deferLedgerCheck: context?.messageId !== undefined,
      },
      logger,
    );
  };
}

const CONTENT_PATTERN =
  /"(?:content|reasoning_content|reasoning)"\s*:\s*"((?:[^"\\]|\\.)*)"/g;
/** Venice's `cost: { usd: 0.0123 }` on the usage chunk. */
const COST_PATTERN = /"usd"\s*:\s*[0-9]/;
const FINISH_PATTERN = /"finish_reason"\s*:\s*"([A-Za-z0-9_-]{1,40})"/g;

/**
 * Pass an SSE body through unchanged and report once how it ended, the last
 * finish_reason, the streamed content size and whether a cost was reported
 * whether the stream carried a reported cost (then nothing is recorded).
 */
export function observeChatBody(
  body: ReadableStream<Uint8Array>,
  options: {
    signal: AbortSignal | null | undefined;
    onUnreported: (end: {
      endedBy: UnreportedChatAttempt["endedBy"];
      finishReason: string | null;
      outputChars: number;
    }) => void;
  },
): ReadableStream<Uint8Array> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let tail = "";
  let finishReason: string | null = null;
  let outputChars = 0;
  let ended = false;
  let reportedCost = false;
  const scan = (text: string): void => {
    reportedCost = reportedCost || COST_PATTERN.test(text);
    for (const match of text.matchAll(CONTENT_PATTERN)) {
      outputChars += (match[1] ?? "").length;
    }
    for (const match of text.matchAll(FINISH_PATTERN)) {
      finishReason = match[1] ?? finishReason;
    }
  };
  const end = (endedBy: UnreportedChatAttempt["endedBy"]): void => {
    if (ended) {
      return;
    }
    ended = true;
    scan(tail);
    if (reportedCost) {
      return;
    }
    options.onUnreported({ endedBy, finishReason, outputChars });
  };
  // A body we closed after its finish event is a finished answer.
  const closedEnd = (): UnreportedChatAttempt["endedBy"] => {
    scan(tail);
    tail = "";
    return closedBodyEnd(finishReason);
  };
  const observed = new ReadableStream<Uint8Array>({
    pull: async (controller): Promise<void> => {
      try {
        const { done, value } = await reader.read();
        if (ended) {
          return;
        }
        if (done) {
          tail += decoder.decode();
          end("body");
          controller.close();
          return;
        }
        const text = tail + decoder.decode(value, { stream: true });
        const lineEnd = text.lastIndexOf("\n");
        if (lineEnd >= 0) {
          scan(text.slice(0, lineEnd));
          tail = text.slice(lineEnd + 1);
        } else {
          tail = text;
        }
        controller.enqueue(value);
      } catch (error) {
        if (!ended) {
          end(options.signal?.aborted ? closedEnd() : "body-error");
          controller.error(error);
        }
      }
    },
    cancel: async (reason): Promise<void> => {
      end(closedEnd());
      await reader.cancel(reason);
    },
  });
  // The prompt tool parser reports against this stream after the cost wrapper.
  forwardWireObserver(body, observed);
  return observed;
}
