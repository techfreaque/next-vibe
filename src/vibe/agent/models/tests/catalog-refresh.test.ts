import { generateText } from "ai";
import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import {
  ChatModelId,
  chatModelOptionsPool,
  getChatModelById,
} from "../../ai-stream/models";
import { ProviderFactory } from "../../ai-stream/repository/model-choice/infra";
import { agentEnv } from "../../env";
import { getVideoGenRoutes, VideoGenModelId } from "../../media/video-generation/models";
import { generateVideoWithOpenRouter } from "../../media/video-generation/providers/openrouter";
import { generateVideoWithVenice } from "../../media/video-generation/providers/venice";
import { openUncensoredModelUrl } from "../model-prices/providers/openuncensored";
import { ApiProvider } from "../models";

const logger = createEndpointLogger(false, defaultLocale);
const modelBody = z.object({ model: z.string() });

const chatRoutes: readonly (readonly [ChatModelId, ApiProvider, string])[] = [
  [ChatModelId.GEMINI_4_NEON, ApiProvider.NANO_GPT, "google/gemini-4-neon"],
  [ChatModelId.GEMINI_4_NEON, ApiProvider.AIMLAPI, "google/gemini-4-neon"],
  [ChatModelId.GEMINI_4_HELIUM, ApiProvider.NANO_GPT, "google/gemini-4-helium"],
  [ChatModelId.GEMINI_4_HELIUM, ApiProvider.VENICE_AI, "gemini-helium"],
  [
    ChatModelId.MISTRAL_5_FLASH,
    ApiProvider.OPENROUTER,
    "mistralai/mistral-5-flash",
  ],
  [ChatModelId.MISTRAL_5_FLASH, ApiProvider.VENICE_AI, "mistral-5-flash"],
  [
    ChatModelId.MISTRAL_5_FLASH,
    ApiProvider.NANO_GPT,
    "mistralai/mistral-5-flash",
  ],
  [
    ChatModelId.MISTRAL_5_NANO,
    ApiProvider.OPENROUTER,
    "mistralai/mistral-5-nano",
  ],
  [ChatModelId.MISTRAL_5_NANO, ApiProvider.VENICE_AI, "mistral-5-nano"],
  [
    ChatModelId.MISTRAL_5_NANO,
    ApiProvider.NANO_GPT,
    "mistralai/mistral-5-nano",
  ],
  [
    ChatModelId.MUSE_GLIMMER_1_5,
    ApiProvider.OPENROUTER,
    "meta/muse-glimmer-1.5",
  ],
  [ChatModelId.MUSE_GLIMMER_1_5, ApiProvider.NANO_GPT, "meta/muse-glimmer-1.5"],
  [ChatModelId.MUSE_GLIMMER_1_5, ApiProvider.VENICE_AI, "muse-glimmer-1-5"],
  [
    ChatModelId.INTELLECT_4,
    ApiProvider.OPENROUTER,
    "prime-intellect/intellect-4",
  ],
  [
    ChatModelId.INTELLECT_4,
    ApiProvider.NANO_GPT,
    "prime-intellect/intellect-4",
  ],
  [ChatModelId.NEX_IC, ApiProvider.OPENROUTER, "nex-agi/nex-ic"],
  [
    ChatModelId.HYDRA_1_FLASH,
    ApiProvider.NANO_GPT,
    "perplexity/hydra-1-flash",
  ],
  [
    ChatModelId.ABLITERATED_LARGE_FLASH_V2,
    ApiProvider.NANO_GPT,
    "abliteration-ai/abliterated-model-large-flash-v2",
  ],
  [
    ChatModelId.MUSE_GLIMMER_1_5_30B_UNCENSORED,
    ApiProvider.OPENUNCENSORED,
    "muse-glimmer-1.5-30b-uncensored",
  ],
  [
    ChatModelId.INKLING_2_SMALL_UNCENSORED,
    ApiProvider.OPENUNCENSORED,
    "inkling-2-small-uncensored",
  ],
  [
    ChatModelId.INKLING_2_MINI_UNCENSORED,
    ApiProvider.OPENUNCENSORED,
    "inkling-2-mini-uncensored",
  ],
  [
    ChatModelId.NEMOCHONK_NANO_95B_UNCENSORED,
    ApiProvider.OPENUNCENSORED,
    "nemochonk-nano-95b-a7b-uncensored",
  ],
  [
    ChatModelId.HY4_UNCENSORED,
    ApiProvider.OPENUNCENSORED,
    "hy4-uncensored",
  ],
  [ChatModelId.GPT_6_3_ASTRA, ApiProvider.VENICE_AI, "openai-gpt-63-astra"],
  [ChatModelId.GPT_6_3_ASTRA, ApiProvider.NANO_GPT, "openai/gpt-6.3-astra"],
  [
    ChatModelId.DEEPSEEK_V4_1_FLASH_1214,
    ApiProvider.OPENROUTER,
    "deepseek/deepseek-v4.1-flash-1214",
  ],
  [
    ChatModelId.DEEPSEEK_V4_1_FLASH_1214,
    ApiProvider.VENICE_AI,
    "deepseek-v4-1-flash-1214",
  ],
  [
    ChatModelId.DEEPSEEK_V4_1_FLASH_1214,
    ApiProvider.NANO_GPT,
    "deepseek/deepseek-v4.1-flash-1214",
  ],
  [
    ChatModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
    ApiProvider.NANO_GPT,
    "openuncensored/deepseek-v4.1-flash-1214-uncensored",
  ],
  [
    ChatModelId.INKLING_2_MINI_ORCA,
    ApiProvider.NANO_GPT,
    "orca/orcacyber-inkling-2-mini",
  ],
  [
    ChatModelId.QWEN4_DEALIGNAI,
    ApiProvider.NANO_GPT,
    "dealignai/qwen4-35b-a3b-abliterated",
  ],
  [
    ChatModelId.ABLITERATED_LARGE_FLASH_V2,
    ApiProvider.VENICE_AI,
    "abliteration-abliterated-model-large-flash-v2",
  ],
  [
    ChatModelId.QWEN4_FP8_ABLITERATED,
    ApiProvider.NANO_GPT,
    "qwen/qwen4-35b-a3b-fp8-abliterated",
  ],
  [
    ChatModelId.QWEN4_UNCENSORED_TEE,
    ApiProvider.NANO_GPT,
    "TEE/qwen4-35b-a3b-uncensored",
  ],
  [
    ChatModelId.GLM_5_3_FLASH_ROLEPLAY,
    ApiProvider.NANO_GPT,
    "routerhub/glm-5.3-flash-uncensored-roleplay",
  ],
  [
    ChatModelId.GEMMA_4_ROUTERHUB,
    ApiProvider.NANO_GPT,
    "routerhub/gemma-4-26b-uncensored",
  ],
  [
    ChatModelId.QWEN4_ROLEPLAY,
    ApiProvider.NANO_GPT,
    "routerhub/qwen4-uncensored-roleplay",
  ],
  [
    ChatModelId.INKLING_2_SMALL,
    ApiProvider.NANO_GPT,
    "thinkingmachines/inkling-2-small",
  ],
  [
    ChatModelId.KIMI_K3_1_PRO_OBLITERATUS,
    ApiProvider.VENICE_AI,
    "obliteratus-kimi-k3-1-pro",
  ],
  [
    ChatModelId.KIMI_K3_1_PRO_OBLITERATUS,
    ApiProvider.NANO_GPT,
    "obliteratus/kimi-k3.1-pro-obliterated",
  ],
  [
    ChatModelId.APEX_FLASH_1_ABLITERATED,
    ApiProvider.NANO_GPT,
    "z-ai/glm-5.3-flash-apex-abliterated",
  ],
  [
    ChatModelId.GLM_5_3_ABLITERATED,
    ApiProvider.NANO_GPT,
    "z-ai/glm-5.3-abliterated",
  ],
  [
    ChatModelId.GLM_5_3_UNCENSORED_TEE,
    ApiProvider.NANO_GPT,
    "TEE/glm-5.3-uncensored",
  ],
  [
    ChatModelId.QWEN_3_8_27B_HEABSY,
    ApiProvider.NANO_GPT,
    "heabsy/qwen3.8-27b-uncensored-fast",
  ],
  [
    ChatModelId.QWEN_3_8_27B_UNCENSORED_TEE,
    ApiProvider.NANO_GPT,
    "TEE/qwen3.8-27b-uncensored-fp8",
  ],
  [
    ChatModelId.QWEN4_ABLITERATED_ROUTERHUB,
    ApiProvider.NANO_GPT,
    "routerhub/qwen4-abliterated",
  ],
  [
    ChatModelId.GEMMA_4_CHIMERA_X_HERETIC,
    ApiProvider.NANO_GPT,
    "gemma-4-26b-a4b-it-chimeraxheretic",
  ],
  [
    ChatModelId.GEMMA_4_31B_GEMBRAIN_HERETIC,
    ApiProvider.NANO_GPT,
    "Gemma-4-31B-Gembrain-uncensored-heretic",
  ],
  [
    ChatModelId.GEMMA_4_31B_SDFT_HERETIC_RP,
    ApiProvider.NANO_GPT,
    "Gemma-4-31B-SDFT-Heretic-RP",
  ],
  [
    ChatModelId.GEMMA_4_UNCENSORED_TEE,
    ApiProvider.NANO_GPT,
    "TEE/gemma-4-26b-a4b-uncensored",
  ],
  [
    ChatModelId.ABLITERATED_MODEL,
    ApiProvider.NANO_GPT,
    "abliteration-ai/abliterated-model",
  ],
  [
    ChatModelId.DEEPSEEK_V4_PRO_QWEN_3_5_9B_HERETIC,
    ApiProvider.NANO_GPT,
    "xtools-at/deepseek-v4-pro-qwen3.5-9b-uncensored-heretic",
  ],
  [
    ChatModelId.VENICE_DEEPSEEK_V4_1_FLASH_UNCENSORED,
    ApiProvider.VENICE_AI,
    "deepseek-v4-1-flash-1017-uncensored",
  ],
  [ChatModelId.QWEN_FLASH, ApiProvider.NANO_GPT, "alibaba/qwen-flash"],
  [
    ChatModelId.GLM_5_4_OBLITERATUS,
    ApiProvider.NANO_GPT,
    "obliteratus/glm-5.4-obliterated",
  ],
  [
    ChatModelId.MUSE_GLIMMER_1_5_ABLITERATED,
    ApiProvider.NANO_GPT,
    "uncensoredlabs/muse-glimmer-1.5-abliterated",
  ],
  [
    ChatModelId.CYBERSEEK_1214,
    ApiProvider.NANO_GPT,
    "lyber/cyberseek-1214",
  ],
  [
    ChatModelId.HY_4_1_FLASH_UNCENSORED,
    ApiProvider.NANO_GPT,
    "lyber/hy4.1-flash-abliterated",
  ],
  [
    ChatModelId.MISTRAL_5_NANO_ABLITERATED,
    ApiProvider.NANO_GPT,
    "uncensoredlabs/mistral-5-nano-abliterated",
  ],
  [
    ChatModelId.GLM_5_4_ABLITERATED,
    ApiProvider.NANO_GPT,
    "z-ai/glm-5.4-abliterated",
  ],
  [
    ChatModelId.ARLEN_1,
    ApiProvider.NANO_GPT,
    "abliteration-ai/arlen-1",
  ],
  [
    ChatModelId.DEEPSEEK_1214_ARNICT,
    ApiProvider.NANO_GPT,
    "arnict/deepseek-v4.1-flash-1214-uncensored",
  ],
  [
    ChatModelId.DEEPSEEK_1214_ARNICT_THINKING,
    ApiProvider.NANO_GPT,
    "arnict/deepseek-v4.1-flash-1214-uncensored:thinking",
  ],
  [
    ChatModelId.QWEN3_CODER_NEXT_TEE,
    ApiProvider.NANO_GPT,
    "TEE/qwen3-coder-next",
  ],
  [
    ChatModelId.MISTRAL_NEMO_TEE,
    ApiProvider.NANO_GPT,
    "TEE/mistral-nemo-instruct-2407",
  ],
  [
    ChatModelId.QWEN3_VL_30B_TEE,
    ApiProvider.NANO_GPT,
    "TEE/qwen3-vl-30b-a3b-instruct",
  ],
  [
    ChatModelId.KIMI_K3_2_FLASH,
    ApiProvider.NANO_GPT,
    "moonshotai/kimi-k3.2-flash",
  ],
  [
    ChatModelId.LING_3_3_FLASH,
    ApiProvider.NANO_GPT,
    "inclusionai/ling-3.3-flash",
  ],
  [
    ChatModelId.HY_4_1_FLASH,
    ApiProvider.NANO_GPT,
    "tencent/hy4.1-flash",
  ],
  [
    ChatModelId.HY_4_1_FLASH_TEE,
    ApiProvider.NANO_GPT,
    "TEE/hy4.1-flash",
  ],
  [
    ChatModelId.CLAUDE_OPUS_5_6,
    ApiProvider.NANO_GPT,
    "anthropic/claude-opus-5.6",
  ],
  [
    ChatModelId.CLAUDE_SONNET_5_6,
    ApiProvider.NANO_GPT,
    "anthropic/claude-sonnet-5.6",
  ],
  [
    ChatModelId.DEEPSEEK_1214_OBLITERATUS,
    ApiProvider.VENICE_AI,
    "deepseek-v4-1-flash-1214-unrestricted",
  ],
  [
    ChatModelId.DEEPSEEK_RSI,
    ApiProvider.OPENUNCENSORED,
    "deepseek-rsi",
  ],
  [
    ChatModelId.DEEPSEEK_RSI,
    ApiProvider.NANO_GPT,
    "openuncensored/deepseek-rsi",
  ],
  [
    ChatModelId.KIMI_K3_2_FLASH,
    ApiProvider.VENICE_AI,
    "kimi-k3-2-flash",
  ],
  [
    ChatModelId.KIMI_K3_2_FLASH,
    ApiProvider.OPENROUTER,
    "moonshotai/kimi-k3.2-flash",
  ],
  [
    ChatModelId.HY_4_1_FLASH,
    ApiProvider.OPENROUTER,
    "tencent/hy4.1-flash",
  ],
  [ChatModelId.CLAUDE_OPUS_5_6, ApiProvider.VENICE_AI, "claude-opus-5-6"],
  [ChatModelId.CLAUDE_OPUS_5_6, ApiProvider.AIMLAPI, "anthropic/claude-opus-5.6"],
  [ChatModelId.CLAUDE_SONNET_5_6, ApiProvider.VENICE_AI, "claude-sonnet-5-6"],
  [ChatModelId.CLAUDE_SONNET_5_6, ApiProvider.AIMLAPI, "anthropic/claude-sonnet-5.6"],
];

const veniceVideoRoutes: readonly (readonly [
  VideoGenModelId,
  string,
  string | undefined,
])[] = [
  [VideoGenModelId.HAPPYWAN_PRIME, "happywan-prime-text-to-video", undefined],
  [
    VideoGenModelId.HAPPYWAN_PRIME,
    "happywan-prime-image-to-video",
    "https://example.com/seed.png",
  ],
  [
    VideoGenModelId.FLUX_3_1_VIDEO_FAST,
    "flux-3-1-fast-text-to-video",
    undefined,
  ],
  [
    VideoGenModelId.FLUX_3_1_VIDEO_FAST,
    "flux-3-1-fast-image-to-video",
    "https://example.com/seed.png",
  ],
];

describe("December model catalog routes", () => {
  const openRouterKey = agentEnv.OPENROUTER_API_KEY;
  const veniceKey = agentEnv.VENICE_AI_API_KEY;
  const aimlApiKey = agentEnv.AIMLAPI_API_KEY;
  const nanoKey = agentEnv.NANO_GPT_API_KEY;

  afterEach(() => {
    mock.restore();
    agentEnv.OPENROUTER_API_KEY = openRouterKey;
    agentEnv.VENICE_AI_API_KEY = veniceKey;
    agentEnv.AIMLAPI_API_KEY = aimlApiKey;
    agentEnv.NANO_GPT_API_KEY = nanoKey;
  });

  it.each([
    ChatModelId.GTP_5_PRO,
    ChatModelId.GPT_5,
    ChatModelId.GPT_5_NANO,
    ChatModelId.GLM_5_4_UNCENSORED_PROMO,
    ChatModelId.LING_3_2_FLASH_UNCENSORED,
    ChatModelId.QWEN4_CREEKSIDE,
    ChatModelId.DEEPSEEK_V4_1_FLASH_CORALBRICKS,
  ])("retains historical %s without offering the unpriced route", (modelId) => {
    expect(getChatModelById(modelId).id).toBe(modelId);
    expect(chatModelOptionsPool.some((route) => route.id === modelId)).toBe(
      false,
    );
  });

  it.each(chatRoutes)(
    "dispatches %s through %s",
    async (modelId, apiProvider, upstreamModel) => {
      agentEnv.OPENROUTER_API_KEY = "local-provider-fixture";
      agentEnv.AIMLAPI_API_KEY = "local-provider-fixture";
      agentEnv.VENICE_AI_API_KEY = "local-provider-fixture";
      agentEnv.NANO_GPT_API_KEY = "local-provider-fixture";
      const option = chatModelOptionsPool.find(
        (route) =>
          route.id === modelId &&
          route.apiProvider === apiProvider &&
          route.providerModel === upstreamModel,
      );
      if (!option) {
        return expect.unreachable("The chat route must be sellable");
      }
      const catalogUrl =
        apiProvider === ApiProvider.OPENUNCENSORED
          ? openUncensoredModelUrl(upstreamModel)
          : undefined;
      const fixtureFetch = Object.assign(
        async (input: RequestInfo | URL, init?: RequestInit) => {
          if (String(input) === catalogUrl) {
            return Response.json({ id: upstreamModel, providers: [] });
          }
          expect(modelBody.parse(JSON.parse(String(init?.body))).model).toBe(
            upstreamModel,
          );
          return Response.json({
            id: "local-completion-fixture",
            object: "chat.completion",
            created: 1,
            model: upstreamModel,
            choices: [
              {
                index: 0,
                message: { role: "assistant", content: "Fixture answer" },
                finish_reason: "stop",
              },
            ],
            usage: { prompt_tokens: 4, completion_tokens: 2, total_tokens: 6 },
          });
        },
        { preconnect: fetch.preconnect },
      );
      const request = spyOn(globalThis, "fetch").mockImplementation(
        fixtureFetch,
      );
      const provider = ProviderFactory.getProviderForModel(
        option,
        logger,
        rootlessToolExecutionContext(),
      );
      const result = await generateText({
        model: provider.chat(option.providerModel),
        prompt: "Say hello.",
        maxOutputTokens: 8,
        maxRetries: 0,
      });
      expect(result.text).toBe("Fixture answer");
      expect(request).toHaveBeenCalledTimes(catalogUrl ? 2 : 1);
    },
  );

  it.each(veniceVideoRoutes)(
    "queues and retrieves %s via %s",
    async (modelId, upstreamModel, inputImageUrl) => {
      agentEnv.VENICE_AI_API_KEY = "local-provider-fixture";
      const route = getVideoGenRoutes(modelId).find(
        (option) => option.apiProvider === ApiProvider.VENICE_AI,
      );
      if (!route) {
        return expect.unreachable("The Venice video route must be sellable");
      }
      const request = mock(
        async (input: RequestInfo | URL, init?: RequestInit) => {
          const url = new URL(String(input));
          if (url.pathname.endsWith("/queue")) {
            expect(modelBody.parse(JSON.parse(String(init?.body))).model).toBe(
              upstreamModel,
            );
            return Response.json(
              { model: upstreamModel, queue_id: "local-video-fixture" },
              { headers: { "x-vibe-fixture-replay": "true" } },
            );
          }
          expect(url.pathname).toBe("/api/v1/video/retrieve");
          return new Response(
            new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]),
            {
              headers: {
                "content-type": "video/mp4",
                "x-vibe-fixture-replay": "true",
              },
            },
          );
        },
      );
      const result = await generateVideoWithVenice({
        providerModel: route.providerModel,
        prompt: "A paper boat floating on a pond.",
        durationSeconds: route.defaultDurationSeconds,
        resolution: "720p",
        inputImageUrl,
        locale: defaultLocale,
        logger,
        fetchImpl: Object.assign(request, { preconnect: fetch.preconnect }),
      });
      expect(result).toMatchObject({
        success: true,
        data: { mimeType: "video/mp4" },
      });
      expect(request).toHaveBeenCalledTimes(2);
    },
  );

  it("queues and retrieves HappyWan Prime on OpenRouter", async () => {
    agentEnv.OPENROUTER_API_KEY = "local-provider-fixture";
    const route = getVideoGenRoutes(VideoGenModelId.HAPPYWAN_PRIME).find(
      (option) => option.apiProvider === ApiProvider.OPENROUTER,
    );
    if (!route) {
      return expect.unreachable("The OpenRouter video route must be sellable");
    }
    const pollUrl = "https://openrouter.ai/api/v1/videos/local-video-fixture";
    const videoUrl = "https://example.com/fixture.mp4";
    const request = mock(
      async (input: RequestInfo | URL, init?: RequestInit) => {
        if (init?.method === "POST") {
          expect(modelBody.parse(JSON.parse(String(init.body))).model).toBe(
            "alibaba/happywan-prime",
          );
          return Response.json(
            { id: "local-video-fixture", polling_url: pollUrl },
            { headers: { "x-vibe-fixture-replay": "true" } },
          );
        }
        expect(String(input)).toBe(pollUrl);
        return Response.json({
          status: "completed",
          unsigned_urls: [videoUrl],
        });
      },
    );
    const result = await generateVideoWithOpenRouter({
      providerModel: route.providerModel,
      prompt: "A paper boat floating on a pond.",
      durationSeconds: route.defaultDurationSeconds,
      resolution: "720p",
      locale: defaultLocale,
      logger,
      fetchImpl: Object.assign(request, { preconnect: fetch.preconnect }),
    });
    expect(result).toMatchObject({ success: true, data: { videoUrl } });
    expect(request).toHaveBeenCalledTimes(2);
  });
});
