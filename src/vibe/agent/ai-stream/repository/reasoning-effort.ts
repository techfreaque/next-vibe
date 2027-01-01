import type { JSONValue } from "ai";

import { ModelUtility } from "../../models/enum";
import { ApiProvider, type ModelOptionBase } from "../../models/models";
import { ChatModelId, type ChatModelOption } from "../models";
import { claudeReasoningEffort } from "../providers/wire/claude-reasoning";

export type ReasoningEffort = "none" | "low" | "medium" | "high";

type ProviderOptions = Record<string, Record<string, JSONValue>>;

/** Output caps up to this leave little room for an answer after thinking. */
const TIGHT_OUTPUT_TOKENS = 16_384;

/**
 * Whether a Venice or AI/ML API route takes `reasoning_effort`. Both can
 * refuse a request with a value the model does not support, so an effort goes
 * only to routes whose vendor page names the field. Checked 2026-12-26:
 * https://api.venice.ai/api/v1/models?type=text (supportsReasoningEffort) and
 * https://docs.aimlapi.com/api-references/text-models-llm (one page a model).
 */
export const ROUTE_TAKES_EFFORT: Readonly<
  Partial<Record<ApiProvider, Readonly<Record<string, boolean>>>>
> = {
  [ApiProvider.VENICE_AI]: {
    "abliteration-abliterated-model-large-flash-v2": false,
    "abliteration-abliterated-model-large-v2": false,
    "amazon-ergo-1-0": false,
    "claude-opus-5-5": true,
    "claude-opus-5-6": true,
    "claude-sonnet-5-5": true,
    "claude-sonnet-5-6": true,
    "deepseek-v4-1-flash-1214": true,
    "deepseek-v4-1-flash-1214-unrestricted": true,
    "gemini-helium": true,
    "glm-5-3-flash-uncensored": true,
    "kimi-k3-2-flash": true,
    "minimax-m4": true,
    "mistral-5-flash": true,
    "mistral-5-nano": true,
    "muse-glimmer-1-5": true,
    "obliteratus-kimi-k3-1-pro": true,
    "openai-gpt-63-astra": true,
    "qwen-3-6-plus": false,
  },
  [ApiProvider.AIMLAPI]: {
    // Its request schema (api.aimlapi.com/docs-json, 2027-01-01) names low,
    // high and max. Unbounded, a summary thought for 180 s before its first
    // word (prod XswUC-976BvPyAbL).
    "aimlapi/glm-5.4-uncensored": true,
    "anthropic/claude-fable-5": false,
    "anthropic/claude-fable-5.1": false,
    "anthropic/claude-fable-5.2": true,
    "anthropic/claude-opus-4-6": false,
    "anthropic/claude-opus-4.5": false,
    "anthropic/claude-opus-4.7": false,
    "anthropic/claude-opus-4.8": false,
    "anthropic/claude-opus-5": false,
    "anthropic/claude-opus-5.5": false,
    "anthropic/claude-opus-5.6": true,
    "anthropic/claude-sonnet-4.5": false,
    "anthropic/claude-sonnet-4.6": false,
    "anthropic/claude-sonnet-5": false,
    "anthropic/claude-sonnet-5.5": true,
    "anthropic/claude-sonnet-5.6": true,
    "google/gemini-3.1-pro-preview-customtools": true,
    "google/gemini-4-argon": true,
    "google/gemini-4-carbon": true,
    "google/gemini-4-neon": true,
    "openai/gpt-5.2-pro": true,
    "openai/gpt-5.3-codex": false,
    "openai/gpt-5.4-pro": true,
    "openai/gpt-5.5-pro": false,
    "openai/gpt-5.6-sol-pro": false,
    "openai/gpt-5.6-terra-pro": true,
    "openai/gpt-6-astra": true,
    "openai/gpt-6.1-sol": true,
    "openai/gpt-6.2-astra": true,
    "openai/gpt-6.2-sol": true,
    "openai/gpt-6.3-astra": false,
  },
};

type EffortRoute = Pick<ModelOptionBase, "apiProvider" | "providerModel">;

/** The effort in the field this route reads; null where it takes none. */
export function effortForRoute(
  route: EffortRoute,
  effort: ReasoningEffort | null,
): { effort: ReasoningEffort; providerOptions: ProviderOptions } | null {
  if (effort === null) {
    return null;
  }
  switch (route.apiProvider) {
    case ApiProvider.OPENROUTER:
      return {
        effort,
        providerOptions: { openrouter: { reasoning: { effort } } },
      };
    case ApiProvider.VENICE_AI:
    case ApiProvider.AIMLAPI:
      if (!ROUTE_TAKES_EFFORT[route.apiProvider]?.[route.providerModel]) {
        return null;
      }
      break;
    case ApiProvider.OPENUNCENSORED:
    case ApiProvider.NANO_GPT:
      break;
    default:
      return null;
  }
  return {
    effort,
    providerOptions: { openaiCompatible: { reasoningEffort: effort } },
  };
}

const CHOSEN_EFFORTS = ["low", "medium", "high"] as const;

/** The efforts a run can ask of a model that is paid with credits. */
export function effortsOf(
  model: EffortRoute & Pick<ModelOptionBase, "utilities">,
): readonly (typeof CHOSEN_EFFORTS)[number][] {
  return model.utilities.includes(ModelUtility.REASONING) &&
    effortForRoute(model, "low")
    ? CHOSEN_EFFORTS
    : [];
}

/**
 * Effort of a chat request. It depends on the model and the output cap, never
 * on the route: the same model must think the same way on every host.
 */
export function chatReasoningEffort(
  route: EffortRoute & Pick<ChatModelOption, "id">,
  request: {
    maxOutputTokens: number | undefined;
    interactive: boolean;
    /** What the person asked for goes before the model's default. */
    chosen?: ReasoningEffort | undefined;
  },
): ReturnType<typeof effortForRoute> {
  if (request.chosen) {
    return effortForRoute(route, request.chosen);
  }
  const { maxOutputTokens, interactive } = request;
  const tight =
    maxOutputTokens !== undefined && maxOutputTokens <= TIGHT_OUTPUT_TOKENS;
  const effort = ((): ReasoningEffort | null => {
    switch (route.id) {
      case ChatModelId.GLM_5_3_UNCENSORED:
        // GLM defaults to max effort. Production length finishes contained
        // reasoning but no answer: use its balanced mode, and low when a small
        // context room or requested limit would otherwise be spent entirely on
        // hidden reasoning. Credits never make the output limit small.
        return tight ? "low" : "high";
      case ChatModelId.GLM_5_3_FLASH_UNCENSORED:
        // Flash defaults to max effort too. High in interactive chat reduces
        // the time it spends reasoning before it answers.
        return interactive ? (tight ? "low" : "high") : null;
      case ChatModelId.SUBQ_SAVANT_1_5:
        // Savant defaults to high and shares its output allowance between
        // reasoning and the answer. In HKT1MFg07Ek0EjzT all 32,768 tokens
        // were reasoning. Use its supported medium effort in chat.
        return interactive ? (tight ? "low" : "medium") : null;
      case ChatModelId.GEMINI_4_NEON:
      case ChatModelId.KIMI_K3:
        // A small output room is consumed entirely by hidden reasoning:
        // finishReason "length" and 0 answer chars.
        return tight ? "low" : null;
      case ChatModelId.CLAUDE_OPUS_5_5:
      case ChatModelId.CLAUDE_SONNET_5_5:
      case ChatModelId.CLAUDE_OPUS_5_6:
      case ChatModelId.CLAUDE_SONNET_5_6:
        return claudeReasoningEffort(maxOutputTokens);
      default:
        return null;
    }
  })();
  return effortForRoute(route, effort);
}

/** Models whose concise effort is not the low one, as text: vision models too. */
const CONCISE_EFFORT: ReadonlyMap<string, ReasoningEffort> = new Map<
  string,
  ReasoningEffort
>([
  // Not marked as a reasoning model, yet it reasons at maximum effort unless
  // told otherwise; high is its balanced mode.
  [ChatModelId.GLM_5_3_FLASH_UNCENSORED, "high"],
  // Reasons by default and spent the whole summary allowance on it (prod
  // 7LLMPn_bDZb0NE1W: 6,383 reasoning tokens). It can be switched off.
  [ChatModelId.QWEN4_UNCENSORED_TEE, "none"],
]);

/**
 * Effort of a call that restates its input: a conversation summary or an
 * image description. It needs concise recall, not open-ended reasoning, and
 * like chat it depends on the model, never on the host. At their default
 * effort models wrote no summary (prod VHtlrzN8MNcOaTQf: all 16,384 output
 * tokens were reasoning) and kept the reader waiting for a picture (prod
 * 2026-12-24..26: 1,414 to 7,694 reasoning tokens, 20 to 100 s per image).
 */
export function conciseReasoningEffort(
  route: EffortRoute & Pick<ModelOptionBase, "id" | "utilities">,
): ReturnType<typeof effortForRoute> {
  const effort =
    CONCISE_EFFORT.get(route.id) ??
    (route.utilities.includes(ModelUtility.REASONING) ? "low" : null);
  return effortForRoute(route, effort);
}

/** Models whose summary effort differs from their image description effort. */
const SUMMARY_EFFORT: ReadonlyMap<string, ReasoningEffort> = new Map<
  string,
  ReasoningEffort
>([
  // Not marked as a reasoning model, yet it thinks by default, for up to 148 s
  // before the first word. Low was no shorter. Three 26K-token chats,
  // 2026-12-27: without thinking all 48 facts were kept, in 8 to 12 s each.
  // Its image descriptions got worse without thinking and keep the default.
  [ChatModelId.QWEN_3_8_FLASH, "none"],
  // Low does not bound its thinking: 16 of 81 summaries in five days took more
  // than twice the tokens of their text, and one thought for 180 s before the
  // first word (prod 4yvTXcXhVdcLoJdg). Without thinking all 48 facts of three
  // chats were kept, 2027-01-01.
  [ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED, "none"],
]);

/** Effort of a conversation summary. */
export function summaryReasoningEffort(
  route: Parameters<typeof conciseReasoningEffort>[0],
): ReturnType<typeof effortForRoute> {
  const effort = SUMMARY_EFFORT.get(route.id);
  return effort ? effortForRoute(route, effort) : conciseReasoningEffort(route);
}
