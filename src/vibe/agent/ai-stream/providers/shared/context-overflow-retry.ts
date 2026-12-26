/**
 * Provider context-window rejection -> ONE re-send with a shorter history.
 *
 * The pre-call check (repository/index.ts) refuses prompts our estimate puts
 * over the window, but the estimate can still run under the provider's own
 * count (prod 2026-12-15 04:45 JV6UvC: DeepInfra via OpenRouter counted
 * 280,427 tokens against Qwen3 235B's 262,144 window where we estimated
 * 238,501). When the provider answers HTTP 400 with its counted prompt
 * tokens and the limit, this wrapper scales our estimate of the request by
 * the provider's own ratio, drops the oldest whole turns before the current
 * user message (system messages and the current turn are never cut) until
 * the request fits, and sends it once more. No numbers in the error, or
 * nothing older to drop: the 400 reaches the turn unchanged and ends in the
 * honest "too long for this model" bubble. A failing re-send does the same.
 *
 * A flat-priced route can record the rejected request as absorbed before
 * the wrapper replaces its response with the re-send's response.
 */

import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { minimumOutputTokens } from "../../repository/context/token-budget";
import { estimatedContextOutputRoom } from "../../repository/core/output-token-limit";
import { estimateTextTokens } from "../../repository/core/token-estimator";
import { isContextOverflowText } from "../../repository/loop/prompt-size";
import {
  forwardWireObserver,
  PARSED_STREAM_REQUEST_BODY,
  type ParsedStreamRequestInit,
} from "./stream-transport";

/** What the provider said it counted, from its error text. */
export interface ProviderContextOverflow {
  /** Prompt tokens the provider counted (a lower bound for vLLM's "at least"). */
  promptTokens: number;
  promptTokensAreLowerBound?: true;
  /** The window the provider enforces. */
  contextLimit: number;
  /** Output tokens the provider counted against the window, when stated. */
  outputTokens: number | null;
}

const toInt = (value: string | undefined): number =>
  value === undefined ? Number.NaN : Number(value.replaceAll(",", ""));

/** Error shapes seen in prod, each with the provider's own numbers. */
const OVERFLOW_PATTERNS: ReadonlyArray<{
  pattern: RegExp;
  read: (match: RegExpExecArray) => ProviderContextOverflow;
}> = [
  {
    // NanoGPT (prod 2026-12-19 5qoDl43T: 141,677 input + 128,000 requested
    // output > 262,144; the prompt fit, only the output reservation did not).
    pattern:
      /Estimated input tokens: ([\d,]+)\. Requested output tokens: ([\d,]+)\. Max context tokens: ([\d,]+)/i,
    read: (m) => ({
      promptTokens: toInt(m[1]),
      contextLimit: toInt(m[3]),
      outputTokens: toInt(m[2]),
    }),
  },
  {
    // DeepInfra (prod 2026-12-15 JV6UvC).
    pattern:
      /input \(([\d,]+) tokens\) is longer than the model's context length \(([\d,]+) tokens\)/i,
    read: (m) => ({
      promptTokens: toInt(m[1]),
      contextLimit: toInt(m[2]),
      outputTokens: null,
    }),
  },
  {
    // vLLM (Parasail behind UncensoredLM, prod 2026-12-14 zdf_TV).
    pattern:
      /maximum context length is ([\d,]+) tokens\. However, you requested ([\d,]+) output tokens and your prompt contains at least ([\d,]+) input tokens/i,
    read: (m) => ({
      promptTokens: toInt(m[3]),
      promptTokensAreLowerBound: true,
      contextLimit: toInt(m[1]),
      outputTokens: toInt(m[2]),
    }),
  },
  {
    // vLLM / OpenAI-style "requested N tokens (P in the messages, C in the completion)".
    pattern:
      /maximum context length is ([\d,]+) tokens\. However, you requested [\d,]+ tokens \(([\d,]+) in the messages, ([\d,]+) in the completion\)/i,
    read: (m) => ({
      promptTokens: toInt(m[2]),
      contextLimit: toInt(m[1]),
      outputTokens: toInt(m[3]),
    }),
  },
  {
    // OpenAI; OpenUncensored GLM says "resulted in approximately N tokens"
    // (prod 2026-12-19 GdNYT_).
    pattern:
      /maximum context length is ([\d,]+) tokens\. However, your messages resulted in (?:approximately )?([\d,]+) tokens/i,
    read: (m) => ({
      promptTokens: toInt(m[2]),
      contextLimit: toInt(m[1]),
      outputTokens: null,
    }),
  },
  {
    // OpenUncensored (prod 2026-12-01 VgOBeo).
    pattern:
      /about ([\d,]+) tokens against a maximum context length of ([\d,]+) tokens/i,
    read: (m) => ({
      promptTokens: toInt(m[1]),
      contextLimit: toInt(m[2]),
      outputTokens: null,
    }),
  },
  {
    // Anthropic.
    pattern: /prompt is too long: ([\d,]+) tokens > ([\d,]+) maximum/i,
    read: (m) => ({
      promptTokens: toInt(m[1]),
      contextLimit: toInt(m[2]),
      outputTokens: null,
    }),
  },
];

/** The provider's counted prompt and window, if its error text states both. */
export function parseProviderContextOverflow(
  errorText: string,
): ProviderContextOverflow | null {
  for (const { pattern, read } of OVERFLOW_PATTERNS) {
    const match = pattern.exec(errorText);
    if (!match) {
      continue;
    }
    const overflow = read(match);
    if (
      Number.isFinite(overflow.promptTokens) &&
      Number.isFinite(overflow.contextLimit) &&
      overflow.promptTokens > 0 &&
      overflow.contextLimit > 0 &&
      (overflow.outputTokens === null || Number.isFinite(overflow.outputTokens))
    ) {
      return overflow;
    }
  }
  return null;
}

const chatMessageSchema = z.looseObject({ role: z.string() });
const chatBodySchema = z.looseObject({
  messages: z.array(chatMessageSchema),
  max_tokens: z.number().int().nonnegative().optional().catch(undefined),
  max_completion_tokens: z
    .number()
    .int()
    .nonnegative()
    .optional()
    .catch(undefined),
});
type ChatBody = z.infer<typeof chatBodySchema>;

/** Our estimate of one serialized chat-completions message or tool list. */
function estimateSerialized(value: ChatBody["messages"][number]): number {
  return estimateTextTokens(JSON.stringify(value), 4);
}

/** What a shortened re-send drops, for the log row. */
export interface ShortenedChatBody {
  body: ChatBody;
  droppedMessages: number;
  estimateBefore: number;
  estimateAfter: number;
  targetEstimate: number;
}

const retriedResponses = new WeakSet<Response>();

/** Prevent provider-specific adapters from retrying a failed shared retry. */
export function didRetryContextOverflow(response: Response): boolean {
  return retriedResponses.has(response);
}

/** Fit one re-send while keeping the route's normal minimum output room. */
export function fitOutputTokensToProviderRoom(
  overflow: ProviderContextOverflow,
  outputLimit: number | undefined,
): number | null {
  const requestedOutput = overflow.outputTokens ?? outputLimit;
  if (requestedOutput === undefined || requestedOutput <= 0) {
    return null;
  }
  // vLLM stops counting once prompt + output exceeds the window. In the
  // 12-17 UncensoredLM reply, retrying with identical messages and two fewer
  // output tokens increased the reported prompt lower bound by two. A
  // lower bound needs the same headroom as an estimated prompt.
  const room = overflow.promptTokensAreLowerBound
    ? estimatedContextOutputRoom(overflow.contextLimit, overflow.promptTokens)
    : overflow.contextLimit - overflow.promptTokens;
  return room < requestedOutput && room >= minimumOutputTokens(requestedOutput)
    ? room
    : null;
}

/**
 * The prompt the provider counted fits its window, only prompt + requested
 * output does not (vLLM/Parasail: "you requested 16384 output tokens and your
 * prompt contains at least 49153 input tokens", prod kvbl1v 2026-12-14): the
 * re-send asks for the output that is left, as long as that is at least the
 * output every request on the route is given room for (minimumOutputTokens).
 * Null when the requested output is unknown or the room is below that.
 */
export function fitOutputToProviderRoom(
  body: ChatBody,
  overflow: ProviderContextOverflow,
): { body: ChatBody; requestedOutput: number; fittedOutput: number } | null {
  const requestedOutput =
    overflow.outputTokens ?? body.max_completion_tokens ?? body.max_tokens;
  const room = fitOutputTokensToProviderRoom(overflow, requestedOutput);
  if (requestedOutput === undefined || room === null) {
    return null;
  }
  return {
    body: {
      ...body,
      ...(body.max_completion_tokens !== undefined && {
        max_completion_tokens: room,
      }),
      ...((body.max_tokens !== undefined ||
        body.max_completion_tokens === undefined) && { max_tokens: room }),
    },
    requestedOutput,
    fittedOutput: room,
  };
}

/**
 * Drop the oldest whole turns (each starts at a user message, so tool calls
 * and their results leave together) before the current user message until
 * our estimate, scaled by the provider's counted/estimated ratio, fits the
 * window minus the output it reserves. Null when nothing can be dropped or
 * dropping every older turn still does not fit.
 */
export function shortenChatBodyForOverflow(
  body: ChatBody,
  overflow: ProviderContextOverflow,
  /** Estimated tokens of everything outside `messages` (tool schemas). */
  fixedTokens: number,
): ShortenedChatBody | null {
  const { messages } = body;
  const lastUser = messages.findLastIndex((m) => m.role === "user");
  if (lastUser <= 0) {
    return null;
  }
  const outputTokens =
    overflow.outputTokens ?? body.max_completion_tokens ?? body.max_tokens ?? 0;
  const providerBudget = overflow.contextLimit - outputTokens;
  if (providerBudget <= 0) {
    return null;
  }
  const sizes = messages.map(estimateSerialized);
  const estimateBefore =
    fixedTokens + sizes.reduce((total, size) => total + size, 0);
  // Our estimate of the request the provider counted at promptTokens: scale
  // the budget into our units by the provider's own ratio.
  const targetEstimate = Math.floor(
    (providerBudget * estimateBefore) / overflow.promptTokens,
  );
  const isProtected = (index: number): boolean =>
    index >= lastUser ||
    messages[index]?.role === "system" ||
    messages[index]?.role === "developer";

  // Older turns, oldest first: [start, end) ranges; each starts at a user
  // message. System messages inside a range stay (isProtected).
  const turns: Array<{ start: number; end: number }> = [];
  for (let i = 0; i < lastUser; i++) {
    if (isProtected(i)) {
      continue;
    }
    const current = turns.at(-1);
    if (current && messages[i]?.role !== "user") {
      current.end = i + 1;
    } else {
      turns.push({ start: i, end: i + 1 });
    }
  }
  if (turns.length === 0) {
    return null;
  }

  const dropped = new Set<number>();
  let estimate = estimateBefore;
  for (const turn of turns) {
    if (estimate <= targetEstimate) {
      break;
    }
    for (let i = turn.start; i < turn.end; i++) {
      if (!isProtected(i)) {
        dropped.add(i);
        estimate -= sizes[i] ?? 0;
      }
    }
  }
  if (estimate > targetEstimate || dropped.size === 0) {
    return null;
  }
  return {
    body: {
      ...body,
      messages: messages.filter(
        (message, index) => Boolean(message) && !dropped.has(index),
      ),
    },
    droppedMessages: dropped.size,
    estimateBefore,
    estimateAfter: estimate,
    targetEstimate,
  };
}

/** Bytes read from an SSE body to find its first event. */
const FIRST_EVENT_PEEK_BYTES = 16_384;

/**
 * The provider's rejection when an HTTP 200 event stream opens with an error
 * event instead of output (OpenUncensored sends its context-window 400 this
 * way: prod 2026-12-19 GdNYT_, GLM 5.3 Flash, 1,267,882 counted tokens
 * against a 1,048,576 window). Reads only the first event; the returned
 * response replays every byte read, so a normal stream is unchanged.
 */
async function peekFirstStreamEvent(
  response: Response,
): Promise<{ response: Response; firstEvent: string }> {
  const body = response.body;
  if (
    response.status !== 200 ||
    !body ||
    !(response.headers.get("content-type") ?? "").includes("text/event-stream")
  ) {
    return { response, firstEvent: "" };
  }
  const reader = body.getReader();
  const decoder = new TextDecoder();
  const chunks: Uint8Array[] = [];
  let text = "";
  let bytes = 0;
  let done = false;
  let readError: Error | null = null;
  while (!done && !/\r?\n\r?\n/.test(text) && bytes < FIRST_EVENT_PEEK_BYTES) {
    try {
      const next = await reader.read();
      done = next.done;
      if (next.value) {
        chunks.push(next.value);
        bytes += next.value.byteLength;
        text += decoder.decode(next.value, { stream: true });
      }
    } catch (error) {
      readError = error instanceof Error ? error : new Error(String(error));
      done = true;
    }
  }
  const replay = new ReadableStream<Uint8Array>({
    start(controller): void {
      for (const chunk of chunks) {
        controller.enqueue(chunk);
      }
      if (readError) {
        controller.error(readError);
      } else if (done) {
        controller.close();
      }
    },
    async pull(controller): Promise<void> {
      try {
        const next = await reader.read();
        if (next.done) {
          controller.close();
        } else {
          controller.enqueue(next.value);
        }
      } catch (error) {
        controller.error(error);
      }
    },
    cancel(reason): Promise<void> {
      return reader.cancel(reason);
    },
  });
  forwardWireObserver(body, replay);
  const firstEvent = text.split(/\r?\n\r?\n/, 1)[0] ?? "";
  return {
    response: new Response(replay, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    }),
    firstEvent,
  };
}

/**
 * Wrap a provider fetch (chat turns): a chat-completions request rejected
 * with HTTP 400 as over the context window is re-sent once, sized by the
 * provider's reported numbers: with the output the window leaves when the
 * prompt itself fits, otherwise with older turns dropped.
 */
export function withContextOverflowRetry<
  F extends (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>,
>(
  fetchImpl: F,
  logger: EndpointLogger,
  provider: string,
  recordReplacedAttempt?: (response: Response, startedAt: Date) => void,
): F {
  const wrapped = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const startedAt = recordReplacedAttempt ? new Date() : undefined;
    const received = await fetchImpl(input, init);
    if (
      (received.status !== 400 && received.status !== 200) ||
      init?.method?.toUpperCase() !== "POST" ||
      typeof init.body !== "string"
    ) {
      return received;
    }
    // A 200 event stream can open with the provider's rejection as its first
    // event; only then is it handled like the HTTP 400 it stands for.
    const peeked =
      received.status === 200
        ? await peekFirstStreamEvent(received)
        : { response: received, firstEvent: "" };
    const response = peeked.response;
    const errorText =
      received.status === 400
        ? await response
            .clone()
            .text()
            .catch(() => "")
        : peeked.firstEvent.includes('"error"')
          ? peeked.firstEvent
          : "";
    if (!isContextOverflowText(errorText)) {
      return response;
    }

    const overflow = parseProviderContextOverflow(errorText);
    let parsedBody: ChatBody | undefined;
    try {
      parsedBody = chatBodySchema.safeParse(JSON.parse(init.body)).data;
    } catch {
      parsedBody = undefined;
    }
    if (!overflow || !parsedBody) {
      logger.info(
        `[${provider}] Context overflow: no re-send (provider count or chat body missing)`,
        {
          providerCountStated: overflow !== null,
          chatBody: parsedBody !== undefined,
          upstreamMessage: errorText.slice(0, 200),
        },
      );
      return response;
    }
    const fitted = fitOutputToProviderRoom(parsedBody, overflow);
    const resend = async (body: ChatBody): Promise<Response> => {
      if (startedAt) {
        recordReplacedAttempt?.(response, startedAt);
      }
      if (received.status === 200) {
        // The rejected stream is replaced: release its connection.
        void response.body?.cancel().catch(() => undefined);
      }
      const nextInit: RequestInit & ParsedStreamRequestInit = {
        ...init,
        body: JSON.stringify(body),
        [PARSED_STREAM_REQUEST_BODY]: undefined,
      };
      const replacement = await fetchImpl(input, nextInit);
      retriedResponses.add(replacement);
      return replacement;
    };
    if (fitted) {
      let resendStatus: number | null = null;
      try {
        const replacement = await resend(fitted.body);
        resendStatus = replacement.status;
        return replacement;
      } finally {
        logger.warn(
          `[${provider}] Context overflow: re-sent once with the output the window leaves`,
          {
            model:
              typeof parsedBody["model"] === "string"
                ? parsedBody["model"]
                : null,
            providerPromptTokens: overflow.promptTokens,
            providerPromptTokensAreLowerBound:
              overflow.promptTokensAreLowerBound ?? false,
            providerContextLimit: overflow.contextLimit,
            requestedOutputTokens: fitted.requestedOutput,
            fittedOutputTokens: fitted.fittedOutput,
            resendStatus,
          },
        );
      }
    }
    const fixedTokens = estimateTextTokens(
      JSON.stringify({ ...parsedBody, messages: [] }),
      4,
    );
    const shortened = shortenChatBodyForOverflow(
      parsedBody,
      overflow,
      fixedTokens,
    );
    const evidence = {
      model:
        typeof parsedBody["model"] === "string" ? parsedBody["model"] : null,
      providerPromptTokens: overflow.promptTokens,
      providerContextLimit: overflow.contextLimit,
      providerOutputTokens: overflow.outputTokens,
      messageCount: parsedBody.messages.length,
    };
    if (!shortened) {
      // Only the system prompt and the current turn are left: cutting the
      // user's own message is never done, the turn shows the honest refusal.
      logger.info(
        `[${provider}] Context overflow: no older turns to drop, no re-send`,
        evidence,
      );
      return response;
    }
    // Our estimate missed the provider's count: one row per miss, with the
    // numbers that recalibrate core/token-calibration.ts.
    logger.warn(
      `[${provider}] Context overflow: re-sent once with older turns dropped`,
      {
        ...evidence,
        droppedMessages: shortened.droppedMessages,
        requestEstimateBefore: shortened.estimateBefore,
        requestEstimateAfter: shortened.estimateAfter,
        targetEstimate: shortened.targetEstimate,
        providerToEstimateRatio:
          Math.round(
            (overflow.promptTokens / shortened.estimateBefore) * 1000,
          ) / 1000,
      },
    );
    return resend(shortened.body);
  };
  return Object.assign(wrapped, fetchImpl);
}
