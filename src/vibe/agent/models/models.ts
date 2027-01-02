import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";

import { roundPrice, toLedgerCredits } from "@/credits/precision";
import {
  CREDIT_VALUE_USD,
  FREE_TIER_OPENROUTER_MARKUP_PERCENTAGE,
  FREE_TIER_STANDARD_MARKUP_PERCENTAGE,
  OPENROUTER_MARKUP_PERCENTAGE,
  STANDARD_MARKUP_PERCENTAGE,
} from "@/products/constants";

import type { ChatModelId, ChatModelOption } from "../ai-stream/models";
import { OPENUNCENSORED_SETTLEMENT_MULTIPLIER } from "../ai-stream/providers/openuncensored/openuncensored-pricing";
import type {
  AudioVisionModelId,
  ImageVisionModelId,
  VideoVisionModelId,
} from "../ai-stream/vision-models";
import type { AgentEnvAvailability } from "../availability/env-availability";
import {
  endedProviderRoute,
  isRouteProviderPaused,
} from "../availability/route-availability";
import type { AgentTranslationKey } from "../i18n";
import type {
  ImageGenModelId,
  ImageGenModelOption,
} from "../media/image-generation/models";
import type {
  MusicGenModelId,
  MusicGenModelOption,
} from "../media/music-generation/models";
import type {
  SttModelId,
  SttModelOption,
} from "../media/speech-to-text/models";
import type {
  TtsModelId,
  TtsModelOption,
} from "../media/text-to-speech/models";
import type {
  VideoGenModelId,
  VideoGenModelOption,
} from "../media/video-generation/models";
import {
  ContentLevelDB,
  type ContentLevelValue,
  IntelligenceLevelDB,
  type IntelligenceLevelValue,
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
  PriceLevel,
  PriceLevelDB,
} from "../skills/enum";
import { isModelApproved } from "./access/rules";
import type { CommercialUseInfo } from "./commercial-use/enum";
import { type Modality, ModelUtility, type ModelUtilityValue } from "./enum";
import { activeTokenRates, type TokenTariff } from "./pricing/token-tariffs";

// ============================================
// CORE TYPES AND INTERFACES
// ============================================

/**
 * Model Features - Binary capabilities (slimmed down; modality handled via inputs/outputs)
 */
export interface ModelFeatures {
  streaming: boolean;
  toolCalling: boolean;
  /** When false, temperature must not be sent (e.g. gpt-5-image via OpenRouter rejects it) */
  supportsTemperature?: boolean;
  /**
   * The vendor's published sampling for chat (model card or the official
   * generation_config), or the page that shows there is none to send. Every
   * chat model has one (models-sampling.test.ts).
   * Sent on every route. Some hosts list neither parameter as supported and
   * then sample with their own setting. An API caller's own values are used
   * instead of these.
   */
  sampling?: ModelSampling | NoSampling;
  /**
   * The model's chat template keeps the thinking of earlier turns unless told
   * otherwise, and its card says chat should not (GLM 5.3:
   * `clear_thinking=true`). The history leaves it out then, which gives the
   * same prompt on every host, also those that ignore template options.
   */
  dropsEarlierThinking?: boolean;
  /**
   * The model's chat format ends the turn with the visible answer: no tool
   * call can follow it in the same response. Asked for one, the model writes
   * the call into the answer as text (gpt-oss: calls go to its commentary
   * channel, the answer to its final channel, and generation stops there:
   * https://developers.openai.com/cookbook/articles/openai-harmony).
   */
  answerEndsTurn?: boolean;
}

export interface ModelSampling {
  temperature: number;
  topP?: number;
  /** The vendor's page that names these values, and the day it was read. */
  source: string;
  checked: string;
}

/**
 * A looked-up model without values to send. `notAccepted`: the vendor or the
 * only host rejects or ignores them, so chat sends none. `notPublished`: the
 * vendor names none, so chat keeps the loop's own temperature.
 */
export interface NoSampling {
  noValue: "notAccepted" | "notPublished";
  source: string;
  checked: string;
}

/**
 * Published chat sampling per model family, each from the vendor's model card
 * or generation_config.json. Abliterated and fine-tuned models keep the values
 * of the weights they were made from unless their own card names others.
 */
/** zai-org GLM 4.7, 5, 5.1, 5.2, 5.3 and 5.4. */
export const GLM_5_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source:
    "https://huggingface.co/zai-org/GLM-5.3/blob/main/generation_config.json",
  checked: "2026-12-26",
};
/** zai-org/GLM-4.6: temperature 1.0, top_p only for coding evaluations. */
export const GLM_4_6_SAMPLING: ModelSampling = {
  temperature: 1,
  source: "https://huggingface.co/zai-org/GLM-4.6",
  checked: "2026-12-26",
};
/** XiaomiMiMo MiMo-V2.5 and V2.5-Pro cards; V2.6 lists the same on OpenRouter. */
export const MIMO_V2_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source: "https://huggingface.co/XiaomiMiMo/MiMo-V2.5",
  checked: "2026-12-26",
};
/** deepseek-ai DeepSeek-V4-Pro, V4-Flash, V4.1-Flash 1017 and 1214. */
export const DEEPSEEK_V4_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 1,
  source: "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash-1214",
  checked: "2026-12-26",
};
/** deepseek-ai/DeepSeek-V3.2. */
export const DEEPSEEK_V3_2_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source: "https://huggingface.co/deepseek-ai/DeepSeek-V3.2",
  checked: "2026-12-26",
};
/** deepseek-ai DeepSeek-V3.1, R1-0528 and the R1 distills. */
export const DEEPSEEK_R1_SAMPLING: ModelSampling = {
  temperature: 0.6,
  topP: 0.95,
  source:
    "https://huggingface.co/deepseek-ai/DeepSeek-R1-0528/blob/main/generation_config.json",
  checked: "2026-12-26",
};
/** moonshotai Kimi-K2.5, K2.6, K3 and K3.1-Pro in thinking mode. */
export const KIMI_K3_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source: "https://huggingface.co/moonshotai/Kimi-K3.1-Pro",
  checked: "2026-12-26",
};
/** moonshotai/Kimi-K2-Instruct-0905. */
export const KIMI_K2_SAMPLING: ModelSampling = {
  temperature: 0.6,
  source: "https://huggingface.co/moonshotai/Kimi-K2-Instruct-0905",
  checked: "2026-12-26",
};
/** moonshotai/Kimi-K2-Thinking. */
export const KIMI_K2_THINKING_SAMPLING: ModelSampling = {
  temperature: 1,
  source: "https://huggingface.co/moonshotai/Kimi-K2-Thinking",
  checked: "2026-12-26",
};
/** Qwen 3.8 and Qwen 4 open weights in thinking mode (their default). */
export const QWEN_4_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source: "https://huggingface.co/Qwen/Qwen4-35B-A3B",
  checked: "2026-12-26",
};
/** Qwen2.5-7B-Instruct and Qwen3-235B-A22B-Instruct-2507 (no thinking). */
export const QWEN_INSTRUCT_SAMPLING: ModelSampling = {
  temperature: 0.7,
  topP: 0.8,
  source: "https://huggingface.co/Qwen/Qwen3-235B-A22B-Instruct-2507",
  checked: "2026-12-26",
};
/** MiniMaxAI MiniMax-M2.7, M3 and M3.1-Flash. */
export const MINIMAX_M3_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source: "https://huggingface.co/MiniMaxAI/MiniMax-M3",
  checked: "2026-12-26",
};
/** google gemma-4 instruction models. */
export const GEMMA_4_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source: "https://huggingface.co/google/gemma-4-31B-it",
  checked: "2026-12-26",
};
/** meta Muse Glimmer (defaults its OpenRouter listing publishes). */
export const MUSE_GLIMMER_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source: "https://openrouter.ai/meta/muse-glimmer-1.5",
  checked: "2026-12-26",
};
/** tencent Hy4 and Hy4-Flash. */
export const HY_4_SAMPLING: ModelSampling = {
  temperature: 0.9,
  topP: 1,
  source: "https://huggingface.co/tencent/Hy4",
  checked: "2026-12-26",
};
/** NousResearch/Hermes-4-405B. */
export const HERMES_4_SAMPLING: ModelSampling = {
  temperature: 0.6,
  topP: 0.95,
  source: "https://huggingface.co/NousResearch/Hermes-4-405B",
  checked: "2026-12-26",
};
/** PrimeIntellect/INTELLECT-4. */
export const INTELLECT_4_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source: "https://huggingface.co/PrimeIntellect/INTELLECT-4",
  checked: "2026-12-26",
};
/** inclusionAI/Ling-3.2-Flash. */
export const LING_3_2_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source: "https://huggingface.co/inclusionAI/Ling-3.2-Flash",
  checked: "2026-12-26",
};
/**
 * Venice Uncensored 1.2: card and generation_config.json both say 0.15, no
 * top_p. Venice names this card as the source and publishes no host default.
 */
export const VENICE_UNCENSORED_SAMPLING: ModelSampling = {
  temperature: 0.15,
  source:
    "https://huggingface.co/cognitivecomputations/Dolphin-Mistral-24B-Venice-Edition",
  checked: "2026-12-26",
};
/** OBLITERATUS/Kimi-K3.1-Pro-OBLITERATED names its own values. */
export const DEEPSEEK_1214_OBLITERATUS_SAMPLING: ModelSampling = {
  temperature: 0.6,
  topP: 0.95,
  source:
    "https://huggingface.co/OBLITERATUS/DeepSeek-V4.1-Flash-1214-OBLITERATED",
  checked: "2026-12-31",
};
export const KIMI_K3_1_OBLITERATUS_SAMPLING: ModelSampling = {
  temperature: 0.95,
  topP: 0.95,
  source: "https://huggingface.co/OBLITERATUS/Kimi-K3.1-Pro-OBLITERATED",
  checked: "2026-12-26",
};

/** Every Grok text model: xAI asks for these values on every request. */
export const GROK_SAMPLING: ModelSampling = {
  temperature: 0.7,
  topP: 0.95,
  source: "https://docs.x.ai/developers/model-capabilities/text/best-practices",
  checked: "2026-12-26",
};
/** Gemini 2.5: Google's defaults. */
export const GEMINI_2_5_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source:
    "https://cloud.google.com/vertex-ai/generative-ai/docs/models/gemini/2-5-pro",
  checked: "2026-12-26",
};
/** Gemini 3 and 3.1: Google's defaults. It warns that a temperature below 1.0 can cause looping. */
export const GEMINI_3_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source:
    "https://cloud.google.com/vertex-ai/generative-ai/docs/start/get-started-with-gemini-3",
  checked: "2026-12-26",
};
/** Gemini 3.5 and newer, all Gemini 4: "Remove these parameters from all requests". */
export const GEMINI_NO_SAMPLING: NoSampling = {
  noValue: "notAccepted",
  source: "https://aistudio.google.com/docs/whats-new-gemini-3.6",
  checked: "2026-12-26",
};
/** Nano Banana 2.1 returns an error for temperature and top_p. */
export const GEMINI_IMAGE_NO_SAMPLING: NoSampling = {
  noValue: "notAccepted",
  source:
    "https://cloud.google.com/vertex-ai/generative-ai/docs/models/gemini/nano-banana-2-1",
  checked: "2026-12-26",
};
/** Claude 4.5 and 4.6: temperature 1 is valid with and without thinking. Both parameters together are an error. */
export const CLAUDE_4_5_SAMPLING: ModelSampling = {
  temperature: 1,
  source:
    "https://platform.claude.com/docs/en/build-with-claude/thinking/reference/configuration",
  checked: "2026-12-26",
};
/** Claude 4.7 and newer: any custom value is an error, newer API versions reject the fields. */
export const CLAUDE_NO_SAMPLING: NoSampling = {
  noValue: "notAccepted",
  source:
    "https://platform.claude.com/docs/en/build-with-claude/thinking/reference/configuration",
  checked: "2026-12-26",
};
/** GPT-5 to GPT-5.4: only accepted with reasoning effort none, and our hosts list neither parameter. */
export const GPT_5_NO_SAMPLING: NoSampling = {
  noValue: "notAccepted",
  source:
    "https://developers.openai.com/api/docs/guides/latest-model?model=gpt-5.4",
  checked: "2026-12-26",
};
/** GPT-6.2 Astra and Sol: "omit temperature, top_p". */
export const GPT_6_2_NO_SAMPLING: NoSampling = {
  noValue: "notAccepted",
  source:
    "https://developers.openai.com/api/docs/guides/latest-model?model=gpt-6.2-astra",
  checked: "2026-12-26",
};
/** GPT-5.3, 5.5, 5.6, 6, 6.1 and 6.3: OpenAI's guide has no line per model; the host listings accept neither parameter. */
export const GPT_NO_SAMPLING: NoSampling = {
  noValue: "notAccepted",
  source: "https://openrouter.ai/api/v1/models",
  checked: "2026-12-26",
};
/** gpt-oss-120b: card and generation_config name no values. */
export const GPT_OSS_NO_SAMPLING: NoSampling = {
  noValue: "notPublished",
  source: "https://huggingface.co/openai/gpt-oss-120b",
  checked: "2026-12-26",
};
/** GLM models with a silent card: Z.ai's API uses 1.0 "for all models". */
export const GLM_API_SAMPLING: ModelSampling = {
  temperature: 1,
  source: "https://docs.z.ai/api-reference/llm/chat-completion",
  checked: "2026-12-26",
};
/** qwen3.8-max, qwen3.8-flash and qwen4-max on Alibaba's API, thinking mode. */
export const QWEN_API_THINKING_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source:
    "https://www.alibabacloud.com/help/en/model-studio/qwen-api-via-openai-chat-completions",
  checked: "2026-12-26",
};
/** Qwen 3.6 and 3.7 on Alibaba's API, thinking mode. */
export const QWEN_3_7_THINKING_SAMPLING: ModelSampling = {
  temperature: 0.6,
  topP: 0.95,
  source:
    "https://www.alibabacloud.com/help/en/model-studio/qwen-api-via-openai-chat-completions",
  checked: "2026-12-26",
};
/** qwen-flash on Alibaba's API, without thinking (its default). */
export const QWEN_FLASH_SAMPLING: ModelSampling = {
  temperature: 0.7,
  topP: 0.8,
  source:
    "https://www.alibabacloud.com/help/en/model-studio/qwen-api-via-openai-chat-completions",
  checked: "2026-12-26",
};
/** Qwen3.5-9B, thinking mode for general tasks. */
export const QWEN_3_5_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source: "https://huggingface.co/Qwen/Qwen3.5-9B",
  checked: "2026-12-26",
};
/** MiniMax M4: fixed at these values on MiniMax's own API. */
export const MINIMAX_M4_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source: "https://platform.minimax.io/docs/guides/text-models-matrix",
  checked: "2026-12-26",
};
/** Mistral Medium 3.5 with reasoning. */
export const MISTRAL_MEDIUM_3_5_SAMPLING: ModelSampling = {
  temperature: 0.7,
  topP: 0.95,
  source: "https://huggingface.co/mistralai/Mistral-Medium-3.5-128B",
  checked: "2026-12-26",
};
/** Mistral Large 4. */
export const MISTRAL_LARGE_4_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source: "https://huggingface.co/mistralai/Mistral-Large-4-1T-A52B",
  checked: "2026-12-26",
};
/** Mistral 5 Flash and Nano; the card also names min_p 0.005, which the shared client cannot send. */
export const MISTRAL_5_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 1,
  source: "https://huggingface.co/mistralai/NemoChonk-Flash-422B-A24B-Preview",
  checked: "2026-12-26",
};
/** Mistral Nemo Instruct 2407 publishes a temperature and no top-p. */
export const MISTRAL_NEMO_SAMPLING: ModelSampling = {
  temperature: 0.3,
  source: "https://huggingface.co/mistralai/Mistral-Nemo-Instruct-2407",
  checked: "2026-12-27",
};
/** Amazon Ergo; the uncensored edit keeps the values. */
export const ERGO_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.99,
  source: "https://huggingface.co/Amazon-FMR/Ergo",
  checked: "2026-12-26",
};
/** Inkling 2 Mini generation_config, kept by its edits. */
export const INKLING_2_MINI_SAMPLING: ModelSampling = {
  temperature: 1,
  source:
    "https://huggingface.co/thinkingmachines/Inkling-2-Mini/blob/main/generation_config.json",
  checked: "2026-12-26",
};
/** Inkling 2 Small: card and generation_config name no values. */
export const INKLING_2_SMALL_NO_SAMPLING: NoSampling = {
  noValue: "notPublished",
  source: "https://huggingface.co/thinkingmachines/Inkling-2-Small",
  checked: "2026-12-26",
};
/** Step 5, from the card of its preview; the final weights have no public card. */
export const STEP_5_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source: "https://huggingface.co/stepfun-ai/Step-5-Preview",
  checked: "2026-12-26",
};
/** Nex-IC. */
export const NEX_IC_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source: "https://huggingface.co/nex-agi/Nex-IC",
  checked: "2026-12-26",
};
/** Hydra 1 Flash generation_config. */
export const HYDRA_1_SAMPLING: ModelSampling = {
  temperature: 1,
  topP: 0.95,
  source:
    "https://huggingface.co/perplexity-ai/Hydra-1-Flash/blob/main/generation_config.json",
  checked: "2026-12-26",
};
/** Hemmingway 1.5: "runs at temperature 1.0", lower values hurt its writing. */
export const HEMMINGWAY_SAMPLING: ModelSampling = {
  temperature: 1,
  source: "https://hemmingway.io/docs",
  checked: "2026-12-26",
};
/** Muse Spark, Ember and Wonder: Meta's model pages name no values. */
export const MUSE_NO_SAMPLING: NoSampling = {
  noValue: "notPublished",
  source: "https://dev.meta.ai/docs/muse-spark",
  checked: "2026-12-26",
};
/** SubQ Savant 1.5: its only host does not accept temperature. */
export const SUBQ_NO_SAMPLING: NoSampling = {
  noValue: "notAccepted",
  source: "https://openrouter.ai/subquadratic/subq-savant-1.5",
  checked: "2026-12-26",
};
/** Venice Role Play: Venice lists no default and the weights' card is not public. */
export const VENICE_ROLEPLAY_NO_SAMPLING: NoSampling = {
  noValue: "notPublished",
  source: "https://api.venice.ai/api/v1/models?type=text",
  checked: "2026-12-26",
};
/** Abliteration.ai lists defaults for Arlen 1 only, not for these models. */
export const ABLITERATION_NO_SAMPLING: NoSampling = {
  noValue: "notPublished",
  source: "https://docs.abliteration.ai/compatibility-matrix",
  checked: "2026-12-26",
};
/** FreedomGPT Liberty: the API reference names no default. */
export const FREEDOMGPT_NO_SAMPLING: NoSampling = {
  noValue: "notPublished",
  source: "https://docs.freedomgpt.com/api-reference/endpoint/create",
  checked: "2026-12-26",
};
/** Gab AI Arya: no published values found. */
export const GAB_NO_SAMPLING: NoSampling = {
  noValue: "notPublished",
  source: "https://gab.ai/api",
  checked: "2026-12-26",
};
/** Synth 2.6 Flash R: NanoGPT, its only host, lists no default. */
export const SYNTH_NO_SAMPLING: NoSampling = {
  noValue: "notPublished",
  source: "https://nano-gpt.com/api/v1/models?detailed=true",
  checked: "2027-01-02",
};
/** UncensoredLM: no published values found. */
export const UNCENSORED_LM_NO_SAMPLING: NoSampling = {
  noValue: "notPublished",
  source: "https://uncensored.ai/docs",
  checked: "2026-12-26",
};

/**
 * Model type discriminant - determines which interface the UI renders
 * and which backend endpoint to route to.
 */
export type ModelType = "text" | "image" | "video" | "audio";

/** Union of all model ID enums. Only use where role is truly unknown (e.g. credits validator). */
export type AnyModelId =
  | ChatModelId
  | ImageGenModelId
  | MusicGenModelId
  | VideoGenModelId
  | TtsModelId
  | SttModelId
  | ImageVisionModelId
  | VideoVisionModelId
  | AudioVisionModelId;

/** Embedding models billed via OpenRouter's embeddings API (Cortex + /v1/embeddings). */
export type EmbeddingModelId =
  | "openai/text-embedding-3-small"
  | "openai/text-embedding-3-large"
  | "openai/text-embedding-ada-002"
  | "baai/bge-m3"
  | "qwen/qwen3-embedding-8b"
  | "qwen/qwen3-embedding-4b"
  | "google/gemini-embedding-001"
  | "mistralai/mistral-embed-2312"
  | "mistralai/codestral-embed-2505"
  | "mongodb/voyage-4"
  | "mongodb/voyage-code-4"
  | "intfloat/multilingual-e5-large";

// ============================================
// API PROVIDER
// ============================================

/**
 * API Provider enum - determines which API to use for the model
 */
export enum ApiProvider {
  OPENROUTER = "openrouter",
  CLAUDE_CODE = "claude-code",
  NATIVE_AGENT = "native-agent",
  GAB_AI = "gab-ai",
  FREEDOMGPT = "freedomgpt",
  UNCENSORED_AI = "uncensored-ai",
  VENICE_AI = "venice-ai",
  NANO_GPT = "nano-gpt",
  OPENUNCENSORED = "openuncensored",
  COMPUTE_CHEAP = "compute-cheap",
  OPENAI_IMAGES = "openai-images",
  REPLICATE = "replicate",
  FAL_AI = "fal-ai",
  OPENAI_TTS = "openai-tts",
  OPENAI_STT = "openai-stt",
  ELEVENLABS = "elevenlabs",
  DEEPGRAM = "deepgram",
  EDEN_AI_TTS = "eden-ai-tts",
  EDEN_AI_STT = "eden-ai-stt",
  MODELSLAB = "modelslab",
  AIMLAPI = "aimlapi",
  UNBOTTLED = "unbottled",
  /** A server the installation connected itself (models/access). */
  OWN_SERVER = "own-server",
}

/**
 * Per-provider settlement multipliers applied to listed tariff prices at
 * runtime before platform markup. Providers omitted here settle at 1x.
 */
export const PROVIDER_SETTLEMENT_FACTORS: Readonly<
  Partial<Record<ApiProvider, number>>
> = {
  [ApiProvider.OPENUNCENSORED]: OPENUNCENSORED_SETTLEMENT_MULTIPLIER,
};

/** Runtime settlement multiplier for a provider (1 when none applies). */
export function getProviderSettlementFactor(apiProvider: ApiProvider): number {
  return PROVIDER_SETTLEMENT_FACTORS[apiProvider] ?? 1;
}

/**
 * Providers that report the USD cost of a request on the response, and whose
 * requests are charged from that figure alone. Their settlement factor only
 * covers holds and answers that arrive without a cost, so it is no part of a
 * listed price: with it every listed rate read 20% above the charge.
 */
export const RECEIPT_SETTLED_PROVIDERS: ReadonlySet<ApiProvider> = new Set([
  ApiProvider.OPENUNCENSORED,
]);

/** Settlement multiplier in a price we show (1 when the receipt settles). */
export function getListedSettlementFactor(apiProvider: ApiProvider): number {
  return RECEIPT_SETTLED_PROVIDERS.has(apiProvider)
    ? 1
    : getProviderSettlementFactor(apiProvider);
}

/**
 * Cash cost per dollar of provider charge, applied to every price path of the
 * provider (tariffs, fixed media prices, reported costs). Providers omitted
 * here cost 1x. Evidence and the 30% net margin guard: provider-margin.ts.
 * - OpenRouter: funding fee on credit purchases (December 2026 receipts).
 * - Venice: wallet debit 1.0046x the recorded tariff cost, 2026-12-04 13:00
 *   to 12-05 21:00 UTC (after that, image rows lost their cost metadata).
 * - Uncensored.ai: usage counter 1.0095x (48 h from 2026-12-04 13:00 UTC)
 *   to 1.019x (5 days from 12-01 16:00 UTC) the recorded tariff cost.
 * - ModelsLab: none. Every job matched its listed price (provider-margin.ts).
 */
const FUNDING_FACTOR_ENTRIES: ReadonlyArray<readonly [ApiProvider, number]> = [
  [ApiProvider.OPENROUTER, 1.134],
  [ApiProvider.VENICE_AI, 1.005],
  [ApiProvider.UNCENSORED_AI, 1.02],
];

export const PROVIDER_FUNDING_FACTORS: ReadonlyMap<string, number> = new Map(
  FUNDING_FACTOR_ENTRIES,
);

export function getProviderFundingFactor(
  apiProvider: string | undefined,
): number {
  return apiProvider === undefined
    ? 1
    : (PROVIDER_FUNDING_FACTORS.get(apiProvider) ?? 1);
}

export function getProviderMarkupFactor(apiProvider?: string): number {
  // The installation's own cost: there is nobody to earn from.
  if (apiProvider === ApiProvider.OWN_SERVER) {
    return 1;
  }
  return (
    1 +
    (apiProvider === ApiProvider.OPENROUTER
      ? OPENROUTER_MARKUP_PERCENTAGE
      : STANDARD_MARKUP_PERCENTAGE)
  );
}

/**
 * Markup of single routes that differs from their provider's, keyed by
 * provider and providerModel prefix. The model changelog diffs it like a
 * list price.
 * - OpenRouter xAI Grok Imagine video: refusals are billed at provider cost
 *   (media-refusal.ts), so the OpenRouter failed-attempt buffer in
 *   OPENROUTER_MARKUP_PERCENTAGE is dropped for these routes (Max
 *   2026-12-18, Q88; buffer set on his Q28).
 */
export const ROUTE_MARKUP_PERCENTAGES: Readonly<
  Partial<Record<ApiProvider, Readonly<Record<string, number>>>>
> = {
  [ApiProvider.OPENROUTER]: {
    "x-ai/grok-imagine-video": STANDARD_MARKUP_PERCENTAGE,
  },
};

/** Markup factor of one route: its own override, else its provider's. */
export function getRouteMarkupFactor(route: {
  apiProvider?: ApiProvider;
  providerModel?: string;
}): number {
  const { apiProvider, providerModel } = route;
  const overrides =
    apiProvider === undefined
      ? undefined
      : ROUTE_MARKUP_PERCENTAGES[apiProvider];
  const key =
    overrides && providerModel
      ? Object.keys(overrides).find((prefix) =>
          providerModel.startsWith(prefix),
        )
      : undefined;
  const override = key === undefined ? undefined : overrides?.[key];
  return override === undefined
    ? getProviderMarkupFactor(apiProvider)
    : 1 + override;
}

/**
 * Free credits per paid-price credit (<= 1): the free tier keeps the
 * pre-ramp markup, so a charge drawn from free credits costs this share of
 * its listed credits. 1 while the paid markup equals the free markup.
 */
export function getFreeTierCreditRatio(apiProvider?: string): number {
  const free =
    1 +
    (apiProvider === ApiProvider.OPENROUTER
      ? FREE_TIER_OPENROUTER_MARKUP_PERCENTAGE
      : FREE_TIER_STANDARD_MARKUP_PERCENTAGE);
  return Math.min(1, free / getProviderMarkupFactor(apiProvider));
}

/**
 * Unsuccessful chat attempts that the provider bills and the delivered
 * response covers. Keyed by provider and providerModel prefix. The model
 * changelog diffs the affected rates like a list price.
 * - OpenRouter xAI Grok 4.7: Google billed unsuccessful attempts and
 *   the retry's serving host billed the successful attempt. On December 11
 *   and 12 UTC the provider charged 1.20x and 1.25x the cost of steps in the
 *   customer ledger. The 1.27 factor covers the measured attempts and
 *   maintains 30% net margin at the December 12 mix after funding.
 * - NanoGPT GPT-6.1 Terra: five billed content-filter attempts on Dec 25
 *   cost $0.038003 on top of $0.667198 of ledgered usage. On Dec 20,
 *   absorbed costs were $0.069795 on $0.686176 of ledgered usage. The
 *   1.15 factor covers that overhead at the observed credit funding mix.
 * - NanoGPT Claude Sonnet 5.5: on Dec 24, cancellation and an unledgered
 *   length finish cost $0.190470 against $1.047894 of paid delivery.
 *   The 1.12 factor covers both at the observed paid credit mix, even if
 *   the length finish still occurs. Compaction runs only when needed.
 *   Sonnet 5.6 starts with the same factor: same host, price and reasoning.
 * - Dec 19–26 UTC: NanoGPT billed $0.568137 on undelivered Neon calls
 *   beyond its unused summary, and $0.076790 on DealignAI Qwen failures
 *   and cancellations with generation receipts. OpenRouter billed
 *   $0.072405 on Qwen 3.8 Flash attempts with no matching debit. Venice
 *   reported $0.204155 across 11 unledgered Abliterated Large Flash calls.
 *   The factors cover these costs in proportion to paid delivered usage.
 */
export const PROVIDER_FAILED_JOB_FACTORS: Readonly<
  Partial<Record<ApiProvider, Readonly<Record<string, number>>>>
> = {
  [ApiProvider.OPENROUTER]: {
    "x-ai/grok-4.7": 1.27,
    "qwen/qwen3.8-flash": 1.15,
  },
  [ApiProvider.NANO_GPT]: {
    "anthropic/claude-sonnet-5.5": 1.12,
    "anthropic/claude-sonnet-5.6": 1.12,
    "dealignai/qwen4-35b-a3b-abliterated": 1.15,
    "google/gemini-4-neon": 1.15,
    "openai/gpt-6.1-terra": 1.15,
  },
  [ApiProvider.VENICE_AI]: {
    "abliteration-abliterated-model-large-flash-v2": 1.3,
  },
};

/** Failed-job cost factor of one route (1 when its failures are free). */
export function getRouteFailedJobFactor(route: {
  apiProvider?: ApiProvider;
  providerModel?: string;
}): number {
  const { apiProvider, providerModel } = route;
  if (apiProvider === undefined || !providerModel) {
    return 1;
  }
  const factors = PROVIDER_FAILED_JOB_FACTORS[apiProvider];
  if (factors === undefined) {
    return 1;
  }
  const key = Object.keys(factors).find((prefix) =>
    providerModel.startsWith(prefix),
  );
  return key === undefined ? 1 : (factors[key] ?? 1);
}

// eslint-disable-next-line i18next/no-literal-string -- API provider names are technical identifiers
export const apiProviderDisplayNames: Record<ApiProvider, string> = {
  [ApiProvider.OPENROUTER]: "OpenRouter",
  [ApiProvider.CLAUDE_CODE]: "Claude Code",
  [ApiProvider.NATIVE_AGENT]: "Native agent",
  [ApiProvider.GAB_AI]: "Gab AI",
  [ApiProvider.FREEDOMGPT]: "FreedomGPT",
  [ApiProvider.UNCENSORED_AI]: "Uncensored.ai",
  [ApiProvider.VENICE_AI]: "Venice.ai",
  [ApiProvider.NANO_GPT]: "NanoGPT",
  [ApiProvider.OPENUNCENSORED]: "OpenUncensored",
  [ApiProvider.COMPUTE_CHEAP]: "compute.cheap",
  [ApiProvider.OPENAI_IMAGES]: "OpenAI Images",
  [ApiProvider.REPLICATE]: "Replicate",
  [ApiProvider.FAL_AI]: "Fal.ai",
  [ApiProvider.OPENAI_TTS]: "OpenAI TTS",
  [ApiProvider.OPENAI_STT]: "OpenAI STT",
  [ApiProvider.ELEVENLABS]: "ElevenLabs",
  [ApiProvider.DEEPGRAM]: "Deepgram",
  [ApiProvider.EDEN_AI_TTS]: "Eden AI TTS",
  [ApiProvider.EDEN_AI_STT]: "Eden AI STT",
  [ApiProvider.MODELSLAB]: "ModelsLab",
  [ApiProvider.AIMLAPI]: "AI/ML API",
  [ApiProvider.UNBOTTLED]: "Unbottled AI",
  [ApiProvider.OWN_SERVER]: "Own server",
};

/**
 * Client view of the metered owner: a signed-in admin is never charged
 * credits locally (server side: usage-meter/policy.ts isOwnerMetered).
 */
export function isOwnerViewer(user: JwtPayloadType): boolean {
  return !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
}

/** Providers behind a subscription of the owner: a request costs nothing extra. */
export const SUBSCRIPTION_API_PROVIDERS = [
  ApiProvider.CLAUDE_CODE,
  ApiProvider.NATIVE_AGENT,
] as const;

/** Subscription names by native agent route prefix (`codex:gpt-...`). */
// eslint-disable-next-line i18next/no-literal-string -- product names
const NATIVE_SUBSCRIPTION_NAMES: Readonly<Record<string, string>> = {
  claude: "Claude",
  codex: "ChatGPT",
  agy: "Antigravity",
  "open-code": "OpenCode Go",
};

/**
 * The owner's own subscription behind a route (Claude Code, Codex,
 * Antigravity CLI logins), or null for routes billed per use. The owner runs
 * these at $0 cash and only spends subscription quota.
 */
export function ownerSubscriptionName(route: {
  apiProvider: ApiProvider;
  providerModel: string;
}): string | null {
  if (route.apiProvider === ApiProvider.CLAUDE_CODE) {
    return NATIVE_SUBSCRIPTION_NAMES["claude"] ?? null;
  }
  if (route.apiProvider !== ApiProvider.NATIVE_AGENT) {
    return null;
  }
  const prefix = route.providerModel.split(":")[0] ?? "";
  return (
    NATIVE_SUBSCRIPTION_NAMES[prefix] ??
    apiProviderDisplayNames[ApiProvider.NATIVE_AGENT]
  );
}

// ============================================
// PROVIDER CONFIG INTERFACES
// ============================================

/**
 * Provider-specific config for a model variant
 */
interface LongContextPricing {
  minPromptTokens: number;
  inputTokenCost: number;
  outputTokenCost: number;
  cacheReadTokenCost: number;
  cacheWriteTokenCost: number;
  cacheWrite1hTokenCost?: number;
}

export interface ModelProviderConfigTokenBased {
  longContextPricing?: LongContextPricing;
  pricingTiers?: readonly TokenTariff[];
  id: ChatModelId | ImageGenModelId | VideoGenModelId | MusicGenModelId;
  apiProvider: ApiProvider;
  providerModel: string;
  creditCost: typeof calculateCreditCost;
  inputTokenCost: number;
  outputTokenCost: number;
  cacheReadTokenCost?: number;
  cacheWriteTokenCost?: number;
  cacheWrite1hTokenCost?: number;
  /** USD per 1M IMAGE output tokens (image-output chat models). Unset = outputTokenCost. */
  imageOutputTokenCost?: number;
  /**
   * USD per 1M input tokens on the most expensive endpoint a router
   * (OpenRouter) may pick for this model. The listed inputTokenCost is the
   * cheapest endpoint; the pre-flight input-cost gate prices the prompt at
   * this. Unset = inputTokenCost.
   */
  maxInputTokenCost?: number;
  /**
   * What the price refresh lists for a route whose router picks the host.
   * Unset = the cheapest host that can serve a turn. "every-host" = the most
   * any serving host asks: the router moves between them within one model.
   */
  priceBasis?: "every-host";
  /**
   * Input modalities THIS route accepts, when narrower than the model's
   * `inputs` (an aggregator serving a text-only build of a vision model).
   * Unset = the model's `inputs`. A route that drops images must say so:
   * otherwise the vision bridge / gap fill sends it images it never sees and
   * it answers from the prompt alone.
   */
  inputs?: Modality[];
  /**
   * Longest output (reasoning included) THIS route lets one request write,
   * from the provider's own catalog (OpenRouter top_provider
   * max_completion_tokens, NanoGPT max_output_tokens, Venice
   * maxCompletionTokens). Sent as the request's output budget so the host
   * never applies a lower default. Unset = the model's maxOutputTokens.
   */
  maxOutputTokens?: number;
  /**
   * Context window THIS route accepts (input plus output budget), when the
   * provider's catalog lists less than the model's contextWindow (NanoGPT
   * context_length). The route's request clamps its output budget to it.
   * Prod 12-19 mYJvnoKM: a DeepSeek V4.1 Flash host on NanoGPT takes
   * 262,144 tokens while the model lists 1,000,000; a 148k compaction
   * prompt with a 128k output budget was refused as context_length_exceeded.
   */
  maxContextTokens?: number;
  /**
   * Whether THIS route takes tool definitions natively, from the provider's
   * own catalog (Venice capabilities.supportsFunctionCalling, written by the
   * price refresh). Unset = the provider's list does not say.
   */
  nativeTools?: boolean;
  /**
   * Most pictures THIS route takes in one request, from the provider's own
   * catalog (Venice capabilities.maxImages, written by the price refresh) or
   * from a rejection that named it. The whole chat counts.
   */
  maxImagesPerRequest?: number;
  /** Further media limits of THIS route no provider catalog lists. */
  mediaLimits?: RouteMediaLimits;
  /**
   * A decided route (latency or reliability evidence) that serves this model
   * before cheaper routes whenever it is configured; the cheaper ones stay
   * its failover. It is also the listed price, so the price a user sees is
   * the price the preferred route charges. Price order decides the rest.
   */
  preferred?: true;
  /**
   * A flat-rate plan route (Gab Plus: monthly credits that expire unused):
   * it serves this model first while its provider's plan quota is above the
   * reserve (providers/quota-routes.ts), and otherwise ranks by price like
   * any route, which keeps it the failover of the route it is priced as.
   * Never the listed price: list it at the price of the route it replaces,
   * so the user price does not change with the plan's balance.
   */
  quotaFirst?: true;
  adminOnly?: boolean;
  creditCostPerImage?: never;
  creditCostPerSecond?: never;
  creditCostPerClip?: never;
  creditCostPerCharacter?: never;
  defaultDurationSeconds?: never;
}
/** What one request to a route may carry. Unset = no limit known. */
export interface RouteMediaLimits {
  /** Pictures, uploads and tool results together, from the whole chat. */
  images?: number;
  /** Pictures in a request that also carries a video. */
  imagesWithVideo?: number;
  videos?: number;
  /** Base64 characters of all inline media, below the host's body limit. */
  inlineChars?: number;
}

/**
 * Limits that hold for every model of a provider. A route's own
 * `mediaLimits` and `maxImagesPerRequest` win.
 *
 * NanoGPT: a third video gets 400 `video_attachment_limit_exceeded` (prod
 * 2026-12-14); request bodies end at 32 MiB (docs, read 2026-12-27), the rest
 * is room for the text. Pictures vary by route there.
 * Venice: 3 videos (docs, read 2026-12-27). Pictures come from its model list.
 * AI/ML API: 413 for a 27 MB body (prod), no limit documented.
 * Gab AI: 413 `request_too_large` above 32 MB (prod 2027-01-02, 92 pictures).
 */
export const PROVIDER_MEDIA_LIMITS: Readonly<
  Partial<Record<ApiProvider, RouteMediaLimits>>
> = {
  [ApiProvider.NANO_GPT]: { videos: 2, inlineChars: 28_000_000 },
  [ApiProvider.VENICE_AI]: { videos: 3 },
  [ApiProvider.AIMLAPI]: { inlineChars: 16_000_000 },
  [ApiProvider.GAB_AI]: { inlineChars: 28_000_000 },
};

export interface ModelProviderConfigCreditBased {
  id: ChatModelId | ImageGenModelId | VideoGenModelId | MusicGenModelId;
  apiProvider: ApiProvider;
  providerModel: string;
  creditCost: number;
  /** See ModelProviderConfigTokenBased.maxOutputTokens. */
  maxOutputTokens?: number;
  inputTokenCost?: never;
  outputTokenCost?: never;
  adminOnly?: boolean;
  creditCostPerImage?: never;
  creditCostPerSecond?: never;
  creditCostPerClip?: never;
  creditCostPerCharacter?: never;
  defaultDurationSeconds?: never;
}
/**
 * What a route accepts as a reference image, from the provider's docs.
 * Aspect ratio is width / height; omitted bounds are not checked.
 */
export interface ReferenceImageLimits {
  minAspectRatio: number;
  maxAspectRatio: number;
  /** Each side must be at least this many pixels. */
  minSidePx?: number;
  /** width × height bounds. */
  minPixels?: number;
  maxPixels?: number;
  /** Where the numbers come from (docs page + date). */
  source: string;
}

/**
 * Provider credits a route bills per megapixel (1024x1024, rounded up, at most
 * four) on top of creditCostPerImage, which covers the first one it renders. An
 * edit renders at the size of its reference and also bills that reference.
 */
export interface MegapixelPricing {
  extraOutput: number;
  reference: number;
}

export interface ModelProviderConfigImageBased {
  id: ImageGenModelId;
  apiProvider: ApiProvider;
  providerModel: string;
  /** Fixed credits per generated image (base price) */
  creditCostPerImage: number;
  /** Additional provider credits for the single input image. */
  creditCostPerReferenceImage?: number;
  megapixelPricing?: MegapixelPricing;
  /** The id this host takes for edits, where it differs from the create id. */
  editProviderModel?: string;
  /** Which image sizes this model supports (empty = no size option; undefined = all sizes) */
  supportedSizes?: readonly string[];
  /** Which quality options this model supports (empty/undefined = no quality option) */
  supportedQualities?: readonly string[];
  /** Override creditCostPerImage per size (key = ImageSize value) */
  pricingBySize?: Partial<Record<string, number>>;
  /** Override creditCostPerImage per quality (key = ImageQuality value) */
  pricingByQuality?: Partial<Record<string, number>>;
  /** Override creditCostPerImage per resolution (key = resolution string e.g. "1024px") */
  pricingByResolution?: Partial<Record<string, number>>;
  /** Which resolution options this model supports (e.g. ["1024px", "2048px"]) */
  supportedResolutions?: readonly string[];
  /** Which aspect ratios this model supports (e.g. ["16:9", "9:16", "1:1"]) */
  supportedAspectRatios?: readonly string[];
  /**
   * Edits always take the reference image's shape. A requested ratio is not
   * sent (Venice Qwen Edit answered one with a solid black square).
   */
  editKeepsReferenceAspectRatio?: true;
  /** Ratios the route accepts for an edit, where they differ from generation */
  editAspectRatios?: readonly string[];
  /**
   * Documented limits for a reference image on this route (shape, side,
   * pixel count), checked on the reference bytes before the paid call.
   */
  referenceImageLimits?: ReferenceImageLimits;
  creditCost?: never;
  inputTokenCost?: never;
  outputTokenCost?: never;
  adminOnly?: boolean;
  creditCostPerSecond?: never;
  creditCostPerClip?: never;
  creditCostPerCharacter?: never;
  defaultDurationSeconds?: never;
}
export interface ModelProviderConfigVideoBased {
  id: VideoGenModelId;
  apiProvider: ApiProvider;
  providerModel: string;
  /** Credits per second of generated video (base/lowest resolution price) */
  creditCostPerSecond: number;
  /** Default duration for upfront balance check */
  defaultDurationSeconds: number;
  /** Which duration options this model supports (undefined = all) */
  supportedDurations?: readonly string[];
  /** Maximum duration in seconds this model supports */
  maxDurationSeconds?: number;
  /** Minimum duration in seconds this model supports */
  minDurationSeconds?: number;
  /** Which resolution options this model supports (e.g. ["720p","1080p"]) */
  supportedResolutions?: readonly string[];
  /** The size a call that names none gets; without it the provider's own. */
  defaultResolution?: string;
  /** Which aspect ratios this model supports (e.g. ["16:9","9:16"]) */
  supportedAspectRatios?: readonly string[];
  /** Override creditCostPerSecond per resolution (e.g. { "1080p": 15 }) */
  pricingByResolution?: Partial<Record<string, number>>;
  /** Which frame image types are supported: "first_frame", "last_frame" */
  supportedFrameImages?: readonly string[];
  /**
   * false: the route takes images only as the frames in supportedFrameImages
   * and rejects a guiding reference image (OpenRouter Grok Imagine Video 1.5
   * Lite answered 400 to every reference, prod 2026-12-17).
   */
  referenceImages?: false;
  /** Image-to-video only: the route animates a first frame and fails without one */
  requiresFrameImage?: boolean;
  /** Whether this provider endpoint generates audio alongside video */
  generateAudio?: boolean;
  /** Exact pixel dimensions supported (e.g. ["1280x720", "1920x1080"]) */
  supportedSizes?: readonly string[];
  /** Extra parameters this model's provider accepts (e.g. ["negative_prompt", "cfg_scale"]) */
  allowedPassthroughParameters?: readonly string[];
  /** Existing media this route edits (e.g. ModelsLab init_video / init_audio); shown as model inputs */
  sourceMedia?: readonly Extract<Modality, "video" | "audio">[];
  creditCost?: never;
  inputTokenCost?: never;
  outputTokenCost?: never;
  adminOnly?: boolean;
  creditCostPerImage?: never;
  creditCostPerClip?: never;
  creditCostPerCharacter?: never;
}
export interface ModelProviderConfigAudioBased {
  id: MusicGenModelId;
  apiProvider: ApiProvider;
  providerModel: string;
  /** Fixed credits per generated audio clip */
  creditCostPerClip: number;
  /** Default duration in seconds for upfront balance check */
  defaultDurationSeconds: number;
  /** Which duration options this model supports (undefined = all) */
  supportedDurations?: readonly string[];
  /** Minimum duration in seconds this model supports (e.g. 30 for ModelsLab) */
  minDurationSeconds?: number;
  creditCost?: never;
  inputTokenCost?: never;
  outputTokenCost?: never;
  adminOnly?: boolean;
  creditCostPerImage?: never;
  creditCostPerSecond?: never;
  creditCostPerCharacter?: never;
}
export interface ModelProviderConfigTtsBased {
  id: TtsModelId;
  apiProvider: ApiProvider;
  providerModel: string;
  creditCostPerCharacter: number;
  adminOnly?: boolean;
  creditCost?: never;
  inputTokenCost?: never;
  outputTokenCost?: never;
  creditCostPerImage?: never;
  creditCostPerSecond?: never;
  creditCostPerClip?: never;
  defaultDurationSeconds?: never;
}
export interface ModelProviderConfigSttBased {
  id: SttModelId;
  apiProvider: ApiProvider;
  providerModel: string;
  creditCostPerSecond: number;
  /**
   * The least the provider bills one request (one chunk), in provider credits
   * before markup, when it charges a floor above the duration rate.
   */
  minimumCreditsPerRequest?: number;
  /** The listed duration rate cannot reliably predict the displayed charge. */
  variablePrice?: true;
  roundUpAudioSeconds?: boolean;
  adminOnly?: boolean;
  creditCost?: never;
  inputTokenCost?: never;
  outputTokenCost?: never;
  creditCostPerImage?: never;
  creditCostPerClip?: never;
  creditCostPerCharacter?: never;
  defaultDurationSeconds?: never;
}
export type ModelProviderConfig =
  | ModelProviderConfigTokenBased
  | ModelProviderConfigCreditBased
  | ModelProviderConfigImageBased
  | ModelProviderConfigVideoBased
  | ModelProviderConfigAudioBased
  | ModelProviderConfigTtsBased
  | ModelProviderConfigSttBased;

/**
 * Optional voice metadata for TTS models
 */
export interface TtsVoiceMeta {
  gender?: "male" | "female" | "neutral";
  preview?: string;
  language?: string;
  style?: string;
}

export type UncensoredModelMethod =
  | "abliterated"
  | "fineTuned"
  | "ownWorldview";

/**
 * Model definition - canonical source of truth for each conceptual model.
 * Provider-specific details (id, apiProvider, costs) live in `providers`.
 */
export interface ModelDefinition {
  /** Canonical model ID when this entry is a route or preset for another model. */
  catalogModelId?: string;
  name: string;
  by: ModelProviderId;
  description: AgentTranslationKey;
  parameterCount: number | undefined;
  contextWindow: number;
  /** Source for context window updates when the primary route has a different limit. */
  contextWindowProvider?: ApiProvider;
  /**
   * Longest output the model itself writes in one request, for routes whose
   * provider publishes no limit (OpenUncensored, direct hosts).
   * A route's own maxOutputTokens wins.
   */
  maxOutputTokens?: number;
  icon: IconKey;
  providers: ModelProviderConfig[];
  utilities: (typeof ModelUtilityValue)[];
  supportsTools: boolean;
  intelligence: typeof IntelligenceLevelValue;
  content: typeof ContentLevelValue;
  /** Documented method for an uncensored model. Omit when the method is unconfirmed. */
  uncensoredMethod?: UncensoredModelMethod;
  features: ModelFeatures;
  weaknesses?: (typeof ModelUtilityValue)[];
  /** Native input modalities this model accepts */
  inputs: Modality[];
  /** Native output modalities this model produces */
  outputs: Modality[];
  /** Optional voice metadata for TTS models */
  voiceMeta?: TtsVoiceMeta;
  /** Commercial use of outputs (media models). Descriptive, never a gate. */
  commercialUse?: CommercialUseInfo;
  /**
   * Set to false by the price updater when no price can be fetched.
   * Disabled models are excluded from option indexes unless enabledWithoutPrice is true.
   */
  enabled?: boolean;
  /**
   * When true, always included in model options even if price data is unavailable.
   */
  enabledWithoutPrice?: boolean;
  /**
   * Why a legacy model left the catalog, when we know it. The public model
   * changelog shows it next to the retirement entry.
   */
  retirement?: ModelRetirement;
}

/** Recorded reasons a model was retired (model changelog keys). */
export type ModelRetirementReason = "providerRetired" | "freeOfferEnded";

export interface ModelRetirement {
  reason: ModelRetirementReason;
  /** YYYY-MM-DD the reason was verified against the provider. */
  checkedOn: string;
}

// ============================================
// MODEL OPTION INTERFACES
// ============================================

/**
 * Configuration interface for AI model options.
 * Contains all necessary information for model selection and API integration.
 * Derived from ModelDefinition + ModelProviderConfig for backward compat.
 */
export interface ModelOptionBase extends CreditCostInput {
  /** Unique identifier for the model */
  id: string;
  /** Human-readable display name */
  name: string;
  /** AI provider company name */
  provider: ModelProviderId;
  /** API provider to use for requests */
  apiProvider: ApiProvider;
  /** Brief description of model capabilities */
  description: AgentTranslationKey;
  /** Number of parameters in billions */
  parameterCount: number | undefined;
  /** Maximum context window size in tokens */
  contextWindow: number;
  /**
   * Longest output this route writes in one request (route value, else the
   * model's). Unset = unknown: the request carries no output budget.
   */
  maxOutputTokens?: number;
  /** Pictures and videos one request to this route may carry. */
  mediaLimits?: RouteMediaLimits;
  /** Icon key from ICON_REGISTRY for UI display */
  icon: IconKey;
  /** Provider-specific model identifier */
  providerModel: string;

  /** Utility categories this model belongs to (strengths) */
  utilities: (typeof ModelUtilityValue)[];
  /** Whether this model supports tool/function calling (for search, etc.) */
  supportsTools: boolean;

  // Tier properties for the new model selection system
  /** Intelligence tier: quick, smart, or brilliant */
  intelligence: typeof IntelligenceLevelValue;
  /** Content policy tier: mainstream, open, or uncensored */
  content: typeof ContentLevelValue;
  /** Binary features the model supports */
  features: ModelFeatures;
  /** What the model is NOT good at (optional) */
  weaknesses?: (typeof ModelUtilityValue)[];
  /** Whether this model variant is only visible to admin users */
  adminOnly?: boolean;
  /**
   * A flat-rate plan route (catalog `quotaFirst`): offered only while the
   * instance enables plan routes (availability.gabPlanRoutes).
   */
  quotaFirst?: true;
  /** Native input modalities this model accepts */
  inputs: Modality[];
  /** Native output modalities this model produces */
  outputs: Modality[];
  /** Optional voice metadata for TTS models */
  voiceMeta?: TtsVoiceMeta;
  /** Commercial use of outputs (media models). Descriptive, never a gate. */
  commercialUse?: CommercialUseInfo;
}
export interface ModelOptionTokenBased extends ModelOptionBase {
  longContextPricing?: LongContextPricing;
  pricingTiers?: readonly TokenTariff[];
  creditCost: typeof calculateCreditCost;
  inputTokenCost: number;
  /**
   * USD per 1M input tokens on the most expensive endpoint a router
   * (OpenRouter) may pick for this model. The listed inputTokenCost is the
   * cheapest endpoint; the pre-flight input-cost gate prices the prompt at
   * this. Unset = inputTokenCost.
   */
  maxInputTokenCost?: number;
  outputTokenCost: number;
  cacheReadTokenCost?: number;
  cacheWriteTokenCost?: number;
  cacheWrite1hTokenCost?: number;
  /** USD per 1M IMAGE output tokens (image-output chat models). Unset = outputTokenCost. */
  imageOutputTokenCost?: number;
  /** Estimated IMAGE output tokens per generated image, for price display on
   *  image-output models. Unset = DEFAULT_ESTIMATED_IMAGE_OUTPUT_TOKENS. */
  estimatedImageOutputTokens?: number;
  creditCostPerImage?: never;
  creditCostPerSecond?: never;
  creditCostPerClip?: never;
  creditCostPerCharacter?: never;
  defaultDurationSeconds?: never;
}
export interface ModelOptionCreditBased extends ModelOptionBase {
  id: ChatModelId;
  creditCost: number;
  inputTokenCost?: never;
  maxInputTokenCost?: never;
  outputTokenCost?: never;
  creditCostPerImage?: never;
  creditCostPerSecond?: never;
  creditCostPerClip?: never;
  creditCostPerCharacter?: never;
  defaultDurationSeconds?: never;
}
/** Union of all billing-shape interfaces - used for type-safe guard discrimination. */
export type AnyModelOptionShape =
  | ModelOptionTokenBased
  | ModelOptionCreditBased
  | ModelOptionImageBased
  | ModelOptionVideoBased
  | ModelOptionAudioBased
  | ModelOptionTtsBased
  | ModelOptionSttBased;

export function isModelOptionTokenBased(
  opt: AnyModelOptionShape,
): opt is ModelOptionTokenBased {
  return typeof opt.creditCost === "function";
}
export function isModelOptionImageBased(
  opt: AnyModelOptionShape,
): opt is ModelOptionImageBased {
  return opt.creditCostPerImage !== undefined;
}
export interface ModelOptionImageBased extends ModelOptionBase {
  creditCostPerImage: number;
  creditCostPerReferenceImage?: number;
  megapixelPricing?: MegapixelPricing;
  /** The id this host takes for edits, where it differs from the create id. */
  editProviderModel?: string;
  /** Which image sizes this model supports (empty = no size option; undefined = all sizes) */
  supportedSizes?: readonly string[];
  /** Which quality options this model supports (empty/undefined = no quality option) */
  supportedQualities?: readonly string[];
  /** Override creditCostPerImage per size */
  pricingBySize?: Partial<Record<string, number>>;
  /** Override creditCostPerImage per quality */
  pricingByQuality?: Partial<Record<string, number>>;
  /** Override creditCostPerImage per resolution */
  pricingByResolution?: Partial<Record<string, number>>;
  /** Which resolution options this model supports */
  supportedResolutions?: readonly string[];
  /** Which aspect ratios this model supports */
  supportedAspectRatios?: readonly string[];
  /** Edits keep the reference image's shape; a requested ratio is not sent */
  editKeepsReferenceAspectRatio?: true;
  /** Ratios the route accepts for an edit, where they differ from generation */
  editAspectRatios?: readonly string[];
  /** Documented reference image limits of this route (see the provider config) */
  referenceImageLimits?: ReferenceImageLimits;
  creditCost?: never;
  inputTokenCost?: never;
  outputTokenCost?: never;
  creditCostPerSecond?: never;
  creditCostPerClip?: never;
  creditCostPerCharacter?: never;
  defaultDurationSeconds?: never;
}
export interface ModelOptionVideoBased extends ModelOptionBase {
  creditCostPerSecond: number;
  defaultDurationSeconds: number;
  /** Which duration options this model supports (undefined = all) */
  supportedDurations?: readonly string[];
  /** Maximum duration in seconds */
  maxDurationSeconds?: number;
  /** Minimum duration in seconds */
  minDurationSeconds?: number;
  /** Which resolution options this model supports */
  supportedResolutions?: readonly string[];
  /** The size a call that names none gets; without it the provider's own. */
  defaultResolution?: string;
  /** Which aspect ratios this model supports */
  supportedAspectRatios?: readonly string[];
  /** Override creditCostPerSecond per resolution */
  pricingByResolution?: Partial<Record<string, number>>;
  /** Which frame image types are supported: "first_frame", "last_frame" */
  supportedFrameImages?: readonly string[];
  /** false: images only as frames, never as guiding references */
  referenceImages?: false;
  /** Whether this provider endpoint generates audio alongside video */
  generateAudio?: boolean;
  /** Exact pixel dimensions supported (e.g. ["1280x720", "1920x1080"]) */
  supportedSizes?: readonly string[];
  /** Extra parameters this model's provider accepts (e.g. ["negative_prompt", "cfg_scale"]) */
  allowedPassthroughParameters?: readonly string[];
  creditCost?: never;
  inputTokenCost?: never;
  outputTokenCost?: never;
  creditCostPerImage?: never;
  creditCostPerClip?: never;
  creditCostPerCharacter?: never;
}

export interface ModelOptionAudioBased extends ModelOptionBase {
  creditCostPerClip: number;
  defaultDurationSeconds: number;
  /** Which duration options this model supports (undefined = all) */
  supportedDurations?: readonly string[];
  /** Minimum duration in seconds (e.g. 30 for ModelsLab) */
  minDurationSeconds?: number;
  creditCost?: never;
  inputTokenCost?: never;
  outputTokenCost?: never;
  creditCostPerImage?: never;
  creditCostPerSecond?: never;
  creditCostPerCharacter?: never;
}

export interface ModelOptionTtsBased extends ModelOptionBase {
  id: TtsModelId;
  creditCostPerCharacter: number;
  creditCost?: never;
  inputTokenCost?: never;
  outputTokenCost?: never;
  creditCostPerImage?: never;
  creditCostPerSecond?: never;
  creditCostPerClip?: never;
  defaultDurationSeconds?: never;
}

export interface ModelOptionSttBased extends ModelOptionBase {
  id: SttModelId;
  creditCostPerSecond: number;
  /** See ModelProviderConfigSttBased.minimumCreditsPerRequest */
  minimumCreditsPerRequest?: number;
  variablePrice?: true;
  roundUpAudioSeconds?: boolean;
  defaultDurationSeconds?: never;
  creditCost?: never;
  inputTokenCost?: never;
  outputTokenCost?: never;
  creditCostPerImage?: never;
  creditCostPerClip?: never;
  creditCostPerCharacter?: never;
}

/** Union of all role-specific model options across all modalities. */
export type AnyModelOption =
  | ChatModelOption
  | SttModelOption
  | TtsModelOption
  | ImageGenModelOption
  | MusicGenModelOption
  | VideoGenModelOption;

// ============================================
// MODEL PROVIDERS
// ============================================

export interface ModelProvider {
  name: string;
  icon: IconKey;
}

export type ModelProviderId = keyof typeof modelProviders;

/** Who made a model on an own server is not known, only where it runs. */
export const OWN_SERVER_MODEL_PROVIDER = "ownServer";

export const modelProviders: Record<string, ModelProvider> = {
  [OWN_SERVER_MODEL_PROVIDER]: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Own server",
    icon: "server",
  },
  openAI: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "OpenAI",
    icon: "si-openai",
  },
  google: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Google",
    icon: "si-googlegemini",
  },
  mistralAI: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Mistral AI",
    icon: "si-mistralai",
  },
  moonshotAI: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Moonshot AI",
    icon: "si-moonshotai",
  },
  deepSeek: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "DeepSeek",
    icon: "si-deepseek",
  },
  alibaba: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Alibaba",
    icon: "si-alibabacloud",
  },
  xAI: {
    name: "xAI",
    icon: "si-x",
  },
  uncensoredAI: {
    name: "Uncensored.ai",
    icon: "uncensored-ai",
  },
  anthropic: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Anthropic",
    icon: "si-anthropic",
  },
  zAi: {
    name: "Z.AI",
    icon: "si-zdotai",
  },
  veniceAI: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Venice.ai",
    icon: "venice-ai-logo",
  },
  abliterationAI: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Abliteration.ai",
    icon: "shield-off",
  },
  obliteratus: { name: "Obliteratus", icon: "shield-off" },
  uncensoredLabs: { name: "UncensoredLabs", icon: "shield-off" },
  dealignAI: { name: "DealignAI", icon: "brain" },
  lyber: { name: "Lyber", icon: "brain" },
  arnict: { name: "Arnict", icon: "si-deepseek" },
  jiunsong: { name: "Jiunsong", icon: "brain" },
  lucidity: { name: "Lucidity", icon: "brain" },
  jcartu: { name: "jcartu", icon: "si-deepseek" },
  tencent: { name: "Tencent", icon: "brain" },
  inclusionAI: { name: "inclusionAI", icon: "brain" },
  thinkingMachines: { name: "Thinking Machines Lab", icon: "brain" },
  cohere: { name: "Cohere", icon: "mic" },
  primeIntellect: { name: "Prime Intellect", icon: "brain" },
  perplexity: { name: "Perplexity", icon: "search" },
  nexAgi: { name: "Nex AGI", icon: "brain" },
  subquadratic: { name: "Subquadratic", icon: "brain" },
  stepfun: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "StepFun",
    icon: "brain",
  },
  hemmingway: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Hemmingway AI",
    icon: "pen-tool",
  },
  microsoft: { name: "Microsoft", icon: "image" },
  theDrummer: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "TheDrummer",
    icon: "theater",
  },
  nousResearch: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Nous Research",
    icon: "brain",
  },
  freedomGPT: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "FreedomGPT",
    icon: "freedom-gpt-logo",
  },
  gabAI: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Gab AI",
    icon: "gab-ai-logo",
  },
  blackForestLabs: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Black Forest Labs",
    icon: "image",
  },
  stabilityAI: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Stability AI",
    icon: "image",
  },
  meta: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Meta",
    icon: "si-meta",
  },
  udio: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Udio",
    icon: "music",
  },
  miniMax: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "MiniMax",
    icon: "si-minimax",
  },
  xiaomi: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Xiaomi",
    icon: "si-xiaomi",
  },
  byteDanceSeed: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "ByteDance",
    icon: "si-bytedance",
  },
  recraft: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Recraft",
    icon: "pen-tool",
  },
  elevenlabs: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "ElevenLabs",
    icon: "volume-2",
  },
  sonilo: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Sonilo",
    icon: "volume-2",
  },
  mmaudio: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "MMAudio",
    icon: "music",
  },
  amazon: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Amazon",
    icon: "volume-2",
  },
  deepgram: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Deepgram",
    icon: "mic",
  },
  canopyLabs: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Canopy Labs",
    icon: "volume-2",
  },
  hexgrad: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Hexgrad",
    icon: "volume-2",
  },
  inworld: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Inworld",
    icon: "volume-2",
  },
  nvidia: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "NVIDIA",
    icon: "mic",
  },
  sonauto: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Sonauto",
    icon: "music",
  },
  sourceful: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Sourceful",
    icon: "image",
  },
  modelsLab: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "ModelsLab",
    icon: "music",
  },
  cassetteAi: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "CassetteAI",
    icon: "music",
  },
  byteplus: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "BytePlus",
    icon: "video",
  },
  klingai: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Kling AI",
    icon: "video",
  },
  ltx: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "LTX",
    icon: "video",
  },
  minimax: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "MiniMax",
    icon: "video",
  },
  runway: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Runway",
    icon: "video",
  },
  sync: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "Sync",
    icon: "video",
  },
  xai: {
    // eslint-disable-next-line i18next/no-literal-string -- Provider name is technical identifier
    name: "xAI",
    icon: "video",
  },
};

/**
 * Returns true when the given API provider is configured in the environment.
 * Works on both server and client without pulling in server-only env modules.
 */
export function isApiProviderAvailable(
  provider: ApiProvider,
  availability: AgentEnvAvailability,
): boolean {
  const env = availability;
  switch (provider) {
    case ApiProvider.OPENROUTER:
      return env.openRouter;
    case ApiProvider.CLAUDE_CODE:
      return env.claudeCode;
    case ApiProvider.NATIVE_AGENT:
      return true;
    case ApiProvider.UNCENSORED_AI:
      return env.uncensoredAI;
    case ApiProvider.FREEDOMGPT:
      return env.freedomGPT;
    case ApiProvider.GAB_AI:
      return env.gabAI;
    case ApiProvider.VENICE_AI:
      return env.veniceAI;
    case ApiProvider.NANO_GPT:
      return env.nanoGPT;
    case ApiProvider.OPENUNCENSORED:
      return env.openUncensored === true;
    case ApiProvider.COMPUTE_CHEAP:
      return env.computeCheap === true;
    case ApiProvider.OPENAI_IMAGES:
      return env.openAiImages;
    case ApiProvider.REPLICATE:
      return env.replicate;
    case ApiProvider.FAL_AI:
      return env.falAi;
    case ApiProvider.MODELSLAB:
      return env.modelsLab;
    case ApiProvider.AIMLAPI:
      return env.aimlApi === true;
    case ApiProvider.UNBOTTLED:
      return env.unbottledSystem;
    case ApiProvider.OPENAI_STT:
      return env.openAiStt;
    case ApiProvider.EDEN_AI_STT:
      return env.edenAiStt;
    case ApiProvider.DEEPGRAM:
      return env.deepgram;
    case ApiProvider.OPENAI_TTS:
      return env.openAiTts;
    case ApiProvider.EDEN_AI_TTS:
      return env.edenAiTts;
    case ApiProvider.ELEVENLABS:
      return env.elevenlabs;
    case ApiProvider.OWN_SERVER:
      return env.installationModels !== undefined;
    default:
      return true;
  }
}

/**
 * Returns true when this route can run here: an administrator approved the
 * model for this person and its API provider is configured. Without a user it
 * answers whether anybody may use it.
 * Works on both server and client without server-only env modules.
 */
export function isModelProviderAvailable(
  model: ModelOptionBase,
  availability: AgentEnvAvailability,
  user?: JwtPayloadType,
): boolean {
  if (!isModelApproved(model.id, availability.installationModels, user)) {
    return false;
  }
  // Plan routes are absent unless enabled (GAB_PLAN_ROUTES_ENABLED).
  if (model.quotaFirst === true && availability.gabPlanRoutes !== true) {
    return false;
  }
  // The provider reported this route down (route-stall-breaker hold): it
  // cannot run until the hold ends, so pickers and resolvers skip it.
  if (
    model.providerModel !== undefined &&
    (endedProviderRoute(model, availability) ||
      isRouteProviderPaused(model, availability))
  ) {
    return false;
  }
  return isApiProviderAvailable(model.apiProvider, availability);
}

/** The total of a media or fixed-price use, as shown and as charged. */
export function roundMediaCost(credits: number): number {
  return toLedgerCredits(roundPrice(credits));
}

/** The fields that decide what a media route's listed price costs a user. */
export interface RetailPriceRoute {
  apiProvider?: ApiProvider;
  providerModel?: string;
}

/**
 * Retail price of one unit (image, clip, second or character) whose listed
 * price is `providerCredits` (no markup): the route's failed-job factor, its
 * provider's funding factor and its provider's markup, rounded by roundPrice.
 * The single source for displayed media rates ("credits per second" on model
 * pages, blog tables and the /v1 catalog). A total is this rate x units,
 * rounded once more with {@link roundMediaCost}.
 */
export function routeRetailCredits(
  route: RetailPriceRoute,
  providerCredits: number,
): number {
  // A route prices with its failed-job factor, funding factor and own markup.
  return roundPrice(
    providerUsdToCredits(providerCredits * CREDIT_VALUE_USD, {
      apiProvider: route.apiProvider,
      providerModel: route.providerModel,
    }),
  );
}

/**
 * What a user pays for `units` of a media route's listed unit price: the
 * rounded unit price x units.
 */
export function chargeForRouteCredits(
  route: RetailPriceRoute,
  providerCredits: number,
  units = 1,
): number {
  return roundMediaCost(routeRetailCredits(route, providerCredits) * units);
}

/** Unit price and total each round up by less than 1 %. */
const MAX_PRICE_ROUNDING = 1.01 ** 2;
/** A receipt counts in the provider's own units, so it can end a hair above its list price. */
const MAX_RECEIPT_ROUNDING = 1.0001;

/**
 * Credits for a use whose provider reported its cost. While the report agrees
 * with the listed price, the quoted price is charged to the digit; only a
 * cost that really differs replaces it.
 */
export function settleReportedCost(
  exactCredits: number,
  quotedCredits: number,
): number {
  return exactCredits <= quotedCredits * MAX_RECEIPT_ROUNDING &&
    quotedCredits <= exactCredits * MAX_PRICE_ROUNDING
    ? quotedCredits
    : roundMediaCost(exactCredits);
}

/**
 * What a media call (image / video / music) is charged: the provider's REAL
 * reported USD cost x markup when it gave a finite cost > 0 that differs from
 * the listed price (settleReportedCost), otherwise the listed price (`listedCredits`, markup already applied). `fromUpstreamCost`
 * tells the caller which one it got, so a missing cost can be logged.
 */
export function resolveMediaCharge(
  upstreamCostUsd: number | undefined,
  listedCredits: number,
  route?: PricedRoute,
): { credits: number; fromUpstreamCost: boolean } {
  if (
    upstreamCostUsd !== undefined &&
    Number.isFinite(upstreamCostUsd) &&
    upstreamCostUsd > 0
  ) {
    return {
      credits: settleReportedCost(
        providerUsdToCredits(upstreamCostUsd, route),
        listedCredits,
      ),
      fromUpstreamCost: true,
    };
  }
  return { credits: listedCredits, fromUpstreamCost: false };
}

/** Han ideographs: MiniMax speech bills each as two characters. */
const HAN_IDEOGRAPH = /\p{Script=Han}/gu;

/**
 * Characters a voice route's provider bills for `text`. MiniMax speech counts
 * every Han ideograph twice (OpenRouter receipts 12-19: 10 Han + 2 fullwidth
 * punctuation = 22 billed; kana, Hangul, Cyrillic and Latin count once).
 * Counting only text.length billed Chinese text at about two thirds of
 * MiniMax's charge.
 */
export function ttsBilledCharacters(
  option: Pick<ModelOptionTtsBased, "providerModel">,
  text: string,
): number {
  if (!option.providerModel.startsWith("minimax/")) {
    return text.length;
  }
  return text.length + (text.match(HAN_IDEOGRAPH)?.length ?? 0);
}

/**
 * Credits billed for speaking `characterCount` characters with a voice route:
 * that route's own rounded per-character price x characters.
 * Single source for billing, pre-flight checks and price hints.
 */
export function calculateTtsCreditCost(
  option: Pick<ModelOptionTtsBased, "apiProvider" | "creditCostPerCharacter">,
  characterCount: number,
): number {
  return chargeForRouteCredits(
    { apiProvider: option.apiProvider },
    option.creditCostPerCharacter,
    Math.max(0, characterCount),
  );
}

/**
 * Credits billed for transcribing `seconds` of audio in one request with an
 * STT route. Single source for billing, pre-flight checks and price hints.
 */
export function calculateSttCreditCost(
  option: SttPriceRoute,
  seconds: number,
): number {
  return roundMediaCost(sttRequestCredits(option, seconds));
}

export type SttPriceRoute = Pick<
  ModelOptionSttBased,
  | "apiProvider"
  | "creditCostPerSecond"
  | "roundUpAudioSeconds"
  | "minimumCreditsPerRequest"
>;

/**
 * One request before its total is rounded: the route's price per minute (the
 * rate every surface shows) x length, never below its per-request floor.
 */
export function sttRequestCredits(
  option: SttPriceRoute,
  seconds: number,
): number {
  const audioSeconds = Math.max(
    0,
    option.roundUpAudioSeconds ? Math.ceil(seconds) : seconds,
  );
  if (audioSeconds === 0) {
    return 0;
  }
  return Math.max(
    (sttCreditsPerMinute(option) * audioSeconds) / 60,
    routeRetailCredits(
      { apiProvider: option.apiProvider },
      option.minimumCreditsPerRequest ?? 0,
    ),
  );
}

/** Transcription is priced per minute of audio. */
export function sttCreditsPerMinute(
  option: Pick<ModelOptionSttBased, "apiProvider" | "creditCostPerSecond">,
): number {
  return routeRetailCredits(
    { apiProvider: option.apiProvider },
    option.creditCostPerSecond * 60,
  );
}

/**
 * Calculate credit cost based on token pricing
 * 1 credit = $0.01 (1 cent)
 */
/**
 * Pricing fields shared by provider configs and resolved model options.
 * A structural type keeps provider configs independent of option builders.
 */
export interface CreditCostInput {
  apiProvider: ApiProvider;
  /** Decides the route's failed-job factor (getRouteFailedJobFactor). */
  providerModel?: string;
  longContextPricing?: LongContextPricing;
  pricingTiers?: readonly TokenTariff[];
  creditCostPerImage?: number;
  creditCostPerClip?: number;
  creditCostPerSecond?: number;
  defaultDurationSeconds?: number;
  defaultResolution?: string;
  pricingByResolution?: Partial<Record<string, number>>;
  creditCostPerCharacter?: number;
  creditCost?: number | typeof calculateCreditCost;
  inputTokenCost?: number;
  outputTokenCost?: number;
  cacheReadTokenCost?: number;
  cacheWriteTokenCost?: number;
  cacheWrite1hTokenCost?: number;
  imageOutputTokenCost?: number;
  estimatedImageOutputTokens?: number;
}

/**
 * Upstream USD cost of a token usage at the model's LISTED token prices
 * (no markup). actualInputTokens is the FULL input (uncached + cached); it is
 * clamped so a caller passing an already-uncached count never goes negative.
 * imageOutputTokens is the IMAGE part of actualOutputTokens (clamped to it):
 * image-output models price it at imageOutputTokenCost, 4-20x the text rate.
 */
export function calculateTokenCostUsd(
  modelOption: Pick<
    CreditCostInput,
    | "longContextPricing"
    | "pricingTiers"
    | "inputTokenCost"
    | "outputTokenCost"
    | "cacheReadTokenCost"
    | "cacheWriteTokenCost"
    | "cacheWrite1hTokenCost"
    | "imageOutputTokenCost"
  >,
  actualInputTokens: number,
  actualOutputTokens: number,
  cachedInputTokens = 0,
  cacheWriteTokens = 0,
  imageOutputTokens = 0,
  hourWriteTokens = 0,
  requestStartedAt?: number,
  promptCountKnown = true,
): number {
  const rates = activeTokenRates(
    modelOption,
    promptCountKnown ? actualInputTokens : undefined,
    requestStartedAt,
  );
  const inputTokenCost = rates.inputTokenCost ?? 0;
  const outputTokenCost = rates.outputTokenCost ?? 0;
  const uncachedInputTokens = Math.max(
    0,
    actualInputTokens - cachedInputTokens - cacheWriteTokens,
  );
  const uncachedInputCost = (inputTokenCost / 1_000_000) * uncachedInputTokens;
  const cachedInputCost =
    ((rates.cacheReadTokenCost ?? inputTokenCost) / 1_000_000) *
    cachedInputTokens;
  const writeRate = rates.cacheWriteTokenCost ?? inputTokenCost;
  const extendedWrites = Math.min(cacheWriteTokens, hourWriteTokens);
  // Anthropic's one-hour writes cost twice the base input tariff.
  const cacheWriteCost =
    (writeRate * (cacheWriteTokens - extendedWrites) +
      (rates.cacheWrite1hTokenCost ?? Math.max(writeRate, inputTokenCost * 2)) *
        extendedWrites) /
    1_000_000;
  const imageTokens = Math.min(
    Math.max(0, imageOutputTokens),
    Math.max(0, actualOutputTokens),
  );
  const outputCost =
    (outputTokenCost / 1_000_000) * (actualOutputTokens - imageTokens) +
    ((modelOption.imageOutputTokenCost ?? outputTokenCost) / 1_000_000) *
      imageTokens;
  return uncachedInputCost + cachedInputCost + cacheWriteCost + outputCost;
}

/** Convert a provider receipt to retail credits at ledger precision. */
export function upstreamCostToCredits(
  costUsd: number,
  route?: PricedRoute,
): number {
  return listedCostToCredits(costUsd, route);
}

export function calculateCreditCost(
  modelOption: CreditCostInput,
  actualInputTokens: number,
  actualOutputTokens: number,
  cachedInputTokens = 0,
  cacheWriteTokens = 0,
  imageOutputTokens = 0,
  hourWriteTokens = 0,
  requestStartedAt?: number,
  promptCountKnown = true,
): number {
  if (modelOption.creditCostPerImage !== undefined) {
    return chargeForRouteCredits(modelOption, modelOption.creditCostPerImage);
  }
  if (modelOption.creditCostPerClip !== undefined) {
    return chargeForRouteCredits(modelOption, modelOption.creditCostPerClip);
  }
  if (
    modelOption.creditCostPerSecond !== undefined &&
    modelOption.defaultDurationSeconds !== undefined
  ) {
    const perSecond =
      (modelOption.defaultResolution
        ? modelOption.pricingByResolution?.[modelOption.defaultResolution]
        : undefined) ?? modelOption.creditCostPerSecond;
    return listedCostToCredits(
      perSecond * modelOption.defaultDurationSeconds * CREDIT_VALUE_USD,
      modelOption,
    );
  }
  if (modelOption.creditCostPerSecond !== undefined) {
    return chargeForRouteCredits(modelOption, modelOption.creditCostPerSecond);
  }
  if (modelOption.creditCostPerCharacter !== undefined) {
    return chargeForRouteCredits(
      { apiProvider: modelOption.apiProvider },
      modelOption.creditCostPerCharacter,
    );
  }
  if (typeof modelOption.creditCost === "number") {
    // A chat request at a fixed price is charged exactly, like token usage.
    return listedCostToCredits(
      modelOption.creditCost * CREDIT_VALUE_USD,
      modelOption.apiProvider,
    );
  }

  return listedCostToCredits(
    calculateTokenCostUsd(
      modelOption,
      actualInputTokens,
      actualOutputTokens,
      cachedInputTokens,
      cacheWriteTokens,
      imageOutputTokens,
      hourWriteTokens,
      requestStartedAt,
      promptCountKnown,
    ) * getProviderSettlementFactor(modelOption.apiProvider),
    modelOption,
  );
}

/**
 * What a USD amount is priced against: a provider (its funding factor), or
 * one chat route of it, which adds the route's failed-job factor
 * (PROVIDER_FAILED_JOB_FACTORS: refused calls the provider still bills,
 * e.g. xAI Grok content-filter stops on OpenRouter). Media prices apply that
 * factor to their listed unit price instead (routeRetailCredits) and pass
 * the provider only.
 */
export type PricedRoute = ApiProvider | RetailPriceRoute;

function pricedProvider(
  route: PricedRoute | undefined,
): ApiProvider | undefined {
  return typeof route === "string" ? route : route?.apiProvider;
}

/** Funding factor x (for a route) failed-job factor. */
function routeCostFactor(route: PricedRoute | undefined): number {
  const funding = getProviderFundingFactor(pricedProvider(route));
  return route === undefined || typeof route === "string"
    ? funding
    : funding * getRouteFailedJobFactor(route);
}

/** Unrounded retail credits before normalization to ledger precision. */
export function providerUsdToCredits(usd: number, route?: PricedRoute): number {
  return (
    (usd / CREDIT_VALUE_USD) *
    routeCostFactor(route) *
    (route === undefined || typeof route === "string"
      ? getProviderMarkupFactor(route)
      : getRouteMarkupFactor(route))
  );
}

/** Provider USD of a price the catalog lists in credits, no markup. */
export function listedCreditsToUsd(credits: number): number {
  return credits * CREDIT_VALUE_USD;
}

/** Unrounded retail credits for a published USD tariff. */
export function listedTokenRateToCredits(
  usd: number,
  route: PricedRoute,
): number {
  const apiProvider = pricedProvider(route);
  return providerUsdToCredits(
    usd *
      (apiProvider === undefined ? 1 : getListedSettlementFactor(apiProvider)),
    route,
  );
}

/** Convert USD to retail credits at ledger precision. */
export function listedCostToCredits(
  costUsd: number,
  route?: PricedRoute,
): number {
  return costUsd > 0
    ? toLedgerCredits(providerUsdToCredits(costUsd, route))
    : 0;
}

// Default features for models without specific features
export const defaultFeatures: ModelFeatures = {
  streaming: true,
  toolCalling: false,
};

// Default modality declarations for LLMs (text-only)
export const defaultLlmModality = {
  inputs: ["text"] as Modality[],
  outputs: ["text"] as Modality[],
};

// ============================================
// CENTRAL PRICE UTILITIES
// ============================================

/** Default token counts for representative price comparison per message */
export const PRICE_REFERENCE_INPUT_TOKENS = 5000;
export const PRICE_REFERENCE_OUTPUT_TOKENS = 1500;

/** One short chat request, including room for system instructions and the reply. */
export const CHAT_MESSAGE_PRICE_REFERENCE = {
  inputTokens: PRICE_REFERENCE_INPUT_TOKENS,
  outputTokens: PRICE_REFERENCE_OUTPUT_TOKENS,
};

/**
 * Image output tokens per generated image, used to ESTIMATE (display, sort)
 * the price of image-output chat models. A live Nano Banana 2.1 turn reported
 * 1,120 image tokens for a 1K image (the probe: $0.035 at $30/M = ~1,170), and
 * Gemini 3 image models document 1,120 per 1K/2K image. Billing never uses
 * this: it reads the real image token count from the provider usage.
 */
export const DEFAULT_ESTIMATED_IMAGE_OUTPUT_TOKENS = 1_120;

/**
 * Estimated image tokens of one generated image for an image-output model
 * (one with an imageOutputTokenCost); 0 for every other model.
 */
export function getEstimatedImageOutputTokens(model: CreditCostInput): number {
  if (model.imageOutputTokenCost === undefined) {
    return 0;
  }
  return (
    model.estimatedImageOutputTokens ?? DEFAULT_ESTIMATED_IMAGE_OUTPUT_TOKENS
  );
}

/**
 * ESTIMATED credits of one reference turn (display, sorting, comparison; never
 * billing). Image-output models also generate one image per turn, its tokens
 * priced at imageOutputTokenCost (4-20x the text rate): pricing them as text
 * showed 3-6x too little. Every price surface (selector badge, model pages,
 * getModelPrice) goes through here so they agree.
 */
export function estimateTurnCredits(
  model: CreditCostInput,
  inputTokens: number,
  textOutputTokens: number,
  cachedInputTokens = 0,
): number {
  const imageTokens = getEstimatedImageOutputTokens(model);
  if (
    model.inputTokenCost !== undefined &&
    RECEIPT_SETTLED_PROVIDERS.has(model.apiProvider)
  ) {
    return listedCostToCredits(
      calculateTokenCostUsd(
        model,
        inputTokens,
        textOutputTokens + imageTokens,
        cachedInputTokens,
        0,
        imageTokens,
      ),
      model,
    );
  }
  return calculateCreditCost(
    model,
    inputTokens,
    textOutputTokens + imageTokens,
    cachedInputTokens,
    0,
    imageTokens,
  );
}

export function estimateReferenceChatTurnCredits(
  model: CreditCostInput,
): number {
  return estimateTurnCredits(
    model,
    CHAT_MESSAGE_PRICE_REFERENCE.inputTokens,
    CHAT_MESSAGE_PRICE_REFERENCE.outputTokens,
  );
}

/** Reference sizes for TTS/STT representative pricing (typical single usage) */
export const PRICE_REFERENCE_TTS_CHARS = 600; // ~100 words spoken aloud
export const PRICE_REFERENCE_STT_SECONDS = 30; // typical voice message

/**
 * Get the representative credit cost for a model option (with the standard markup).
 * Use for display, sorting, and comparison - NOT for actual billing.
 * For actual billing, use calculateCreditCost() with real token counts.
 *
 * TTS/STT models return an average-usage cost (e.g. 600 chars for TTS,
 * 30 seconds for STT) so the value is meaningful for display and sorting.
 */
export function getModelPrice(model: CreditCostInput): number {
  // TTS: per-character billing → use reference message size
  if (model.creditCostPerCharacter !== undefined) {
    return chargeForRouteCredits(
      model,
      model.creditCostPerCharacter,
      PRICE_REFERENCE_TTS_CHARS,
    );
  }
  // STT: per-second billing without fixed duration → use reference recording length
  if (
    model.creditCostPerSecond !== undefined &&
    model.defaultDurationSeconds === undefined
  ) {
    return calculateSttCreditCost(
      {
        apiProvider: model.apiProvider,
        creditCostPerSecond: model.creditCostPerSecond,
      },
      PRICE_REFERENCE_STT_SECONDS,
    );
  }
  return estimateReferenceChatTurnCredits(model);
}

/**
 * What the {@link getModelPrice} number buys, so every surface that shows it
 * can name its unit (a bare "8.8" for a voice reads as "per 1,000 characters"
 * when it is the price of 600). Branch order mirrors getModelPrice and
 * calculateCreditCost.
 */
export type ModelPriceBasis =
  | {
      unit: "characters";
      amount: number;
      /** Credits a user pays for exactly 1,000 characters. */
      per1kCharacters: number;
    }
  | { unit: "audioSeconds"; amount: number }
  | { unit: "image" }
  | { unit: "clip"; seconds: number | null }
  | { unit: "request" }
  | { unit: "message"; inputTokens: number; outputTokens: number };

export function getModelPriceBasis(model: CreditCostInput): ModelPriceBasis {
  if (model.creditCostPerCharacter !== undefined) {
    return {
      unit: "characters",
      amount: PRICE_REFERENCE_TTS_CHARS,
      per1kCharacters: calculateTtsCreditCost(
        {
          apiProvider: model.apiProvider,
          creditCostPerCharacter: model.creditCostPerCharacter,
        },
        1000,
      ),
    };
  }
  if (
    model.creditCostPerSecond !== undefined &&
    model.defaultDurationSeconds === undefined
  ) {
    return { unit: "audioSeconds", amount: PRICE_REFERENCE_STT_SECONDS };
  }
  if (model.creditCostPerImage !== undefined) {
    return { unit: "image" };
  }
  if (model.creditCostPerClip !== undefined) {
    return { unit: "clip", seconds: null };
  }
  if (model.creditCostPerSecond !== undefined) {
    return { unit: "clip", seconds: model.defaultDurationSeconds ?? null };
  }
  if (typeof model.creditCost === "number") {
    return { unit: "request" };
  }
  return {
    unit: "message",
    inputTokens: PRICE_REFERENCE_INPUT_TOKENS,
    outputTokens: PRICE_REFERENCE_OUTPUT_TOKENS,
  };
}

/**
 * Extract a raw representative cost from a provider config (no markup).
 * Used to sort providers by price within buildXxxModelOptions().
 */
export function getProviderPrice(p: ModelProviderConfig): number {
  if ("creditCostPerImage" in p && p.creditCostPerImage !== undefined) {
    return p.creditCostPerImage;
  }
  if ("creditCostPerClip" in p && p.creditCostPerClip !== undefined) {
    return p.creditCostPerClip;
  }
  if (
    "creditCostPerSecond" in p &&
    p.creditCostPerSecond !== undefined &&
    "defaultDurationSeconds" in p &&
    p.defaultDurationSeconds !== undefined
  ) {
    return p.creditCostPerSecond * p.defaultDurationSeconds;
  }
  if ("creditCostPerSecond" in p && p.creditCostPerSecond !== undefined) {
    return p.creditCostPerSecond;
  }
  if ("creditCostPerCharacter" in p && p.creditCostPerCharacter !== undefined) {
    return p.creditCostPerCharacter;
  }
  if ("inputTokenCost" in p && p.inputTokenCost !== undefined) {
    return (
      (p.inputTokenCost * PRICE_REFERENCE_INPUT_TOKENS +
        (p.outputTokenCost ?? 0) * PRICE_REFERENCE_OUTPUT_TOKENS) /
      1_000_000
    );
  }
  if ("creditCost" in p && typeof p.creditCost === "number") {
    return p.creditCost;
  }
  return 0;
}

/**
 * Fail-closed sellability guard for generation (image/video/music/tts/stt)
 * providers: a provider whose resolved per-unit price is 0 (or missing) must
 * never be offered, otherwise a pricing gap means free generation.
 * Function-priced providers (token-based creditCost) are priced at runtime.
 * Genuinely free models opt in explicitly via enabledWithoutPrice.
 * A switched-off model has no sellable provider, so no role lists or runs it.
 */
export function isProviderSellable(
  def: Pick<ModelDefinition, "enabled" | "enabledWithoutPrice">,
  p: ModelProviderConfig,
): boolean {
  if (def.enabledWithoutPrice) {
    return true;
  }
  if (def.enabled === false) {
    return false;
  }
  if ("creditCost" in p && typeof p.creditCost === "function") {
    return true;
  }
  return getProviderPrice(p) > 0;
}

// Cross-domain aggregates (getModelDisplayName, getAvailableChatModelCount, etc.)
// live in ./all-models.ts to break the circular dependency with domain models files.

// ============================================================
// GENERIC ROLE FILTER UTIL
// ============================================================

/**
 * Price tier bounds in credits per reference message ({@link getModelPrice}).
 * The model selector's tier descriptions interpolate these, so a bound change
 * updates the copy too.
 */
export const PRICE_TIER_CHEAP_MAX_CREDITS = 3;
export const PRICE_TIER_STANDARD_MAX_CREDITS = 9;

/** Price tier of a reference-message price (Budget / Standard / Premium). */
export function getModelPriceLevel(creditCost: number): string {
  if (creditCost <= PRICE_TIER_CHEAP_MAX_CREDITS) {
    return PriceLevel.CHEAP;
  }
  if (creditCost <= PRICE_TIER_STANDARD_MAX_CREDITS) {
    return PriceLevel.STANDARD;
  }
  return PriceLevel.PREMIUM;
}

export function meetsRangeConstraint<T>(
  modelValue: T,
  range: { min?: T; max?: T } | undefined,
  order: readonly T[],
): boolean {
  if (!range) {
    return true;
  }
  const modelIndex = order.indexOf(modelValue);
  if (range.min !== undefined && modelIndex < order.indexOf(range.min)) {
    return false;
  }
  if (range.max !== undefined && modelIndex > order.indexOf(range.max)) {
    return false;
  }
  return true;
}

/**
 * True when the model satisfies the intelligence / content / price ranges of a
 * FILTERS selection. Single source of truth: used by the backend resolver
 * (filterRoleModels) and by the model selector's visible list.
 */
export function modelMeetsFilterRanges(
  model: CreditCostInput & Pick<ModelOptionBase, "intelligence" | "content">,
  ranges: {
    intelligenceRange?: { min?: string; max?: string };
    contentRange?: { min?: string; max?: string };
    priceRange?: { min?: string; max?: string };
  },
): boolean {
  return (
    meetsRangeConstraint(
      model.intelligence,
      ranges.intelligenceRange,
      IntelligenceLevelDB,
    ) &&
    meetsRangeConstraint(model.content, ranges.contentRange, ContentLevelDB) &&
    meetsRangeConstraint(
      getModelPriceLevel(getModelPrice(model)),
      ranges.priceRange,
      PriceLevelDB,
    )
  );
}

/**
 * Generic pool filter for any model role.
 * Handles: null → all available, MANUAL → the routes of that one model (empty
 * when none can run for this user here), FILTERS → range constraints + sort.
 *
 * A MANUAL pick is never replaced by another model (Max 2026-12-18): before,
 * a pick without a servable route fell through to the selection's filter
 * ranges and ran whatever matched first. Callers get [] and refuse by name,
 * the picker shows the pick with the reason. Same-model provider failover
 * stays: every servable route of the pick is a candidate.
 */
export function filterRoleModels<TOption extends ModelOptionBase>(
  pool: TOption[],
  selection:
    | {
        selectionType: string;
        manualModelId?: string;
        intelligenceRange?: { min?: string; max?: string };
        contentRange?: { min?: string; max?: string };
        priceRange?: { min?: string; max?: string };
        sortBy?: string;
        sortDirection?: string;
        sortBy2?: string;
        sortDirection2?: string;
      }
    | null
    | undefined,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): TOption[] {
  const isAdmin =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  if (!selection) {
    const available = pool.filter(
      (m) =>
        (!m.adminOnly || isAdmin) &&
        isModelProviderAvailable(m, availability, user),
    );
    return deduplicateCheapestPerModel(preferCurrentModels(available), isAdmin);
  }
  if (selection.selectionType === ModelSelectionType.MANUAL) {
    if (selection.manualModelId) {
      // Collect all pool entries for this model ID (multi-provider pools like TTS/STT
      // have one entry per provider, sorted cheapest-first).
      const allCandidates = pool.filter(
        (m) => m.id === selection.manualModelId,
      );
      // Admin-only providers (e.g. Claude Code) are skipped for non-admins;
      // a model served ONLY by admin-only providers stays unavailable to them.
      const candidates = allCandidates.filter((m) => !m.adminOnly || isAdmin);
      if (allCandidates.length > 0 && candidates.length === 0) {
        return [];
      }
      // Admins see all available providers for this model; non-admins pick cheapest.
      const availableCandidates = candidates.filter((m) =>
        isModelProviderAvailable(m, availability, user),
      );
      if (availableCandidates.length === 0) {
        return [];
      }
      return isAdmin ? availableCandidates : [availableCandidates[0]];
    }
    // MANUAL without an id names no model: the filter ranges decide.
  }
  const filtered = pool.filter((m) => {
    if (m.adminOnly && !isAdmin) {
      return false;
    }
    if (!isModelProviderAvailable(m, availability, user)) {
      return false;
    }
    return modelMeetsFilterRanges(m, selection);
  });
  const deduped = deduplicateCheapestPerModel(
    preferCurrentModels(filtered),
    isAdmin,
  );
  if (!selection.sortBy) {
    return deduped;
  }
  return deduped.toSorted((a, b) => {
    const dir1 = selection.sortDirection ?? ModelSortDirection.DESC;
    const v1a = getRoleModelSortValue(a, selection.sortBy);
    const v1b = getRoleModelSortValue(b, selection.sortBy);
    const primary = dir1 === ModelSortDirection.ASC ? v1a - v1b : v1b - v1a;
    if (primary !== 0 || !selection.sortBy2) {
      return primary;
    }
    const dir2 = selection.sortDirection2 ?? ModelSortDirection.DESC;
    const v2a = getRoleModelSortValue(a, selection.sortBy2);
    const v2b = getRoleModelSortValue(b, selection.sortBy2);
    return dir2 === ModelSortDirection.ASC ? v2a - v2b : v2b - v2a;
  });
}

/**
 * Names of the servable models in `options` (a role filter's result for no
 * selection), `exceptId` left out: the "models that can" part of a refusal
 * that names a pick which cannot run (Max 2026-12-18).
 */
export function servableModelNames(
  options: readonly Pick<ModelOptionBase, "id" | "name" | "utilities">[],
  exceptId?: string,
  limit = 8,
): string {
  const names = new Set<string>();
  for (const option of options) {
    if (option.id !== exceptId && !isLegacyModel(option)) {
      names.add(option.name);
    }
  }
  return [...names].slice(0, limit).join(", ");
}

/**
 * True for models flagged ModelUtility.LEGACY: hidden from every model picker
 * (chat, skills, media studio), still callable by id. Stored picks of a legacy
 * id move to its successor through the role's successor map.
 */
export function isLegacyModel(
  model: Pick<ModelOptionBase, "utilities">,
): boolean {
  return model.utilities.includes(ModelUtility.LEGACY);
}

/**
 * Automatic picks (no selection / FILTERS) never land on a LEGACY model while a
 * current one qualifies. Legacy models stay resolvable by id (MANUAL) and are
 * only used here as a last resort when nothing current matches.
 */
function preferCurrentModels<TOption extends ModelOptionBase>(
  options: TOption[],
): TOption[] {
  const current = options.filter((m) => !isLegacyModel(m));
  return current.length > 0 ? current : options;
}

function getRoleModelSortValue(
  model: ModelOptionBase,
  sortBy: string | undefined,
): number {
  switch (sortBy) {
    case ModelSortField.INTELLIGENCE: {
      const idx = IntelligenceLevelDB.indexOf(model.intelligence);
      return idx === -1 ? 0 : idx;
    }
    case ModelSortField.PRICE:
      return getModelPrice(model);
    case ModelSortField.CONTENT: {
      const idx = ContentLevelDB.indexOf(model.content);
      return idx === -1 ? 0 : idx;
    }
    default:
      return 0;
  }
}

/**
 * Deduplicate a cheapest-first pool to one entry per model ID.
 * Non-admins see only the cheapest available provider per model.
 * Admins see all provider variants (cheapest-first within each model).
 */
export function deduplicateCheapestPerModel<TOption extends ModelOptionBase>(
  options: TOption[],
  isAdmin: boolean,
): TOption[] {
  if (isAdmin) {
    return options;
  }
  const seen = new Set<string>();
  return options.filter((m) => {
    if (seen.has(m.id)) {
      return false;
    }
    seen.add(m.id);
    return true;
  });
}

/**
 * Build an index (Record<id, option>) from a flat options array.
 * The LAST entry for a given ID wins (cheapest-first arrays → cheapest overall).
 * Use for by-id lookups when you only need the default (cheapest) provider.
 */
export function buildModelOptionsIndex<TOption extends ModelOptionBase>(
  options: TOption[],
): Partial<Record<string, TOption>> {
  const index: Partial<Record<string, TOption>> = {};
  for (const opt of options) {
    // First entry wins - caller must pass cheapest-first array
    if (!index[opt.id]) {
      index[opt.id] = opt;
    }
  }
  return index;
}
