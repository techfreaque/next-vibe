import { describe, expect, it } from "bun:test";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import type { AgentEnvAvailability } from "../env-availability";
import { ApiProvider } from "../models/models";
import { ModelSelectionType } from "../skills/enum";
import {
  resolveSttLanguage,
  sttLanguageRoutes,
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
    for (const [requestedLanguage, voice] of [
      ["pt-PT", TtsModelId.POLLY_INES],
      ["pt-BR", TtsModelId.POLLY_CAMILA],
    ] satisfies [string, TtsModelId][]) {
      expect(
        TtsSynthesis.resolvePrimary({
          selection: {
            selectionType: ModelSelectionType.MANUAL,
            manualModelId: TtsModelId.OPENAI_NOVA,
          },
          user,
          availability: {
            ...availability,
            nanoGPT: false,
            edenAiTts: true,
            openAiTts: false,
          },
          requestedLanguage,
          output: { format: "mp3" },
        })?.id,
      ).toBe(voice);
    }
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

  it("skips the Portuguese regression model and keeps both regional and generic recognition routes", () => {
    const selection = {
      selectionType: ModelSelectionType.MANUAL,
      manualModelId: SttModelId.QWEN3_ASR_0_6B,
    } satisfies Parameters<typeof sttLanguageRoutes>[0];
    const routes = sttLanguageRoutes(selection, user, availability, "pt-BR");
    expect(
      sttLanguageRoutes(
        selection,
        user,
        {
          ...availability,
          deepgram: false,
          edenAiStt: true,
        },
        "pt-PT",
      )[0]?.id,
    ).toBe(SttModelId.DEEPGRAM_NOVA_3);
    expect(routes[0]?.id).toBe(SttModelId.DEEPGRAM_NOVA_2);
    expect(routes.some((route) => route.id === SttModelId.OPENAI_WHISPER)).toBe(
      true,
    );
    expect(routes.some((route) => route.id === SttModelId.QWEN3_ASR_0_6B)).toBe(
      false,
    );
    expect(
      sttLanguageRoutes(selection, user, availability, undefined)[0]?.id,
    ).toBe(SttModelId.QWEN3_ASR_0_6B);
  });
});
