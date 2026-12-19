/**
 * Gemini thought signatures on OpenAI-compatible chat routes.
 *
 * Gemini (3.x and later) signs every model step that calls a function and
 * rejects a request whose history replays an assistant function call without
 * that signature: HTTP 400 "Function call is missing a thought_signature in
 * functionCall parts" (prod 2026-12-19 18:00, Gemini 4 Neon on AI/ML API,
 * the second step of a guest turn after one execute-tool call).
 *
 * The OpenAI-compatible wire carries the signature as
 * `tool_calls[].extra_content.google.thought_signature`. A call can reach the
 * request without one: the route never sent it, the call was produced by
 * another model or route of the thread, or the stored history predates
 * signature persistence. Google documents a sentinel for exactly these calls
 * (https://ai.google.dev/gemini-api/docs/thought-signatures), and the AI
 * SDK's own Google provider injects it the same way: only into an assistant
 * step that has no signed call at all (in a parallel step only the first
 * call carries Google's signature).
 */

import "server-only";

import type { ProviderMetadata } from "@ai-sdk/provider";
import { z } from "zod";

/** Google's documented value for a replayed call whose signature is gone. */
export const GEMINI_SKIP_THOUGHT_SIGNATURE = "skip_thought_signature_validator";

const toolCallSchema = z.looseObject({
  function: z.looseObject({ name: z.string().nullish() }).nullish(),
  extra_content: z
    .looseObject({
      google: z
        .looseObject({ thought_signature: z.string().nullish() })
        .nullish(),
    })
    .nullish(),
});

const requestSchema = z.looseObject({
  model: z.string(),
  messages: z.array(
    z.looseObject({
      role: z.string(),
      tool_calls: z.array(toolCallSchema).nullish(),
    }),
  ),
});

function parseRequest(
  body: string,
): ReturnType<typeof requestSchema.safeParse> | null {
  try {
    return requestSchema.safeParse(JSON.parse(body));
  } catch {
    return null;
  }
}

/** Gemini models validate thought signatures; Gemma and others do not. */
export function isGeminiChatModel(model: string): boolean {
  return /(^|\/)gemini-/i.test(model);
}

/**
 * The request body with the sentinel on the first call of every unsigned
 * assistant step of a Gemini request; the body unchanged otherwise.
 */
export function withGeminiThoughtSignatures(body: string): {
  body: string;
  /** Tool names of the calls that got the sentinel. */
  signedToolNames: string[];
} {
  const unchanged = { body, signedToolNames: [] };
  const parsed = parseRequest(body);
  if (!parsed?.success || !isGeminiChatModel(parsed.data.model)) {
    return unchanged;
  }
  const signedToolNames: string[] = [];
  for (const message of parsed.data.messages) {
    const calls = message.tool_calls;
    if (message.role !== "assistant" || !calls || calls.length === 0) {
      continue;
    }
    if (calls.some((call) => call.extra_content?.google?.thought_signature)) {
      continue;
    }
    const first = calls[0];
    first.extra_content = {
      ...first.extra_content,
      google: {
        ...first.extra_content?.google,
        thought_signature: GEMINI_SKIP_THOUGHT_SIGNATURE,
      },
    };
    signedToolNames.push(first.function?.name ?? "unknown");
  }
  if (signedToolNames.length === 0) {
    return unchanged;
  }
  return { body: JSON.stringify(parsed.data), signedToolNames };
}

/**
 * The thought signature a stream attached to a tool call (the
 * OpenAI-compatible provider files it under its own name, the Google
 * provider under "google"), for storing with the call.
 */
export function readThoughtSignature(
  metadata: ProviderMetadata | undefined,
): string | undefined {
  for (const entry of Object.values(metadata ?? {})) {
    const value = entry["thoughtSignature"];
    if (typeof value === "string" && value.length > 0) {
      return value;
    }
  }
  return undefined;
}

/**
 * providerOptions replaying a stored signature with its call, for Gemini
 * routes only (other models never see Google's field).
 */
export function thoughtSignatureOptions(
  thoughtSignature: string | undefined,
  providerModel: string,
): { providerOptions: { google: { thoughtSignature: string } } } | null {
  return thoughtSignature && isGeminiChatModel(providerModel)
    ? { providerOptions: { google: { thoughtSignature } } }
    : null;
}
