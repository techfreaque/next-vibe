import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { z } from "zod";

import type { UsageUpstreamCost } from "@/credits/db";
import { CREDIT_VALUE_USD } from "@/products/repository-client";

import type { AgentEnvAvailability } from "../../availability/env-availability";
import {
  commercialUse,
  CommercialUseReason,
} from "../../models/commercial-use/enum";
import { ModelUtility } from "../../models/enum";
import {
  ApiProvider,
  defaultFeatures,
  filterRoleModels,
  getProviderPrice,
  isProviderSellable,
  type ModelDefinition,
  type ModelOptionSttBased,
  type ModelProviderConfigSttBased,
  providerUsdToCredits,
  roundMediaCost,
  settleReportedCost,
  type SttPriceRoute,
  sttRequestCredits,
} from "../../models/models";
import type { FiltersModelSelection } from "../../models/selection/selection";
import {
  filtersSelectionSchema,
  sharedFilterPropsSchema,
} from "../../models/selection/selection";
import {
  ContentLevel,
  IntelligenceLevel,
  ModelSelectionType,
} from "../../skills/enum";

export enum SttModelId {
  OPENAI_WHISPER = "openai-whisper",
  DEEPGRAM_NOVA_3 = "deepgram-nova-3",
  DEEPGRAM_NOVA_2 = "deepgram-nova-2",
  WHISPER_LARGE_V3 = "whisper-large-v3",
  VOXTRAL_SMALL_TRANSCRIBE = "voxtral-small-transcribe",
  VOXTRAL_MINI_TRANSCRIBE = "voxtral-mini-transcribe",
  VOXTRAL_SMALL_TRANSCRIBE_3_1 = "voxtral-small-transcribe-3.1",
  VOXTRAL_MINI_TRANSCRIBE_3_1 = "voxtral-mini-transcribe-3.1",
  NEMOTRON_ASR = "nemotron-asr",
  GPT4O_MINI_TRANSCRIBE = "gpt4o-mini-transcribe",
  QWEN3_ASR_0_6B = "qwen3-asr-0.6b",
  PARAKEET_TDT_V3 = "parakeet-tdt-v3",
  NEMOTRON_3_5_TRANSCRIBE = "nemotron-3.5-transcribe",
  COHERE_TRANSCRIBE_2 = "cohere-transcribe-2",
  COHERE_TRANSCRIBE_2_NANO = "cohere-transcribe-2-nano",
  GEMINI_TRANSCRIBE_1 = "gemini-transcribe-1",
}

/** https://huggingface.co/openai/whisper-large-v3 (Cantonese added in v3). */
export const WHISPER_LARGE_V3_LANGUAGE_COUNT = 100;
/** https://github.com/NVIDIA-AI-Blueprints/nemotron-voice-agent/blob/main/docs/how-to/configure-asr.md */
export const NEMOTRON_MULTILINGUAL_ASR_LOCALE_COUNT = 40;

export const sttModelDefinitions: Record<SttModelId, ModelDefinition> = {
  [SttModelId.OPENAI_WHISPER]: {
    name: "Whisper",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "speechToText.models.descriptions.openaiWhisper",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "mic",
    inputs: ["audio"], // updated: 2026-04-03 from stt-deterministic
    outputs: ["text"], // updated: 2026-04-03 from stt-deterministic
    utilities: [ModelUtility.STT],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.OPENAI_WHISPER,
        apiProvider: ApiProvider.OPENAI_STT,
        providerModel: "whisper-1",
        creditCostPerSecond: 0.01, // updated: 2026-11-13 from developers.openai.com/api/docs/pricing ($0.006/min)
      },
      {
        id: SttModelId.OPENAI_WHISPER,
        apiProvider: ApiProvider.EDEN_AI_STT,
        providerModel: "openai",
        creditCostPerSecond: 0.0106, // updated: 2026-11-13 from api.edenai.run
      },
      {
        id: SttModelId.OPENAI_WHISPER,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "openai-whisper",
        creditCostPerSecond: 0.0161, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [SttModelId.DEEPGRAM_NOVA_2]: {
    name: "Nova-2",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "deepgram",
    description: "speechToText.models.descriptions.deepgramNova2",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "mic",
    inputs: ["audio"], // updated: 2026-04-03 from stt-deterministic
    outputs: ["text"], // updated: 2026-04-03 from stt-deterministic
    utilities: [ModelUtility.STT, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.DEEPGRAM_NOVA_2,
        apiProvider: ApiProvider.DEEPGRAM,
        providerModel: "nova-2",
        // Checked by hand: deepgram.com admits no automated reader since 2026-12-31.
        creditCostPerSecond: 0.0098, // updated: 2026-11-15 from deepgram.com/pricing ($0.35/hour, rounded up)
      },
      {
        id: SttModelId.DEEPGRAM_NOVA_2,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "deepgram-nova-2",
        creditCostPerSecond: 0.0158, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [SttModelId.DEEPGRAM_NOVA_3]: {
    name: "Nova-3",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "deepgram",
    description: "speechToText.models.descriptions.deepgramNova3",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "mic",
    inputs: ["audio"],
    outputs: ["text"],
    utilities: [ModelUtility.STT, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.DEEPGRAM_NOVA_3,
        apiProvider: ApiProvider.EDEN_AI_STT,
        providerModel: "deepgram/nova-3",
        creditCostPerSecond: 0.0092, // updated: 2026-12-06 from eden-ai (Eden AI catalog $0.0052 per minute + 5.5% platform fee)
      },
    ],
  },
  [SttModelId.WHISPER_LARGE_V3]: {
    name: "Whisper Large V3",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "speechToText.models.descriptions.whisperLargeV3",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "mic",
    inputs: ["audio"], // updated: 2026-11-09 from stt-deterministic
    outputs: ["text"], // updated: 2026-11-09 from stt-deterministic
    utilities: [ModelUtility.STT, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.WHISPER_LARGE_V3,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "Whisper-Large-V3",
        creditCostPerSecond: 0.000825, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.000495/min)
        // NanoGPT bills at least $0.001 per request: 160 of 163 prod
        // transcriptions 2026-12-02..18 reported exactly 0.001 USD whatever
        // their length (15 s listed at $0.00013). Reserving only the
        // duration rate left every short clip over its hold.
        minimumCreditsPerRequest: 0.1,
        variablePrice: true,
      },
      {
        id: SttModelId.WHISPER_LARGE_V3,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "whisper-large-v3",
        creditCostPerSecond: 0.0014, // updated: 2026-12-04 from unbottled.ai
        variablePrice: true,
      },
    ],
  },
  [SttModelId.VOXTRAL_SMALL_TRANSCRIBE]: {
    name: "Voxtral Small Transcribe",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "mistralAI",
    description: "speechToText.models.descriptions.voxtralSmall",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "mic",
    inputs: ["audio"],
    outputs: ["text"],
    utilities: [ModelUtility.LEGACY, ModelUtility.STT],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.VOXTRAL_SMALL_TRANSCRIBE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "voxtral-small-transcribe-3-0",
        creditCostPerSecond: 0.007333333333333333, // updated: 2026-11-21 from nano-gpt-api
      },
    ],
  },
  [SttModelId.VOXTRAL_SMALL_TRANSCRIBE_3_1]: {
    name: "Voxtral Small Transcribe 3.1",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "mistralAI",
    description: "speechToText.models.descriptions.voxtralSmall",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "mic",
    inputs: ["audio"],
    outputs: ["text"],
    utilities: [ModelUtility.STT],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.VOXTRAL_SMALL_TRANSCRIBE_3_1,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "mistralai/voxtral-small-transcribe-3-1",
        creditCostPerSecond: 0.006667, // updated: 2026-12-31 from openrouter-audio-api ($0.004/min)
      },
    ],
  },
  [SttModelId.VOXTRAL_MINI_TRANSCRIBE_3_1]: {
    name: "Voxtral Mini Transcribe 3.1",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "mistralAI",
    description: "speechToText.models.descriptions.voxtralMini31",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "mic",
    inputs: ["audio"],
    outputs: ["text"],
    utilities: [ModelUtility.STT],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.VOXTRAL_MINI_TRANSCRIBE_3_1,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "mistralai/voxtral-mini-transcribe-3-1",
        creditCostPerSecond: 0.005833, // updated: 2026-12-31 from openrouter-audio-api ($0.0035/min)
      },
    ],
  },
  [SttModelId.VOXTRAL_MINI_TRANSCRIBE]: {
    name: "Voxtral Mini Transcribe",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "mistralAI",
    description: "speechToText.models.descriptions.voxtralMini",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "mic",
    inputs: ["audio"], // updated: 2026-11-09 from stt-deterministic
    outputs: ["text"], // updated: 2026-11-09 from stt-deterministic
    utilities: [ModelUtility.LEGACY, ModelUtility.STT],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.VOXTRAL_MINI_TRANSCRIBE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "voxtral-mini-transcribe-3-0",
        creditCostPerSecond: 0.006417, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.00385/min)
      },
      {
        id: SttModelId.VOXTRAL_MINI_TRANSCRIBE,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "voxtral-mini-transcribe",
        creditCostPerSecond: 0.0103, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [SttModelId.NEMOTRON_ASR]: {
    name: "Nemotron ASR",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "nvidia",
    description: "speechToText.models.descriptions.nemotronAsr",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "mic",
    inputs: ["audio"], // updated: 2026-11-09 from stt-deterministic
    outputs: ["text"], // updated: 2026-11-09 from stt-deterministic
    utilities: [ModelUtility.STT, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.NEMOTRON_ASR,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "nvidia/nemotron-asr-multilingual/asr",
        creditCostPerSecond: 0.02267, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.0136/min)
      },
      {
        id: SttModelId.NEMOTRON_ASR,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "nemotron-asr",
        creditCostPerSecond: 0.0364, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [SttModelId.GPT4O_MINI_TRANSCRIBE]: {
    name: "GPT-4o Mini Transcribe",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "openAI",
    description: "speechToText.models.descriptions.gpt4oMiniTranscribe",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "mic",
    inputs: ["audio"], // updated: 2026-11-09 from stt-deterministic
    outputs: ["text"], // updated: 2026-11-09 from stt-deterministic
    utilities: [ModelUtility.STT],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.GPT4O_MINI_TRANSCRIBE,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "gpt-4o-mini-transcribe",
        creditCostPerSecond: 0.0085, // updated: 2026-11-13 from nano-gpt.com/api/v1/audio-models ($0.0051/min)
      },
      {
        id: SttModelId.GPT4O_MINI_TRANSCRIBE,
        apiProvider: ApiProvider.UNBOTTLED,
        providerModel: "gpt4o-mini-transcribe",
        creditCostPerSecond: 0.0137, // updated: 2026-12-04 from unbottled.ai
      },
    ],
  },
  [SttModelId.QWEN3_ASR_0_6B]: {
    name: "Qwen3 ASR 0.6B",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "alibaba",
    description: "speechToText.models.descriptions.qwen3Asr",
    contextWindow: 0,
    parameterCount: 0.6,
    icon: "mic",
    inputs: ["audio"],
    outputs: ["text"],
    utilities: [ModelUtility.STT],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.QWEN3_ASR_0_6B,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "qwen/qwen3-asr-0.6b",
        creditCostPerSecond: 0.000333, // updated: 2026-11-24 from nano-gpt.com/api/v1/audio-models ($0.0001998/min)
        roundUpAudioSeconds: true,
      },
    ],
  },
  [SttModelId.PARAKEET_TDT_V3]: {
    name: "Parakeet TDT v3",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "nvidia",
    description: "speechToText.models.descriptions.parakeetV3",
    contextWindow: 0,
    parameterCount: 0.6,
    icon: "mic",
    inputs: ["audio"],
    outputs: ["text"],
    utilities: [ModelUtility.STT],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.PARAKEET_TDT_V3,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "nvidia/parakeet-tdt-0.6b-v3",
        creditCostPerSecond: 0.0025, // updated: 2026-11-24 from openrouter-audio-api (up to $0.0015/min)
      },
    ],
  },
  [SttModelId.NEMOTRON_3_5_TRANSCRIBE]: {
    name: "Nemotron 3.5 Transcribe",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "nvidia",
    description: "speechToText.models.descriptions.nemotron35Transcribe",
    contextWindow: 0,
    parameterCount: 30,
    icon: "mic",
    inputs: ["audio"],
    outputs: ["text"],
    utilities: [ModelUtility.STT],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.NEMOTRON_3_5_TRANSCRIBE,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "nvidia/nemotron-3.5-transcribe",
        creditCostPerSecond: 0.00333, // updated: 2026-11-24 from openrouter-audio-api (up to $0.001998/min)
      },
    ],
  },
  [SttModelId.COHERE_TRANSCRIBE_2]: {
    name: "Cohere Transcribe 2",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "cohere",
    description: "speechToText.models.descriptions.cohereTranscribe2",
    contextWindow: 0,
    parameterCount: 2,
    icon: "mic",
    inputs: ["audio"],
    outputs: ["text"],
    utilities: [ModelUtility.STT],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.COHERE_TRANSCRIBE_2,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "cohere/transcribe-2",
        creditCostPerSecond: 0.0025, // updated: 2026-12-16 from openrouter-audio-api
      },
    ],
  },
  [SttModelId.COHERE_TRANSCRIBE_2_NANO]: {
    name: "Cohere Transcribe 2 Nano",
    commercialUse: commercialUse.allowed(CommercialUseReason.OPEN_LICENSE),
    by: "cohere",
    description: "speechToText.models.descriptions.cohereTranscribe2Nano",
    contextWindow: 0,
    parameterCount: 0.45,
    icon: "mic",
    inputs: ["audio"],
    outputs: ["text"],
    utilities: [ModelUtility.STT, ModelUtility.FAST],
    supportsTools: false,
    intelligence: IntelligenceLevel.QUICK,
    content: ContentLevel.OPEN,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.COHERE_TRANSCRIBE_2_NANO,
        apiProvider: ApiProvider.OPENROUTER,
        providerModel: "cohere/transcribe-2-nano",
        creditCostPerSecond: 0.000833, // updated: 2026-12-16 from openrouter-audio-api
      },
    ],
  },
  [SttModelId.GEMINI_TRANSCRIBE_1]: {
    name: "Gemini Transcribe 1",
    commercialUse: commercialUse.allowed(CommercialUseReason.PROVIDER_TERMS),
    by: "google",
    description: "speechToText.models.descriptions.geminiTranscribe1",
    contextWindow: 0,
    parameterCount: undefined,
    icon: "mic",
    inputs: ["audio"],
    outputs: ["text"],
    utilities: [ModelUtility.STT],
    supportsTools: false,
    intelligence: IntelligenceLevel.SMART,
    content: ContentLevel.MAINSTREAM,
    features: {
      ...defaultFeatures,
      streaming: false,
      toolCalling: false,
    },
    providers: [
      {
        id: SttModelId.GEMINI_TRANSCRIBE_1,
        apiProvider: ApiProvider.NANO_GPT,
        providerModel: "gemini-transcribe-1",
        creditCostPerSecond: 0.005333333333333333, // updated: 2026-12-16 from nano-gpt-api ($0.0032/min estimate)
        variablePrice: true,
      },
    ],
  },
};

export type SttModelOption = ModelOptionSttBased & { id: SttModelId };

function buildSttOption(
  modelId: SttModelId,
  def: ModelDefinition,
  provider: ModelProviderConfigSttBased,
): SttModelOption {
  return {
    id: modelId,
    name: def.name,
    provider: def.by,
    apiProvider: provider.apiProvider,
    description: def.description,
    parameterCount: def.parameterCount,
    contextWindow: def.contextWindow,
    icon: def.icon,
    providerModel: provider.providerModel,
    utilities: def.utilities,
    supportsTools: def.supportsTools,
    intelligence: def.intelligence,
    content: def.content,
    features: def.features,
    weaknesses: def.weaknesses,
    adminOnly: provider.adminOnly,
    inputs: def.inputs,
    outputs: def.outputs,
    voiceMeta: def.voiceMeta,
    commercialUse: def.commercialUse,
    creditCostPerSecond: provider.creditCostPerSecond,
    minimumCreditsPerRequest: provider.minimumCreditsPerRequest,
    variablePrice: provider.variablePrice,
    roundUpAudioSeconds: provider.roundUpAudioSeconds,
  };
}

function isSttProviderConfig(
  provider: ModelDefinition["providers"][number],
): provider is ModelProviderConfigSttBased {
  return (
    "creditCostPerSecond" in provider && !("defaultDurationSeconds" in provider)
  );
}

function buildSttModelOptions(): SttModelOption[] {
  const result: SttModelOption[] = [];
  for (const modelId of Object.values(SttModelId)) {
    const def = sttModelDefinitions[modelId];
    const sortedProviders = [...def.providers].toSorted(
      (a, b) => getProviderPrice(a) - getProviderPrice(b),
    );
    for (const provider of sortedProviders) {
      if (isSttProviderConfig(provider) && isProviderSellable(def, provider)) {
        result.push(buildSttOption(modelId, def, provider));
      }
    }
  }
  return result;
}

export const sttModelOptions: SttModelOption[] = buildSttModelOptions();

/** Use the selected route, or the same default route as the model catalog. */
export function hasVariableSttPrice(
  modelId: string,
  apiProvider?: ApiProvider,
): boolean {
  return (
    sttModelOptions.find((option) => {
      const optionId: string = option.id;
      return (
        optionId === modelId &&
        (apiProvider === undefined || option.apiProvider === apiProvider)
      );
    })?.variablePrice === true
  );
}

/** One transcribed chunk as the provider reported it. */
export interface SttChunkUsage {
  /** Seconds of audio (0 when the provider did not say) */
  duration: number;
  /** What the provider charged us in USD, when it reports that */
  providerCostUsd: number | undefined;
}

/**
 * Credits for a transcription. Per chunk the provider's real cost wins (like
 * OpenRouter's usage.cost); otherwise the route's own per-second rate x the
 * reported duration, never below the route's per-request floor; a chunk with
 * neither is charged one second (or the floor). The sum is rounded once.
 */
export function calculateSttCharge(
  option: SttPriceRoute,
  chunks: readonly SttChunkUsage[],
): {
  credits: number;
  providerCostChunks: number;
  minimumChunks: number;
  upstreamCostUsd: number;
  fallbackCostUsd: number;
} {
  let exactCredits = 0;
  let listedCredits = 0;
  let providerCostChunks = 0;
  let minimumChunks = 0;
  let upstreamCostUsd = 0;
  let fallbackCostUsd = 0;
  const minimumPerRequest = option.minimumCreditsPerRequest ?? 0;
  for (const chunk of chunks) {
    // A chunk of unknown length is charged as one second.
    const seconds = chunk.duration > 0 ? chunk.duration : 1;
    listedCredits += sttRequestCredits(option, seconds);
    if (
      chunk.providerCostUsd !== undefined &&
      Number.isFinite(chunk.providerCostUsd) &&
      chunk.providerCostUsd > 0
    ) {
      exactCredits += providerUsdToCredits(
        chunk.providerCostUsd,
        option.apiProvider,
      );
      upstreamCostUsd += chunk.providerCostUsd;
      providerCostChunks++;
    } else {
      const audioSeconds = option.roundUpAudioSeconds
        ? Math.ceil(seconds)
        : seconds;
      const chunkCostUsd =
        Math.max(audioSeconds * option.creditCostPerSecond, minimumPerRequest) *
        CREDIT_VALUE_USD;
      exactCredits += providerUsdToCredits(chunkCostUsd, option.apiProvider);
      fallbackCostUsd += chunkCostUsd;
      if (!(chunk.duration > 0)) {
        minimumChunks++;
      }
    }
  }
  return {
    credits: settleReportedCost(exactCredits, roundMediaCost(listedCredits)),
    providerCostChunks,
    minimumChunks,
    upstreamCostUsd,
    fallbackCostUsd,
  };
}

/** Provider cost metadata for a completed STT transcription. */
export function buildSttUpstreamCost(
  apiProvider: ApiProvider,
  charge: Pick<
    ReturnType<typeof calculateSttCharge>,
    "upstreamCostUsd" | "fallbackCostUsd"
  >,
): UsageUpstreamCost | undefined {
  if (
    apiProvider === ApiProvider.UNBOTTLED ||
    !(charge.upstreamCostUsd > 0 || charge.fallbackCostUsd > 0)
  ) {
    return undefined;
  }
  return {
    upstreamCostUsd: charge.upstreamCostUsd,
    fallbackCostUsd: charge.fallbackCostUsd,
    upstreamProvider: null,
    billingBasis:
      charge.upstreamCostUsd > 0
        ? charge.fallbackCostUsd > 0
          ? "mixed"
          : "upstream_cost"
        : "token_price",
  };
}

// ============================================================
// STT MODEL SELECTION SCHEMA
// ============================================================

const sttManualModelSelectionSchema = z
  .object({
    selectionType: z.literal(ModelSelectionType.MANUAL),
    manualModelId: z.enum(SttModelId),
  })
  .merge(sharedFilterPropsSchema);
export type SttManualModelSelection = z.infer<
  typeof sttManualModelSelectionSchema
>;

/**
 * STT selection — explicit union + `z.ZodType<...>` annotation pins `z.output` to
 * the named type so consumers resolve it shallowly instead of re-deriving the
 * discriminated union (exceeds TS's instantiation-depth limit).
 */
export type SttModelSelection = SttManualModelSelection | FiltersModelSelection;

export const sttModelSelectionSchema: z.ZodType<SttModelSelection> =
  z.discriminatedUnion("selectionType", [
    sttManualModelSelectionSchema,
    filtersSelectionSchema,
  ]);

// ============================================================
// STT MODEL RESOLUTION
// ============================================================

export function filterSttModels(
  selection: SttModelSelection | null | undefined,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): SttModelOption[] {
  return filterRoleModels(sttModelOptions, selection, user, availability);
}

export function getBestSttModel(
  selection: SttModelSelection,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): SttModelOption | null {
  return filterSttModels(selection, user, availability)[0] ?? null;
}
