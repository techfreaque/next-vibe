/**
 * Why a provider refused a request: its error code, type and message, kept
 * with the failed attempt. Prod 2026-12-19..26: 44 uncensored.ai HTTP 400s
 * were billed and most recovered on a resend, so no error row was written and
 * the attempt only said "400". The cause had to be inferred from the resend
 * delay.
 *
 * Every provider fetch passes withProviderFailureDetail (ProviderFactory). It
 * reads the error body once and puts the detail on a response header, because
 * adapters rebuild responses but keep their headers. The turn's ledger timing
 * and the absorbed-cost row read it from there.
 *
 * Never stores prompt or chat text: quoted values, non-ASCII text, addresses
 * and any two consecutive words that also occur in the request are removed.
 */

import "server-only";

import { sanitizeLogText } from "next-vibe/logger/telemetry-privacy";
import { z } from "zod";

import {
  type ProviderFailureDetail,
  providerFailureDetailSchema,
} from "../../repository/timing/turn-timing-schema";

export const PROVIDER_FAILURE_HEADER = "x-vibe-provider-failure";

const MAX_ERROR_BODY_BYTES = 16_384;
const MAX_MESSAGE_CHARS = 240;
/** Bounds the comparison with a multi-megabyte request. */
const MAX_SCANNED_MESSAGE_CHARS = 1_000;

const errorFields = z.looseObject({
  code: z.union([z.string(), z.number()]).nullish().catch(undefined),
  type: z.string().nullish().catch(undefined),
  message: z.string().nullish().catch(undefined),
  metadata: z
    .object({
      limit_source: z
        .enum([
          "openrouter_credits",
          "openrouter_in_flight_budget",
          "openrouter_key_limit",
          "openrouter_guardrail_limit",
        ])
        .optional(),
    })
    .optional()
    .catch(undefined),
});
const errorBody = z.union([
  z.looseObject({ error: errorFields }).transform(({ error }) => error),
  z
    .looseObject({ error: z.string() })
    .transform(({ error }) => ({
      message: error,
      code: null,
      type: null,
      metadata: undefined,
    })),
  errorFields,
]);
type ErrorFields = z.infer<typeof errorBody>;

function readJsonError(text: string): ErrorFields | undefined {
  try {
    return errorBody.safeParse(JSON.parse(text)).data;
  } catch {
    return undefined;
  }
}

function words(text: string): string[] {
  return text.toLowerCase().match(/[a-z0-9]+/g) ?? [];
}

const requestText = z.looseObject({
  messages: z.array(z.looseObject({ content: z.json().optional() })),
});

/** The request's message text as " word word ", or all of it when unreadable. */
function requestWords(body: string): string {
  let text = body;
  try {
    const parsed = requestText.safeParse(JSON.parse(body));
    if (parsed.success) {
      const strings: string[] = [];
      const collect = (value: z.infer<ReturnType<typeof z.json>>): void => {
        if (typeof value === "string") {
          strings.push(value);
        } else if (Array.isArray(value)) {
          value.forEach(collect);
        } else if (value !== null && typeof value === "object") {
          Object.values(value).forEach(collect);
        }
      };
      for (const { content } of parsed.data.messages) {
        collect(content ?? null);
      }
      text = strings.join(" ");
    }
  } catch {
    // Not JSON: compare against the raw body.
  }
  return ` ${words(text).join(" ")} `;
}

/** Replace every run of two or more words the request also contains. */
function removeRequestText(message: string, request: string): string {
  const found = [...message.matchAll(/[a-z0-9]+/gi)];
  const shared = new Set<number>();
  for (let i = 0; i + 1 < found.length; i++) {
    const pair = `${found[i]?.[0] ?? ""} ${found[i + 1]?.[0] ?? ""}`;
    if (request.includes(` ${pair.toLowerCase()} `)) {
      shared.add(i).add(i + 1);
    }
  }
  let result = "";
  let position = 0;
  found.forEach((match, index) => {
    if (!shared.has(index)) {
      return;
    }
    result += shared.has(index - 1)
      ? ""
      : `${message.slice(position, match.index)}[request text]`;
    position = match.index + match[0].length;
  });
  return result + message.slice(position);
}

function safeMessage(message: string, requestBody: string): string | undefined {
  const cleaned = sanitizeLogText(message.slice(0, MAX_SCANNED_MESSAGE_CHARS))
    .replaceAll(/<[^>]*>/g, " ")
    .replaceAll(/"[^"]*"?|`[^`]*`?|(?<!\w)'[^']*'?/g, "[quoted]")
    .replaceAll(/[^\s@]+@[^\s@]+/g, "[address]")
    .replaceAll(/\[?[0-9a-f]*:[0-9a-f:]*:[0-9a-f:]+\]?(?::\d+)?/gi, "[address]")
    .replaceAll(/\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\b/g, "[address]")
    .replaceAll(/[^\x20-\x7e\s]+/g, "[text]");
  const text = removeRequestText(cleaned, requestWords(requestBody))
    .replaceAll(/\s+/g, " ")
    .trim()
    .slice(0, MAX_MESSAGE_CHARS);
  return text || undefined;
}

/** uncensored.ai: "Parasail: 429 - {"error":{...}}" inside its own envelope. */
const WRAPPED_UPSTREAM = /^[^:\n]{1,80}: (\d{3}) - (\{[\s\S]*\})$/;

export function describeProviderFailure(
  errorText: string,
  requestBody: string,
): ProviderFailureDetail | undefined {
  const outer = readJsonError(errorText);
  const wrapped = WRAPPED_UPSTREAM.exec(outer?.message ?? "");
  const inner = wrapped?.[2] ? readJsonError(wrapped[2]) : undefined;
  const error = inner ?? outer;
  const detail = {
    upstreamStatus: inner ? Number(wrapped?.[1]) : undefined,
    code: providerFailureDetailSchema.shape.code.safeParse(
      String(error?.code ?? ""),
    ).data,
    type: providerFailureDetailSchema.shape.type.safeParse(
      error?.metadata?.limit_source ?? error?.type,
    ).data,
    message: safeMessage(
      error ? (error.message ?? "") : errorText,
      requestBody,
    ),
  };
  return Object.values(detail).some((value) => value !== undefined)
    ? detail
    : undefined;
}

export function readProviderFailureDetail(
  headers: Headers,
): ProviderFailureDetail | undefined {
  const value = headers.get(PROVIDER_FAILURE_HEADER);
  if (!value) {
    return undefined;
  }
  try {
    return providerFailureDetailSchema.safeParse(JSON.parse(value)).data;
  } catch {
    return undefined;
  }
}

/**
 * The reason a chat message may keep: everyone who can open the chat reads its
 * metadata, and a provider's own words can describe our account.
 */
export function publicFailureReason(
  detail: ProviderFailureDetail | undefined,
): ProviderFailureDetail | undefined {
  return (
    detail && {
      upstreamStatus: detail.upstreamStatus,
      code: detail.code,
      type: detail.type,
      requestId: detail.requestId,
    }
  );
}

/** One line for a text column: "429 rate_limit_exceeded: concurrent ...". */
export function formatProviderFailureDetail(
  detail: ProviderFailureDetail | undefined,
): string | undefined {
  if (!detail) {
    return undefined;
  }
  const { upstreamStatus, code, type, message } = detail;
  const label = [
    ...new Set([upstreamStatus?.toString(), code, type].filter(Boolean)),
  ].join(" ");
  return [label, message].filter(Boolean).join(": ");
}

/** The start of an error body, without consuming the caller's copy. */
async function readErrorText(response: Response): Promise<string> {
  const reader = response.clone().body?.getReader();
  if (!reader) {
    return "";
  }
  const decoder = new TextDecoder();
  let text = "";
  let bytes = 0;
  while (bytes < MAX_ERROR_BODY_BYTES) {
    const { done, value } = await reader.read();
    if (done) {
      return text + decoder.decode();
    }
    bytes += value.byteLength;
    text += decoder.decode(value, { stream: true });
  }
  void reader.cancel().catch(() => undefined);
  return text;
}

export function withProviderFailureDetail(
  fetchImpl: typeof globalThis.fetch,
): typeof globalThis.fetch {
  return Object.assign(
    async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
      const received = await fetchImpl(input, init);
      if (received.ok || typeof init?.body !== "string") {
        return received;
      }
      let detail: ProviderFailureDetail | undefined;
      try {
        detail = describeProviderFailure(
          await readErrorText(received),
          init.body,
        );
      } catch {
        // The body broke off: the caller sees the same failure on its copy.
        return received;
      }
      if (!detail) {
        return received;
      }
      const headers = new Headers(received.headers);
      headers.set(PROVIDER_FAILURE_HEADER, JSON.stringify(detail));
      const described = new Response(received.body, {
        status: received.status,
        statusText: received.statusText,
        headers,
      });
      Object.defineProperties(described, {
        url: { value: received.url },
        redirected: { value: received.redirected },
        type: { value: received.type },
      });
      return described;
    },
    { preconnect: fetchImpl.preconnect },
  );
}
