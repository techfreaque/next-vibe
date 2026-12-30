import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import * as receipts from "../../ai-stream/provider-costs/recorder";
import { parseMp3 } from "../audio-concat/mp3";
import { agentEnv } from "../../env";
import type { AgentEnvAvailability } from "../../availability/env-availability";
import { ApiProvider } from "../../models/models";
import { ModelSelectionType } from "../../skills/enum";
import { aimlapiSafetyIdentifier } from "../shared/aimlapi-safety-identifier";
import { scopedTranslation } from "./i18n";
import { getBestTtsModel, TtsModelId } from "./models";
import type { TtsFetchImpl } from "./provider-retry";
import { TtsSynthesis } from "./synthesis";
import { VOICE_CLONE_ROUTES } from "./voices/clone-models";

const { t } = scopedTranslation.scopedT(defaultLocale);
const logger = createEndpointLogger(false, defaultLocale);
const text = "Olá! Esta é uma demonstração de síntese de voz em português.";
const nanoSpeech = "https://api.nano-gpt.com/api/v1/audio/speech";
const openAiSpeech = "https://api.openai.com/v1/audio/speech";
const openRouterSpeech = "https://openrouter.ai/api/v1/audio/speech";
const edenSpeech = "https://api.edenai.run/v3/universal-ai";
const audioUrl = "https://audio.example.test/fixture.mp3";
const user: JWTPublicPayloadType = {
  isPublic: true,
  roles: [UserPermissionRole.PUBLIC],
  leadId: "test-lead",
};
const availability: AgentEnvAvailability = {
  nanoGPT: true,
  openAiTts: true,
  edenAiTts: false,
  openRouter: false,
  elevenlabs: false,
  claudeCode: false,
  voice: false,
  braveSearch: false,
  mojeekSearch: false,
  yepSearch: false,
  kagiSearch: false,
  anySearch: false,
  uncensoredAI: false,
  freedomGPT: false,
  gabAI: false,
  veniceAI: false,
  scrappey: false,
  openAiImages: false,
  openAiStt: false,
  replicate: false,
  falAi: false,
  modelsLab: false,
  edenAiStt: false,
  deepgram: false,
  unbottledSystem: false,
  unbottledForce: false,
};

const restricted = (): Response =>
  Response.json(
    {
      error: {
        code: "restricted_jurisdiction",
        type: "permission_error",
        message: "Service is not available in your region.",
      },
    },
    { status: 403 },
  );

const audio = (): Response =>
  new Response(new Uint8Array([0x49, 0x44, 0x33]), {
    headers: { "content-type": "audio/mpeg", "x-request-id": "tts_fixture_id" },
  });

function run(
  fetchImpl: TtsFetchImpl,
  options: Partial<Parameters<typeof TtsSynthesis.run>[0]> = {},
  voiceId = TtsModelId.GEMINI_PUCK,
): ReturnType<typeof TtsSynthesis.run> {
  const configured = options.availability ?? availability;
  const selection = {
    selectionType: ModelSelectionType.MANUAL,
    manualModelId: voiceId,
  } satisfies Parameters<typeof getBestTtsModel>[0];
  const primary = getBestTtsModel(selection, user, configured);
  if (!primary) {
    return Promise.resolve(
      fail({
        message: t("post.errors.noTtsProviderConfigured"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      }),
    );
  }
  return TtsSynthesis.run({
    primary,
    user,
    availability: configured,
    selection,
    logger,
    t,
    text,
    language: "en",
    fetchImpl,
    output: {},
    signal: new AbortController().signal,
    caller: { kind: "endpoint", hasHttpRequest: true, hasToolCall: false },
    authorizeFallback: async () => undefined,
    ...options,
  });
}

describe("shared TTS synthesis: same-voice failover", () => {
  const original = {
    nano: agentEnv.NANO_GPT_API_KEY,
    openAi: agentEnv.OPENAI_API_KEY,
    openRouter: agentEnv.OPENROUTER_API_KEY,
    eden: agentEnv.EDEN_AI_API_KEY,
  };

  beforeEach(() => {
    agentEnv.NANO_GPT_API_KEY = "fixture-only";
    agentEnv.OPENAI_API_KEY = "fixture-only";
    agentEnv.OPENROUTER_API_KEY = "fixture-only";
    agentEnv.EDEN_AI_API_KEY = "fixture-only";
  });

  afterEach(() => {
    agentEnv.NANO_GPT_API_KEY = original.nano;
    agentEnv.OPENAI_API_KEY = original.openAi;
    agentEnv.OPENROUTER_API_KEY = original.openRouter;
    agentEnv.EDEN_AI_API_KEY = original.eden;
  });

  it("names the hashed end user to NanoGPT and to no other speech provider", async () => {
    const sent: [string, string | null][] = [];
    await run(async (url, init) => {
      sent.push([String(url), new Headers(init?.headers).get("x-end-user-id")]);
      return url === nanoSpeech ? restricted() : audio();
    });
    expect(sent.find(([url]) => url === nanoSpeech)?.[1]).toBe(
      aimlapiSafetyIdentifier(user),
    );
    expect(sent.filter(([url, id]) => url !== nanoSpeech && id)).toEqual([]);
  });

  it.each(["mp3", "pcm"] as const)(
    "splits the OpenRouter Orpheus input and joins %s in order",
    async (format) => {
      const input = `${"a".repeat(299)}😀${"b".repeat(49)}`;
      const received: string[] = [];
      const requestSchema = z.object({
        input: z.string().max(300),
        voice: z.literal("leo"),
        response_format: z.literal(format),
      });
      const result = await run(
        async (url, init) => {
          if (url === "https://openrouter.ai/api/v1/generation?id=gen-tts-1") {
            return Response.json({ data: { total_cost: 0.003 } });
          }
          if (url === "https://openrouter.ai/api/v1/generation?id=gen-tts-2") {
            return Response.json({ data: { total_cost: 0.002 } });
          }
          expect(url).toBe(openRouterSpeech);
          const parsed = requestSchema.parse(JSON.parse(String(init?.body)));
          received.push(parsed.input);
          const encoded =
            format === "pcm"
              ? new Uint8Array([received.length, 0])
              : new Uint8Array(417);
          if (format === "mp3") {
            encoded.set([0xff, 0xfb, 0x90, 0xc0, received.length]);
          }
          return new Response(encoded, {
            headers: {
              "content-type": format === "pcm" ? "audio/pcm" : "audio/mpeg",
              "x-generation-id": `gen-tts-${received.length}`,
            },
          });
        },
        {
          text: input,
          output: { format },
          availability: { ...availability, openRouter: true },
        },
        TtsModelId.ORPHEUS_LEO,
      );

      expect(received).toEqual(["a".repeat(299), `😀${"b".repeat(49)}`]);
      expect(result.success).toBe(true);
      if (!result.success) {
        return;
      }
      expect(result.data.providerJobId).toBe("gen-tts-1");
      expect(result.data.providerJobIds).toEqual(["gen-tts-1", "gen-tts-2"]);
      expect(result.data.providerCostUsd).toBeCloseTo(0.005, 9);
      const encoded = result.data.audioUrl.split(",")[1] ?? "";
      const bytes = Buffer.from(encoded, "base64");
      if (format === "pcm") {
        expect([...bytes]).toEqual([1, 0, 2, 0]);
      } else {
        expect(parseMp3(bytes)?.frames.map((frame) => frame[4])).toEqual([
          1, 2,
        ]);
      }
    },
  );

  it.each([
    [
      TtsModelId.INWORLD_MAX_JULIA,
      "en",
      nanoSpeech,
      "inworld-tts-1.5-max",
      "Julia",
    ],
    [
      TtsModelId.VOXTRAL_MARIE_NEUTRAL,
      "fr-FR",
      openRouterSpeech,
      "mistralai/voxtral-mini-tts-3-0",
      "fr_marie_neutral",
    ],
    [
      TtsModelId.MAI_DE_DE_MIA,
      "de-DE",
      nanoSpeech,
      "microsoft/mai-voice-2.1",
      "de-DE-Mia:MAI-Voice-2.1",
    ],
  ] satisfies [TtsModelId, string, string, string, string][])(
    "sends %s to its own model and rejects an explicit incompatible language",
    async (voiceId, requestedLanguage, url, model, voice) => {
      const configured = { ...availability, openRouter: true };
      const request = {
        selection: {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: voiceId,
        },
        user,
        availability: configured,
        output: {},
        requireMatchingVoice: true,
        requestedLanguage,
      } satisfies Parameters<typeof TtsSynthesis.resolvePrimaryWithReason>[0];
      expect(TtsSynthesis.resolvePrimaryWithReason(request).primary?.id).toBe(
        voiceId,
      );
      expect(
        TtsSynthesis.resolvePrimaryWithReason({
          ...request,
          requestedLanguage: requestedLanguage === "de-DE" ? "fr-FR" : "de-DE",
        }),
      ).toMatchObject({
        primary: null,
        failureReason: "voice-language-mismatch",
      });
      const fetchImpl: TtsFetchImpl = async (target, init) => {
        expect(target).toBe(url);
        expect(init?.body).toBe(
          JSON.stringify({
            model,
            input: text,
            voice,
            response_format: "mp3",
          }),
        );
        return audio();
      };
      const result = await run(
        fetchImpl,
        { availability: configured, requestedLanguage },
        voiceId,
      );
      expect(result.success && result.data.model.id).toBe(voiceId);
      expect(result.success && result.data.audioUrl).toBe(
        "data:audio/mpeg;base64,SUQz",
      );
    },
  );

  it.each([false, true])(
    "keeps the Masha voice after its only gateway returns an empty 400 (matching voice required: %s)",
    async (requireMatchingVoice) => {
      const calls: string[] = [];
      const logError = spyOn(logger, "error").mockImplementation(() => undefined);
      try {
        const result = await run(
          async (url, init) => {
            calls.push(url);
            expect(init?.body).toContain(text);
            expect(init?.body).toContain("ru-RU-Masha:MAI-Voice-2.1");
            return new Response(null, { status: 400 });
          },
          {
            requestedLanguage: "ru-RU",
            requireMatchingVoice,
            availability: { ...availability, openRouter: true },
          },
          TtsModelId.MAI_RU_RU_MASHA,
        );
        // No other voice ever reads the text, with or without the flag.
        expect(calls).toEqual([openRouterSpeech]);
        expect(result.success).toBe(false);
        expect(logError).toHaveBeenCalledWith(
          "[TTS] Gateway speech API error",
          expect.objectContaining({ status: 400 }),
        );
      } finally {
        logError.mockRestore();
      }
    },
  );

  it("returns an input error when the gateway finds no speakable text", async () => {
    const detail =
      "input must contain speakable text (emojis and speaker tags are ignored).";
    const calls: string[] = [];
    const logError = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const result = await run(
        async (url) => {
          calls.push(url);
          return Response.json(
            { error: { code: 400, message: detail } },
            { status: 400 },
          );
        },
        { availability: { ...availability, openRouter: true } },
        TtsModelId.ELEVENLABS_GEORGE_V3,
      );

      expect(calls).toEqual([openRouterSpeech]);
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
        message: t("post.errors.noText"),
      });
      expect(logError).toHaveBeenCalledWith(
        "[TTS] Gateway speech API error",
        expect.objectContaining({ provider: "OpenRouter", status: 400 }),
      );
    } finally {
      logError.mockRestore();
    }
  });

  it.each(["😀", "[speaker: George] [whispers] …", "<speaker id='1'>1️⃣</speaker>"])(
    "rejects input with no speakable words or numbers before provider dispatch (%s)",
    async (input) => {
      const fetchSpeech = mock(async () => Response.error());
      const result = await run(fetchSpeech, { text: input });
      expect(fetchSpeech).not.toHaveBeenCalled();
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
        message: t("post.errors.noText"),
      });
    },
  );

  it("fails when a gateway returns a provider error with HTTP 200", async () => {
    const calls: string[] = [];
    const result = await run(async (url) => {
      calls.push(url);
      return Response.json({ error: { message: "Invalid voice" } });
    });
    expect(calls).toEqual([nanoSpeech]);
    expect(result).toMatchObject({
      success: false,
      message: t("post.errors.conversionFailed", { error: "Invalid voice" }),
    });
  });

  it("fails when the gateway closes the response without audio", async () => {
    const result = await run(
      async () =>
        new Response(null, {
          headers: { "content-type": "audio/mpeg" },
        }),
    );
    expect(result).toMatchObject({
      success: false,
      message: t("post.errors.noAudioUrl"),
    });
  });

  it("attributes only the in-flight portion of streaming speech to the final flush", async () => {
    let now = 100;
    const clock = spyOn(performance, "now").mockImplementation(() => now);
    const { signal: turnSignal } = new AbortController();
    const { signal: audioSignal } = new AbortController();
    try {
      let readAttempts:
        | ReturnType<typeof TtsSynthesis.observeStreamingFlush>
        | undefined;
      const generated = await run(
        async () => {
          now = 150;
          readAttempts = TtsSynthesis.observeStreamingFlush(turnSignal);
          now = 160;
          return audio();
        },
        {
          caller: { kind: "streaming", turnSignal, audioSignal, chunkIndex: 0 },
        },
      );
      expect(generated.success).toBe(true);
      expect(readAttempts?.()).toMatchObject([
        {
          provider: ApiProvider.NANO_GPT,
          requestId: "tts_fixture_id",
          elapsedMs: 10,
        },
      ]);
      expect(TtsSynthesis.observeStreamingFlush(turnSignal)()).toEqual([]);
    } finally {
      clock.mockRestore();
    }
  });

  it("keeps all speech attempts from a long final flush", async () => {
    const { signal: turnSignal } = new AbortController();
    const { signal: audioSignal } = new AbortController();
    const readAttempts = TtsSynthesis.observeStreamingFlush(turnSignal);
    for (let chunkIndex = 0; chunkIndex < 40; chunkIndex++) {
      const result = await run(async () => audio(), {
        caller: { kind: "streaming", turnSignal, audioSignal, chunkIndex },
      });
      expect(result.success).toBe(true);
    }
    expect(readAttempts()).toHaveLength(40);
  });

  it("correlates an interrupted audio body and delivers the fallback", async () => {
    const calls: string[] = [];
    const onAttempt = mock();
    let sentAudio = false;
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const result = await run(
        (url) => {
          calls.push(url);
          if (url === nanoSpeech) {
            return Promise.resolve(
              new Response(
                new ReadableStream({
                  pull(controller): void {
                    if (!sentAudio) {
                      sentAudio = true;
                      controller.enqueue(new Uint8Array([0x49, 0x44, 0x33]));
                      return;
                    }
                    controller.error(
                      new DOMException("body timeout", "TimeoutError"),
                    );
                  },
                }),
                { headers: { "x-request-id": "interrupted-audio-fixture" } },
              ),
            );
          }
          return Promise.resolve(audio());
        },
        { onAttempt, availability: { ...availability, openRouter: true } },
        TtsModelId.KOKORO_BELLA,
      );

      expect(calls).toEqual([nanoSpeech, openRouterSpeech]);
      expect(result).toMatchObject({
        success: true,
        data: { providerJobId: "tts_fixture_id" },
      });
      expect(onAttempt).toHaveBeenNthCalledWith(
        1,
        expect.objectContaining({
          provider: ApiProvider.NANO_GPT,
          requestId: "interrupted-audio-fixture",
          requestCount: 1,
          responseHeadersMs: expect.any(Number),
          firstBodyMs: expect.any(Number),
        }),
      );
      expect(onAttempt).toHaveBeenNthCalledWith(
        2,
        expect.objectContaining({
          provider: ApiProvider.OPENROUTER,
          requestId: "tts_fixture_id",
          requestCount: 1,
        }),
      );
      expect(error).toHaveBeenCalledWith(
        "[TTS] Synthesis attempt failed",
        expect.objectContaining({
          ttsRequestEvidence: expect.objectContaining({
            requestCount: 1,
            lastResponseStatus: 200,
            lastResponseAtMs: expect.any(Number),
            lastResponseBodyBytes: 3,
            lastResponseFirstBodyAtMs: expect.any(Number),
            lastResponseLastBodyAtMs: expect.any(Number),
            providerRequestId: "interrupted-audio-fixture",
            errorName: "TimeoutError",
            caller: "endpoint",
            inputChars: text.length,
          }),
        }),
      );
    } finally {
      error.mockRestore();
    }
  });

  it("distinguishes an unavailable voice catalog from an unsupported language", () => {
    const request = {
      selection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: TtsModelId.KOKORO_BELLA,
      },
      user,
      availability: { ...availability, openAiTts: false },
      requestedLanguage: "de",
      output: {},
    } satisfies Parameters<typeof TtsSynthesis.resolvePrimaryWithReason>[0];

    const mismatch = TtsSynthesis.resolvePrimaryWithReason(request);
    expect(mismatch).toMatchObject({
      primary: null,
      failureReason: "voice-language-mismatch",
    });
    // The refusal names voices that do speak German, never Bella herself.
    const capable =
      mismatch.primary === null ? mismatch.capableVoiceIds : [];
    expect(capable).toContain(TtsModelId.MAI_DE_DE_GRANT);
    expect(capable).not.toContain(TtsModelId.KOKORO_BELLA);
    expect(
      TtsSynthesis.languageRefusalMessage(t, {
        voiceId: TtsModelId.KOKORO_BELLA,
        language: "de",
        capableVoiceIds: capable,
      }),
    ).toContain("Bella (Kokoro)");
    expect(
      TtsSynthesis.resolvePrimaryWithReason({
        ...request,
        availability: { ...request.availability, nanoGPT: false },
      }),
    ).toEqual({
      primary: null,
      failureReason: "no-available-model",
      capableVoiceIds: [],
    });
    expect(
      TtsSynthesis.resolvePrimaryWithReason({
        ...request,
        requestedLanguage: "en",
      }).primary?.id,
    ).toBe(TtsModelId.KOKORO_BELLA);
  });

  it("never hands the text to another voice when the only route refuses", async () => {
    const calls: string[] = [];
    const result = await run(async (url, init) => {
      calls.push(url);
      expect(init?.body).toContain(text);
      return url === nanoSpeech ? restricted() : audio();
    });

    // Gemini Puck has one configured route; OpenAI Nova is never tried.
    expect(calls).toEqual([nanoSpeech]);
    expect(result.success).toBe(false);
    expect(result.message).toBe(t("post.errors.providerUnavailable"));
  });

  it("hints the requested Portuguese variant without rewriting text", async () => {
    for (const language of ["pt-PT", "pt-BR"]) {
      const result = await run(
        async (url, init) => {
          expect(url).toBe(nanoSpeech);
          expect(init?.body).toContain(text);
          expect(init?.body).toContain(
            language === "pt-PT"
              ? "European Portuguese"
              : "Brazilian Portuguese",
          );
          return audio();
        },
        { requestedLanguage: language },
      );
      expect(result.success).toBe(true);
    }
  });

  it("resolves a chosen voice to its own speaker's variant for the language", () => {
    const request = {
      selection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: TtsModelId.MAI_EN_US_GRANT,
      },
      user,
      availability: { ...availability, openRouter: true },
      output: {},
    } satisfies Parameters<typeof TtsSynthesis.resolvePrimaryWithReason>[0];
    for (const [requestedLanguage, variant] of [
      ["en", TtsModelId.MAI_EN_US_GRANT],
      ["de", TtsModelId.MAI_DE_DE_GRANT],
      ["de-AT", TtsModelId.MAI_DE_DE_GRANT],
      ["pl-PL", TtsModelId.MAI_PL_PL_GRANT],
      ["pt-PT", TtsModelId.MAI_PT_PT_GRANT],
      ["pt-BR", TtsModelId.MAI_PT_BR_GRANT],
    ] satisfies [string, TtsModelId][]) {
      expect(
        TtsSynthesis.resolvePrimary({ ...request, requestedLanguage })?.id,
      ).toBe(variant);
    }
    // No Grant speaks Slovak: refused with the voices that do, not swapped.
    const slovak = TtsSynthesis.resolvePrimaryWithReason({
      ...request,
      requestedLanguage: "sk",
    });
    expect(slovak).toMatchObject({
      primary: null,
      failureReason: "voice-language-mismatch",
    });
    expect(slovak.primary === null && slovak.capableVoiceIds.length).toBeGreaterThan(0);
    // An explicit request language takes only the named voice itself.
    expect(
      TtsSynthesis.resolvePrimaryWithReason({
        ...request,
        requestedLanguage: "de",
        requireMatchingVoice: true,
      }),
    ).toMatchObject({ primary: null, failureReason: "voice-language-mismatch" });
    // A voice without a configured route never becomes another voice.
    expect(
      TtsSynthesis.resolvePrimaryWithReason({
        ...request,
        availability,
        requestedLanguage: "en",
      }),
    ).toMatchObject({ primary: null, failureReason: "no-available-model" });
  });

  it("keeps the original voice when a second gateway serves it", async () => {
    const calls: string[] = [];
    const result = await run(
      async (url, init) => {
        calls.push(url);
        if (url === openAiSpeech) {
          return restricted();
        }
        if (url === edenSpeech) {
          expect(init?.body).toContain("nova");
          return Response.json({
            status: "success",
            cost: 0.001,
            public_id: "eden_fixture_id",
            output: { audio_resource_url: audioUrl },
          });
        }
        return audio();
      },
      { availability: { ...availability, edenAiTts: true } },
      TtsModelId.OPENAI_NOVA,
    );

    expect(calls).toEqual([openAiSpeech, edenSpeech, audioUrl]);
    expect(result.success && result.data.model.id).toBe(TtsModelId.OPENAI_NOVA);
    expect(result.success && result.data.model.apiProvider).toBe(
      ApiProvider.EDEN_AI_TTS,
    );
    expect(result.success && result.data.providerCostUsd).toBe(0.001);
  });

  it("keeps Eden's reported charge when the audio cannot be downloaded", async () => {
    const record = spyOn(receipts, "recordAbsorbedProviderCharge").mockResolvedValue(undefined);
    try {
      const result = await run(
        async (url) =>
          url === edenSpeech
            ? Response.json({
                status: "success",
                cost: 0.001,
                public_id: "eden-fixture",
                output: { audio_resource_url: audioUrl },
              })
            : new Response(null, { status: 404 }),
        { availability: { ...availability, openAiTts: false, edenAiTts: true } },
        TtsModelId.OPENAI_NOVA,
      );
      expect(result.success).toBe(false);
      expect(record).toHaveBeenCalledTimes(1);
      expect(record).toHaveBeenCalledWith(
        expect.objectContaining({
          apiProvider: ApiProvider.EDEN_AI_TTS,
          modelId: TtsModelId.OPENAI_NOVA,
          providerJobId: "eden-fixture",
          costSource: "provider-reported",
          costUsd: 0.001,
          absorptionReason: "nothing-delivered",
        }),
        expect.anything(),
      );
    } finally {
      record.mockRestore();
    }
  });

  it("reports unavailability after the same voice also fails on its second gateway", async () => {
    const calls: string[] = [];
    const result = await run(
      async (url) => {
        calls.push(url);
        return restricted();
      },
      { availability: { ...availability, openRouter: true } },
      TtsModelId.KOKORO_BELLA,
    );

    expect(calls).toEqual([nanoSpeech, openRouterSpeech]);
    expect(result.success).toBe(false);
    expect(result.message).toBe(t("post.errors.providerUnavailable"));
    expect(result.message).not.toContain("your region");
  });

  it("does not send text to a fallback that cannot honor the requested format", async () => {
    const calls: string[] = [];
    const result = await run(
      async (url) => {
        calls.push(url);
        return restricted();
      },
      {
        output: { format: "wav" },
        availability: { ...availability, openAiTts: false, edenAiTts: true },
      },
    );

    expect(calls).toEqual([nanoSpeech]);
    expect(result.message).toBe(t("post.errors.providerUnavailable"));
  });

  it("checks fallback eligibility before dispatching", async () => {
    const calls: string[] = [];
    const result = await run(
      async (url) => {
        calls.push(url);
        return restricted();
      },
      {
        availability: { ...availability, openRouter: true },
        authorizeFallback: async () =>
          fail({
            message: t("post.errors.balanceCheckFailed"),
            errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
          }),
      },
      TtsModelId.KOKORO_BELLA,
    );

    expect(calls).toEqual([nanoSpeech]);
    expect(result.message).toBe(t("post.errors.balanceCheckFailed"));
  });

  it("does not dispatch an alternate provider after cancellation", async () => {
    const calls: string[] = [];
    const controller = new AbortController();
    await run(
      async (url) => {
        calls.push(url);
        return restricted();
      },
      {
        availability: { ...availability, openRouter: true },
        signal: controller.signal,
        authorizeFallback: async () => {
          controller.abort();
          return undefined;
        },
      },
      TtsModelId.KOKORO_BELLA,
    );

    expect(calls).toEqual([nanoSpeech]);
  });

  it("does not start Eden synthesis for a queued chunk after its turn stops", async () => {
    const turn = new AbortController();
    const audioController = new AbortController();
    const signal = AbortSignal.any([turn.signal, audioController.signal]);
    turn.abort();
    const calls: string[] = [];

    const result = await run(
      async (url) => {
        calls.push(url);
        return new Response(null, { status: 400 });
      },
      {
        signal,
        caller: {
          kind: "streaming",
          turnSignal: turn.signal,
          audioSignal: audioController.signal,
          chunkIndex: 2,
        },
        availability: {
          ...availability,
          nanoGPT: false,
          openAiTts: false,
          edenAiTts: true,
        },
      },
      TtsModelId.OPENAI_NOVA,
    );

    expect(result.success).toBe(false);
    expect(calls).toEqual([]);
  });

  it("stops a gateway request cancelled for tool confirmation without recording a provider error", async () => {
    const turn = new AbortController();
    const logError = spyOn(logger, "error").mockImplementation(() => undefined);
    const logInfo = spyOn(logger, "info").mockImplementation(() => undefined);
    const fetchImpl = mock<TtsFetchImpl>((_url, init) => {
      const reason = new Error("tool_confirmation");
      turn.abort(reason);
      expect(init?.signal?.reason).toBe(reason);
      return Promise.reject(reason);
    });
    try {
      const result = await run(fetchImpl, {
        signal: turn.signal,
        caller: {
          kind: "streaming",
          turnSignal: turn.signal,
          audioSignal: new AbortController().signal,
          chunkIndex: 0,
        },
      });

      expect(result.success).toBe(false);
      expect(fetchImpl).toHaveBeenCalledTimes(1);
      expect(logError).not.toHaveBeenCalled();
      expect(logInfo).toHaveBeenCalledWith(
        "[TTS] Gateway speech request cancelled by its caller",
        expect.objectContaining({ provider: "NanoGPT", attempts: 1 }),
      );
    } finally {
      logError.mockRestore();
      logInfo.mockRestore();
    }
  });

  it("retains a genuine gateway failure when its caller stops concurrently", async () => {
    const controller = new AbortController();
    const logError = spyOn(logger, "error").mockImplementation(() => undefined);
    const fetchImpl = mock<TtsFetchImpl>(() => {
      controller.abort();
      return Promise.reject(new Error("socket hang up"));
    });
    try {
      const result = await run(fetchImpl, { signal: controller.signal });

      expect(result.success).toBe(false);
      expect(fetchImpl).toHaveBeenCalledTimes(1);
      expect(logError).toHaveBeenCalledWith(
        "[TTS] Gateway speech API network error",
        expect.objectContaining({
          provider: "NanoGPT",
          providerFailureClass: "upstream-network",
          error: "socket hang up",
          attempts: 1,
        }),
      );
    } finally {
      logError.mockRestore();
    }
  });

  it.each([true, false])(
    "distinguishes a cancelled clone response body from a concurrent transport failure (%s)",
    async (callerCancelled) => {
      const controller = new AbortController();
      const logError = spyOn(logger, "error").mockImplementation(() => undefined);
      const logInfo = spyOn(logger, "info").mockImplementation(() => undefined);
      const fetchImpl = mock<TtsFetchImpl>(async () => {
        const response = audio();
        spyOn(response, "arrayBuffer").mockImplementation(async () => {
          const reason = "superseded";
          controller.abort(reason);
          return Promise.reject(
            callerCancelled ? reason : new Error("socket hang up"),
          );
        });
        return response;
      });
      try {
        const result = await TtsSynthesis.runClone({
          text,
          voice: {
            id: "fixture-voice",
            name: "Fixture voice",
            referenceAudio: "data:audio/mpeg;base64,SUQz",
            transcript: null,
          },
          routes: VOICE_CLONE_ROUTES,
          logger,
          t,
          fetchImpl,
          output: {},
          signal: controller.signal,
        });

        expect(result.success).toBe(false);
        expect(fetchImpl).toHaveBeenCalledTimes(1);
        if (callerCancelled) {
          expect(logError).not.toHaveBeenCalled();
          expect(logInfo).toHaveBeenCalledWith(
            "[TTS] Cloned voice synthesis cancelled by its caller",
            expect.objectContaining({ provider: ApiProvider.OPENROUTER }),
          );
        } else {
          expect(logError).toHaveBeenCalledWith(
            "[TTS] Cloned voice synthesis failed",
            expect.objectContaining({ error: "socket hang up" }),
          );
        }
      } finally {
        logError.mockRestore();
        logInfo.mockRestore();
      }
    },
  );

  it("attributes an aborted Eden request to the caller without recording its abort reason", async () => {
    const calls: string[] = [];
    const controller = new AbortController();
    const logError = spyOn(logger, "error").mockImplementation(() => undefined);
    const logInfo = spyOn(logger, "info").mockImplementation(() => undefined);
    try {
      await run(
        (url) => {
          calls.push(url);
          controller.abort("fixture-only-reason");
          return Promise.reject(new DOMException("Aborted", "AbortError"));
        },
        {
          signal: controller.signal,
          availability: {
            ...availability,
            nanoGPT: false,
            openAiTts: false,
            edenAiTts: true,
          },
        },
        TtsModelId.OPENAI_NOVA,
      );

      expect(calls).toEqual([edenSpeech]);
      // Our caller's abort is no vendor failure: info receipt, no error row
      expect(logError).not.toHaveBeenCalledWith(
        "[TTS] Eden AI TTS API network error",
        expect.anything(),
      );
      // Nor a failed synthesis attempt (prod 12-14 gJl_aA: tool confirmation).
      expect(logError).not.toHaveBeenCalledWith(
        "[TTS] Synthesis attempt failed",
        expect.anything(),
      );
      expect(logInfo).toHaveBeenCalledWith(
        "[TTS] Eden AI TTS request cancelled by its caller",
        expect.objectContaining({
          attempts: 1,
          ttsRequestEvidence: expect.objectContaining({
            abortSource: "caller",
            callerKind: "endpoint",
            hasHttpRequest: true,
            hasToolCall: false,
            errorName: "AbortError",
            retryEnd: "non-retryable",
          }),
        }),
      );
      expect(JSON.stringify(logInfo.mock.calls)).not.toContain(
        "fixture-only-reason",
      );
    } finally {
      logError.mockRestore();
      logInfo.mockRestore();
    }
  });

  it("keeps the first streaming cancellation source when both signals abort", async () => {
    const turn = new AbortController();
    const audioAbort = new AbortController();
    const signal = AbortSignal.any([turn.signal, audioAbort.signal]);
    const logInfo = spyOn(logger, "info").mockImplementation(() => undefined);
    try {
      await run(
        () => {
          audioAbort.abort("fixture-audio");
          turn.abort("fixture-turn");
          return Promise.reject(new DOMException("Aborted", "AbortError"));
        },
        {
          signal,
          caller: {
            kind: "streaming",
            turnSignal: turn.signal,
            audioSignal: audioAbort.signal,
            chunkIndex: 2,
          },
          availability: {
            ...availability,
            nanoGPT: false,
            openAiTts: false,
            edenAiTts: true,
          },
        },
        TtsModelId.OPENAI_NOVA,
      );

      expect(logInfo).toHaveBeenCalledWith(
        "[TTS] Eden AI TTS request cancelled by its caller",
        expect.objectContaining({
          ttsRequestEvidence: expect.objectContaining({
            abortSource: "caller",
            callerKind: "streaming",
            chunkIndex: 2,
            streamAbortSource: "audio",
          }),
        }),
      );
      expect(JSON.stringify(logInfo.mock.calls)).not.toContain(
        "fixture-audio",
      );
      expect(JSON.stringify(logInfo.mock.calls)).not.toContain("fixture-turn");
    } finally {
      logInfo.mockRestore();
    }
  });

  it("hands deferred audio over before its receipt, and a stop does not lose the receipt", async () => {
    const turn = new AbortController();
    const lookups: (AbortSignal | null | undefined)[] = [];
    const result = await run(
      async (url, init) => {
        if (url === "https://openrouter.ai/api/v1/generation?id=gen-tts-9") {
          lookups.push(init?.signal);
          return Response.json({ data: { total_cost: 0.004 } });
        }
        return new Response(new Uint8Array([0x49, 0x44, 0x33]), {
          headers: {
            "content-type": "audio/mpeg",
            "x-generation-id": "gen-tts-9",
          },
        });
      },
      {
        deferCost: true,
        signal: turn.signal,
        availability: { ...availability, openRouter: true },
      },
      TtsModelId.ORPHEUS_LEO,
    );

    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    expect(lookups).toHaveLength(0);
    expect(result.data.providerCostUsd).toBeUndefined();
    turn.abort();
    expect((await result.data.readCost?.())?.providerCostUsd).toBe(0.004);
    expect(lookups).toHaveLength(1);
    expect(lookups[0]?.aborted).toBe(false);
  });

  it("does not reroute a request rejected for invalid input", async () => {
    const calls: string[] = [];
    const result = await run(async (url) => {
      calls.push(url);
      return Response.json(
        { error: { message: "Invalid voice setting." } },
        { status: 400 },
      );
    });

    expect(calls).toEqual([nanoSpeech]);
    expect(result.message).toBe(
      t("post.errors.conversionFailed", {
        error: "Invalid voice setting.",
      }),
    );
  });
});
