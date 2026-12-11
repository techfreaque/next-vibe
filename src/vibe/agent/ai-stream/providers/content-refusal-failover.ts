/**
 * Content-policy failover: a chat request that NanoGPT refuses with HTTP 400
 * `content_policy_violation` goes ONCE to the model's next route instead of
 * ending the turn in a content-filter bubble.
 *
 * Why: OpenRouter refuses every Anthropic / Google / OpenAI request of our
 * account since 2026-12-08, so NanoGPT is the only paid route for those
 * models, and NanoGPT's upstream filter blocks some GPT prompts that Gab and
 * the model itself answer (2026-12-09 probe: both GPT models refused a
 * lock-picking how-to with 400 content_policy_violation; Gab answered).
 *
 * The 400 arrives before any stream byte, so nothing was shown or billed.
 * The wrapped model sends the same call options to the next route's model;
 * every later request of the turn stays there (the conversation holds the
 * refused prompt). `onFailover` runs before the next route's first request,
 * so the turn bills, logs and records the route that actually served it.
 * A refusal by the next route ends the turn as before: one failover only.
 */

import "server-only";

import type {
  LanguageModelV4,
  LanguageModelV4CallOptions,
} from "@ai-sdk/provider";
import { APICallError } from "@ai-sdk/provider";
import { safeParseJSON } from "@ai-sdk/provider-utils";
import { z } from "zod";

const contentPolicyErrorSchema = z.object({
  error: z.object({ code: z.literal("content_policy_violation") }),
});

/** NanoGPT's 400 content_policy_violation ("blocked by safety filters"). */
export async function isContentPolicyRefusal(
  error: Error | APICallError,
): Promise<boolean> {
  if (
    !APICallError.isInstance(error) ||
    error.statusCode !== 400 ||
    typeof error.responseBody !== "string"
  ) {
    return false;
  }
  const parsed = await safeParseJSON({
    text: error.responseBody,
    schema: contentPolicyErrorSchema,
  });
  return parsed.success;
}

/** The route a refused request continues on, resolved on first refusal. */
export interface ContentRefusalFailoverTarget {
  readonly model: LanguageModelV4;
  /** Runs once, before the next route's first request. */
  readonly onFailover: () => void;
}

/**
 * Wrap a route's model: a content-policy refusal before any output sends the
 * same request to `resolveNext()` (undefined = no other route: the refusal
 * stands).
 */
export function withContentRefusalFailover(
  primary: LanguageModelV4,
  resolveNext: () => Promise<ContentRefusalFailoverTarget | undefined>,
): LanguageModelV4 {
  let serving: LanguageModelV4 = primary;
  let failedOver = false;

  const run = async <T>(
    call: (model: LanguageModelV4) => PromiseLike<T>,
  ): Promise<T> => {
    const model = serving;
    const outcome = await Promise.resolve(call(model)).then(
      (value) => ({ ok: true as const, value }),
      (error: Error) => ({ ok: false as const, error }),
    );
    if (outcome.ok) {
      return outcome.value;
    }
    if (
      failedOver ||
      model !== primary ||
      !(await isContentPolicyRefusal(outcome.error))
    ) {
      return Promise.reject(outcome.error);
    }
    failedOver = true;
    const next = await resolveNext();
    if (!next) {
      return Promise.reject(outcome.error);
    }
    next.onFailover();
    serving = next.model;
    return await call(next.model);
  };

  return {
    specificationVersion: primary.specificationVersion,
    provider: primary.provider,
    modelId: primary.modelId,
    get supportedUrls(): LanguageModelV4["supportedUrls"] {
      return serving.supportedUrls;
    },
    doGenerate: (options: LanguageModelV4CallOptions) =>
      run((model) => model.doGenerate(options)),
    doStream: (options: LanguageModelV4CallOptions) =>
      run((model) => model.doStream(options)),
  };
}
