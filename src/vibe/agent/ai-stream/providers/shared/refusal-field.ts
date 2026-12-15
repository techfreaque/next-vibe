/**
 * The OpenAI chat-completions `refusal` field, surfaced.
 *
 * A model that refuses may put its refusal text in `choices[].delta.refusal`
 * (streamed) or `choices[].message.refusal` (not streamed) instead of in
 * `content`. Neither AI SDK chat model reads that field (@ai-sdk/openai-
 * compatible and @ai-sdk/openai/internal chunk schemas strip it), so such an
 * answer reached the turn as a clean `stop` with no text: an "empty answer"
 * instead of the refusal it is.
 *
 * This transform reads the field on the raw response and marks the choice's
 * finish as what it is, `content_filter`: the turn then shows the honest
 * content-filter bubble (Retry / Try another model) and logs the existing
 * refusal rows; a refusal before any output fails over once to the model's
 * next route (content-refusal-failover.ts). Content is never changed or
 * filtered: every chunk passes through byte for byte except the finish
 * reason of a refused choice. The refusal text itself is logged once
 * (PROVIDER_CONTENT_POLICY_REFUSAL).
 */

import "server-only";

import { parseJsonData } from "next-vibe/core/utils/json";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { forwardWireObserver } from "./stream-transport";

/** The refusal text kept in the log row (model output, not the prompt). */
const LOGGED_REFUSAL_CHARS = 500;

const CONTENT_FILTER_FINISH = "content_filter";

const streamChunkSchema = z.looseObject({
  choices: z
    .array(
      z.looseObject({
        finish_reason: z.string().nullish().catch(null),
        delta: z
          .looseObject({
            refusal: z.string().nullish().catch(null),
            content: z
              .union([z.string(), z.array(z.json())])
              .nullish()
              .catch(null),
            reasoning: z.string().nullish().catch(null),
            reasoning_content: z.string().nullish().catch(null),
            tool_calls: z.array(z.json()).nullish().catch(null),
          })
          .nullish()
          .catch(null),
      }),
    )
    .nullish()
    .catch(null),
});

const completionSchema = z.looseObject({
  choices: z
    .array(
      z.looseObject({
        finish_reason: z.string().nullish().catch(null),
        message: z
          .looseObject({
            refusal: z.string().nullish().catch(null),
            content: z
              .union([z.string(), z.array(z.json())])
              .nullish()
              .catch(null),
            tool_calls: z.array(z.json()).nullish().catch(null),
          })
          .nullish()
          .catch(null),
      }),
    )
    .nullish()
    .catch(null),
});

export interface RefusalFieldOptions {
  readonly logger: EndpointLogger;
  /** Provider label for the log row ("AI/ML API", "NanoGPT"). */
  readonly provider: string;
  /** The requested model, if known. */
  readonly model: string | null;
}

/** A non-empty string or content-part array. */
function hasText(
  value: { readonly length: number } | null | undefined,
): boolean {
  return (value?.length ?? 0) > 0;
}

function logRefusal(
  opts: RefusalFieldOptions,
  refusal: string,
  evidence: {
    readonly streamed: boolean;
    readonly outputBeforeRefusal: boolean;
    readonly upstreamFinishReason: string | null;
    readonly syntheticFinish: boolean;
  },
): void {
  opts.logger.info(OperationalOutcome.PROVIDER_CONTENT_POLICY_REFUSAL, {
    provider: opts.provider,
    model: opts.model,
    source: "refusal-field",
    ...evidence,
    refusalChars: refusal.length,
    refusal: refusal.slice(0, LOGGED_REFUSAL_CHARS),
  });
}

/**
 * Surface the `refusal` field of a successful chat-completions response
 * (SSE or JSON) as a `content_filter` finish. Any other response passes
 * through untouched.
 */
export async function surfaceRefusalField(
  response: Response,
  opts: RefusalFieldOptions,
): Promise<Response> {
  if (!response.ok || !response.body) {
    return response;
  }
  const contentType = response.headers.get("content-type") ?? "";
  if (contentType.includes("text/event-stream")) {
    return surfaceStreamRefusal(response, opts);
  }
  if (!contentType.includes("json")) {
    return response;
  }
  const text = await response.text();
  const surfaced = surfaceCompletionRefusal(text, opts);
  const headers = new Headers(response.headers);
  if (surfaced !== text) {
    headers.delete("content-length");
  }
  const surfacedResponse = new Response(surfaced, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
  // Turn timing observes the transport body; keep its reports flowing.
  if (surfacedResponse.body) {
    forwardWireObserver(response.body, surfacedResponse.body);
  }
  return surfacedResponse;
}

/**
 * The streamed half of {@link surfaceRefusalField}, synchronous for callers
 * that wrap a stream in place (resends inside the tool-call buffer). Any
 * response that is not a successful SSE stream passes through untouched.
 */
export function surfaceStreamRefusal(
  response: Response,
  opts: RefusalFieldOptions,
): Response {
  if (
    !response.ok ||
    !response.body ||
    !(response.headers.get("content-type") ?? "").includes("text/event-stream")
  ) {
    return response;
  }
  return new Response(surfaceStreamedRefusal(response.body, opts), {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers,
  });
}

/** A non-streamed completion: each refused choice finishes `content_filter`. */
export function surfaceCompletionRefusal(
  text: string,
  opts: RefusalFieldOptions,
): string {
  let json: ReturnType<typeof parseJsonData>;
  try {
    json = parseJsonData(text);
  } catch {
    return text;
  }
  const parsed = completionSchema.safeParse(json);
  const choices = parsed.success ? parsed.data.choices : null;
  if (!parsed.success || !choices) {
    return text;
  }
  let changed = false;
  const surfacedChoices = choices.map((choice) => {
    const refusal = choice.message?.refusal;
    if (!refusal || choice.finish_reason === CONTENT_FILTER_FINISH) {
      return choice;
    }
    changed = true;
    logRefusal(opts, refusal, {
      streamed: false,
      outputBeforeRefusal:
        hasText(choice.message?.content) ||
        (choice.message?.tool_calls ?? []).length > 0,
      upstreamFinishReason: choice.finish_reason ?? null,
      syntheticFinish: false,
    });
    return { ...choice, finish_reason: CONTENT_FILTER_FINISH };
  });
  return changed
    ? JSON.stringify({ ...parsed.data, choices: surfacedChoices })
    : text;
}

/**
 * A streamed completion: every line passes through unchanged; the finish
 * chunk of a stream that carried `delta.refusal` finishes `content_filter`.
 * A refusal with no finish chunk gets one before `[DONE]` / the stream end.
 */
export function surfaceStreamedRefusal(
  body: ReadableStream<Uint8Array>,
  opts: RefusalFieldOptions,
): ReadableStream<Uint8Array> {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  let pendingLine = "";
  let refusal = "";
  let outputBeforeRefusal = false;
  let outputSeen = false;
  let finishSurfaced = false;

  /** The finish chunk a refused stream never sent (no finish_reason). */
  const syntheticFinish = (): string => {
    finishSurfaced = true;
    logRefusal(opts, refusal, {
      streamed: true,
      outputBeforeRefusal,
      upstreamFinishReason: null,
      syntheticFinish: true,
    });
    const chunk = JSON.stringify({
      choices: [{ index: 0, delta: {}, finish_reason: CONTENT_FILTER_FINISH }],
    });
    return `data: ${chunk}\n\n`;
  };

  const surfaceLine = (line: string): string => {
    const carriageReturn = line.endsWith("\r");
    const bare = carriageReturn ? line.slice(0, -1) : line;
    if (!bare.startsWith("data:")) {
      return line;
    }
    const payload = bare.slice(5).trim();
    if (payload === "[DONE]") {
      return finishSurfaced || refusal === ""
        ? line
        : `${syntheticFinish()}${line}`;
    }
    if (!payload.startsWith("{")) {
      return line;
    }
    let json: ReturnType<typeof parseJsonData>;
    try {
      json = parseJsonData(payload);
    } catch {
      return line;
    }
    const parsed = streamChunkSchema.safeParse(json);
    const choices = parsed.success ? parsed.data.choices : null;
    if (!parsed.success || !choices) {
      return line;
    }
    for (const choice of choices) {
      const delta = choice.delta;
      if (delta?.refusal) {
        if (refusal === "") {
          outputBeforeRefusal = outputSeen;
        }
        refusal += delta.refusal;
      }
      if (
        hasText(delta?.content) ||
        hasText(delta?.reasoning) ||
        hasText(delta?.reasoning_content) ||
        (delta?.tool_calls ?? []).length > 0
      ) {
        outputSeen = true;
      }
    }
    const finishing = choices.some(
      (choice) =>
        typeof choice.finish_reason === "string" && choice.finish_reason !== "",
    );
    if (refusal === "" || finishSurfaced || !finishing) {
      return line;
    }
    finishSurfaced = true;
    const upstreamFinish =
      choices.find((choice) => choice.finish_reason)?.finish_reason ?? null;
    if (upstreamFinish === CONTENT_FILTER_FINISH) {
      // Already the content-filter finish (or surfaced by an outer wrapper).
      return line;
    }
    logRefusal(opts, refusal, {
      streamed: true,
      outputBeforeRefusal,
      upstreamFinishReason: upstreamFinish,
      syntheticFinish: false,
    });
    const surfaced = {
      ...parsed.data,
      choices: choices.map((choice) =>
        choice.finish_reason
          ? { ...choice, finish_reason: CONTENT_FILTER_FINISH }
          : choice,
      ),
    };
    return `data: ${JSON.stringify(surfaced)}${carriageReturn ? "\r" : ""}`;
  };

  const surfacedBody = body.pipeThrough(
    new TransformStream<Uint8Array, Uint8Array>({
      transform(bytes, controller): void {
        const text = pendingLine + decoder.decode(bytes, { stream: true });
        const lines = text.split("\n");
        pendingLine = lines.pop() ?? "";
        if (lines.length > 0) {
          controller.enqueue(
            encoder.encode(`${lines.map(surfaceLine).join("\n")}\n`),
          );
        }
      },
      flush(controller): void {
        const rest = pendingLine + decoder.decode();
        pendingLine = "";
        const out = rest === "" ? "" : surfaceLine(rest);
        const tail =
          refusal !== "" && !finishSurfaced ? `\n\n${syntheticFinish()}` : "";
        if (out !== "" || tail !== "") {
          controller.enqueue(encoder.encode(`${out}${tail}`));
        }
      },
    }),
  );
  // Turn timing observes the transport body (first output, prelude, serving
  // host); the wrapper forwards those reports (prod 8d2381e463 dropped them,
  // so NanoGPT attempts lost firstOutputAtMs).
  forwardWireObserver(body, surfacedBody);
  return surfacedBody;
}
