import { describe, expect, it } from "bun:test";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import type { AgentEnvAvailability } from "../../availability/env-availability";
import { ApiProvider } from "../../models/models";
import {
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
} from "../../skills/enum";
import {
  resolveSttLanguage,
  resolveSttRoutes,
  sttProviderLanguage,
} from "../speech-to-text/language";
import { SttModelId } from "../speech-to-text/models";
import { supportsTtsLanguage } from "../text-to-speech/language";
import { TtsModelId, ttsModelOptions } from "../text-to-speech/models";
import { TtsSynthesis } from "../text-to-speech/synthesis";
import {
  normalizeSpeechLanguage,
  resolveTtsLanguage,
  speechLanguageCodes,
  sttLanguageSchema,
  ttsLanguageSchema,
} from "./speech-language";

const user: JWTPublicPayloadType = {
  isPublic: true,
  roles: [UserPermissionRole.PUBLIC],
  leadId: "speech-language-fixture",
};
const availability: AgentEnvAvailability = {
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
  replicate: false,
  falAi: false,
  modelsLab: false,
  openAiTts: true,
  nanoGPT: true,
  edenAiTts: false,
  deepgram: true,
  openAiStt: true,
  edenAiStt: false,
  elevenlabs: false,
  openRouter: false,
  unbottledSystem: false,
  unbottledForce: false,
};

describe("speech language overrides", () => {
  it("preserves defaults and canonicalizes both Portuguese variants", () => {
    expect(ttsLanguageSchema.parse("locale")).toBe("locale");
    expect(sttLanguageSchema.parse("locale")).toBe("locale");
    expect(sttLanguageSchema.parse("auto")).toBe("auto");
    expect(normalizeSpeechLanguage("locale")).toBeUndefined();
    expect(resolveSttLanguage("auto", "en-US")).toBeUndefined();
    expect(speechLanguageCodes).toContain("pt");
    expect(speechLanguageCodes).toContain("pt-PT");
    expect(speechLanguageCodes).toContain("pt-BR");
    expect(normalizeSpeechLanguage("pT-bR")).toBe("pt-BR");
    expect(resolveSttLanguage("PT-pt", "en-US")).toBe("pt-PT");
    expect(ttsLanguageSchema.safeParse("pt_BR").success).toBe(false);
  });

  it("uses the app locale for Portuguese and Indonesian speech", () => {
    expect(resolveSttLanguage("locale", "pt-BR")).toBe("pt-BR");
    expect(resolveSttLanguage(undefined, "pt-PT")).toBe("pt-PT");
    expect(resolveSttLanguage(undefined, "pt-GLOBAL")).toBe("pt");
    expect(resolveSttLanguage(undefined, "id-ID")).toBe("id");
    expect(resolveTtsLanguage("locale", "pt-BR")).toBe("pt-BR");
    expect(resolveTtsLanguage(undefined, "pt-PT")).toBe("pt-PT");
    expect(resolveTtsLanguage(undefined, "id-ID")).toBe("id");
    expect(resolveTtsLanguage("pt-PT", "pt-BR")).toBe("pt-PT");
    expect(resolveTtsLanguage(undefined, "en-US")).toBeUndefined();
  });

  it("retains supported Portuguese voices and identifies an authentic Brazilian voice", () => {
    const gemini = ttsModelOptions.find((o) => o.id === TtsModelId.GEMINI_PUCK);
    const kokoro = ttsModelOptions.find(
      (o) => o.id === TtsModelId.KOKORO_BELLA,
    );
    const maite = ttsModelOptions.find(
      (o) => o.id === TtsModelId.INWORLD_MINI_MAITE,
    );
    expect(gemini && supportsTtsLanguage(gemini, "pt-PT")).toBe(true);
    expect(kokoro && supportsTtsLanguage(kokoro, "pt-BR")).toBe(false);
    expect(maite && supportsTtsLanguage(maite, "pt-BR")).toBe(true);
    expect(maite && supportsTtsLanguage(maite, "pt-PT")).toBe(false);
    const portugueseOnEden = {
      ...availability,
      nanoGPT: false,
      edenAiTts: true,
      openAiTts: false,
    };
    // A multilingual voice keeps reading regional Portuguese itself; a
    // regional Polly voice is never swapped in for it.
    for (const requestedLanguage of ["pt-PT", "pt-BR"]) {
      expect(
        TtsSynthesis.resolvePrimary({
          selection: {
            selectionType: ModelSelectionType.MANUAL,
            manualModelId: TtsModelId.OPENAI_NOVA,
          },
          user,
          availability: portugueseOnEden,
          requestedLanguage,
          output: { format: "mp3" },
        })?.id,
      ).toBe(TtsModelId.OPENAI_NOVA);
    }
    expect(
      TtsSynthesis.resolvePrimaryWithReason({
        selection: {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: TtsModelId.POLLY_INES,
        },
        user,
        availability: portugueseOnEden,
        requestedLanguage: "pt-BR",
        output: { format: "mp3" },
      }),
    ).toMatchObject({
      primary: null,
      failureReason: "voice-language-mismatch",
      capableVoiceIds: expect.arrayContaining([
        TtsModelId.OPENAI_NOVA,
        TtsModelId.POLLY_CAMILA,
      ]),
    });
  });

  it("keeps the regional STT hint only when the serving API supports it", () => {
    expect(sttProviderLanguage(ApiProvider.DEEPGRAM, "pt-PT")).toBe("pt-PT");
    expect(
      sttProviderLanguage(
        ApiProvider.EDEN_AI_STT,
        "pt-PT",
        SttModelId.DEEPGRAM_NOVA_3,
      ),
    ).toBe("pt-PT");
    expect(sttProviderLanguage(ApiProvider.DEEPGRAM, "pt-BR")).toBe("pt-BR");
    expect(sttProviderLanguage(ApiProvider.OPENAI_STT, "pt-PT")).toBe("pt");
    expect(sttProviderLanguage(ApiProvider.NANO_GPT, "pt-BR")).toBe("pt");
    expect(
      sttProviderLanguage(ApiProvider.DEEPGRAM, undefined),
    ).toBeUndefined();
  });

  it("refuses a model that cannot transcribe the language instead of swapping it", () => {
    const selection = {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: SttModelId.QWEN3_ASR_0_6B,
    } satisfies Parameters<typeof resolveSttRoutes>[0];
    for (const language of ["pt-BR", "pt-PT"]) {
      const resolution = resolveSttRoutes(
        selection,
        user,
        availability,
        language,
      );
      expect(resolution).toMatchObject({
        routes: [],
        failureReason: "unsupported-language",
        modelId: SttModelId.QWEN3_ASR_0_6B,
      });
      if (resolution.failureReason !== "unsupported-language") {
        return;
      }
      expect(resolution.capableModelIds).toContain(SttModelId.DEEPGRAM_NOVA_2);
      expect(resolution.capableModelIds).toContain(SttModelId.OPENAI_WHISPER);
      expect(resolution.capableModelIds).not.toContain(
        SttModelId.QWEN3_ASR_0_6B,
      );
    }
    const english = resolveSttRoutes(selection, user, availability, "en");
    expect(english.routes.map((route) => route.id)).toEqual([
      SttModelId.QWEN3_ASR_0_6B,
    ]);
    expect(
      resolveSttRoutes(selection, user, availability, undefined).routes[0]?.id,
    ).toBe(SttModelId.QWEN3_ASR_0_6B);
  });

  it("fails over only between routes of the chosen transcription model", () => {
    const whisper = resolveSttRoutes(
      {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: SttModelId.OPENAI_WHISPER,
      },
      user,
      { ...availability, edenAiStt: true },
      "pt-PT",
    );
    expect(whisper.routes.map((route) => route.id)).toEqual([
      SttModelId.OPENAI_WHISPER,
      SttModelId.OPENAI_WHISPER,
    ]);
    expect(new Set(whisper.routes.map((route) => route.apiProvider))).toEqual(
      new Set([ApiProvider.OPENAI_STT, ApiProvider.EDEN_AI_STT]),
    );
    // The chosen model without a configured route is refused, not replaced.
    expect(
      resolveSttRoutes(
        {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: SttModelId.DEEPGRAM_NOVA_3,
        },
        user,
        availability,
        "de",
      ),
    ).toMatchObject({ routes: [], failureReason: "no-available-model" });
  });

  it("lets a filter selection pick the regional Portuguese model up front", () => {
    const resolution = resolveSttRoutes(
      {
        selectionType: ModelSelectionType.FILTERS,
        sortBy: ModelSortField.PRICE,
        sortDirection: ModelSortDirection.ASC,
      },
      user,
      availability,
      "pt-BR",
    );
    expect(resolution.routes[0]?.id).toBe(SttModelId.DEEPGRAM_NOVA_2);
    expect(
      resolution.routes.every((route) => route.id === SttModelId.DEEPGRAM_NOVA_2),
    ).toBe(true);
  });
});
