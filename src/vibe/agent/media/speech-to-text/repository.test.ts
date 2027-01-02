import assert from "node:assert/strict";

import {
  afterEach,
  describe,
  expect,
  it,
  type Mock,
  mock,
  spyOn,
} from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";

import * as spending from "@/credits/anti-farming/spending";
import { CreditRepository } from "@/credits/repository";

import * as receipts from "../../ai-stream/provider-costs/recorder";
import * as fixtures from "../../ai-stream/testing/fetch-cache";
import { agentEnv } from "../../env";
import * as providers from "../../availability/env-availability";
import * as ffmpeg from "../shared/ffmpeg";
import { aimlapiSafetyIdentifier } from "../shared/aimlapi-safety-identifier";
import { EDEN_AI_URLS } from "../shared/eden-ai";
import {
  ApiProvider,
  roundMediaCost,
  upstreamCostToCredits,
} from "../../models/models";
import sttEndpoints, {
  type SpeechToTextPostResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";
import { SttModelId, sttModelOptions } from "./models";
import { SpeechToTextRepository } from "./repository";

const locale = "en-US";

it("releases stopped speech preparation while every encoder slot is occupied", async () => {
  const logger = createEndpointLogger(false, locale);
  const release = Promise.withResolvers<void>();
  const occupied = Array.from({ length: ffmpeg.FFMPEG_MAX_PARALLEL }, () =>
    ffmpeg.withFfmpegWorkspace(logger, async () => release.promise),
  );
  const controller = new AbortController();
  const file = new File(["unused"], "queued.webm", { type: "audio/webm" });
  const scan = ffmpeg.scanAudioDuration(file, controller.signal, logger);
  const transcode = ffmpeg.transcodeAudioToWav(file, logger, controller.signal);
  try {
    controller.abort();
    const result = await Promise.race([
      Promise.all([scan, transcode]),
      Bun.sleep(250).then(() => "still queued"),
    ]);
    expect(result).toEqual([null, null]);
  } finally {
    release.resolve();
    await Promise.all([...occupied, scan, transcode]);
  }
});

const { t } = scopedTranslation.scopedT(locale);
const nanoUrl = "https://api.nano-gpt.com/api/v1/audio/transcriptions";
const nanoKey = agentEnv.NANO_GPT_API_KEY;
const user: JWTPublicPayloadType = {
  isPublic: true,
  leadId: "stt-fixture",
  roles: [UserPermissionRole.PUBLIC],
};
const availability: providers.AgentEnvAvailability = {
  nanoGPT: true,
  voice: true,
  edenAiStt: true,
  openAiStt: false,
  deepgram: false,
  openRouter: false,
  claudeCode: false,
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
  openAiTts: false,
  edenAiTts: false,
  elevenlabs: false,
  unbottledSystem: false,
  unbottledForce: false,
};

/**
 * Failover only ever moves to another route of the chosen model. Whisper
 * Large V3 has one direct route, so these fixtures give it a second one on
 * Eden AI (Eden's Whisper engine) for the duration of a test.
 */
const edenWhisper = sttModelOptions.find(
  (option) =>
    option.id === SttModelId.OPENAI_WHISPER &&
    option.apiProvider === ApiProvider.EDEN_AI_STT,
);
const sameModelEdenRoute = edenWhisper && {
  ...edenWhisper,
  id: SttModelId.WHISPER_LARGE_V3,
};
function addSameModelEdenRoute(): void {
  if (sameModelEdenRoute && !sttModelOptions.includes(sameModelEdenRoute)) {
    sttModelOptions.push(sameModelEdenRoute);
  }
}
afterEach(() => {
  const index = sameModelEdenRoute
    ? sttModelOptions.indexOf(sameModelEdenRoute)
    : -1;
  if (index !== -1) {
    sttModelOptions.splice(index, 1);
  }
});

function limited(currentUsd = "10.10"): Response {
  return Response.json(
    {
      error: {
        code: "api_key_usd_limit",
        message: `API key daily spend limit exceeded ($${currentUsd} current + $0.20 estimated = $10.20 projected > $10.00 limit). Resets at midnight UTC.`,
      },
    },
    { status: 429, headers: { "x-request-id": "nano-fixture-429" } },
  );
}

interface SttFixture {
  authorize: Mock<typeof spending.protectedBalance>;
  calls: string[];
  deduction: Mock<typeof CreditRepository.deductCreditsForSTT>;
  error: Mock<EndpointLogger["error"]>;
  info: Mock<EndpointLogger["info"]>;
  warn: Mock<EndpointLogger["warn"]>;
  providerAvailability: Mock<typeof providers.getEnvAvailability>;
  submit: (
    file?: File,
    language?: string,
  ) => Promise<ResponseType<SpeechToTextPostResponseOutput>>;
}

function setup(
  nanoResponse: (
    upload: FormDataEntryValue | null,
  ) => Response | Promise<Response> = () => limited(),
  { sameModelAlternate = true }: { sameModelAlternate?: boolean } = {},
): SttFixture {
  agentEnv.NANO_GPT_API_KEY = "fixture-only";
  if (sameModelAlternate) {
    addSameModelEdenRoute();
  }
  const providerAvailability = spyOn(
    providers,
    "getEnvAvailability",
  ).mockResolvedValue(availability);
  const authorize = spyOn(spending, "protectedBalance").mockResolvedValue(
    success(50),
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 50,
      free: 50,
      permanent: 0,
      expiring: 0,
      earned: 0,
      capacity: 50,
      expiresAt: null,
    }),
  );
  spyOn(ffmpeg, "scanAudioDuration").mockResolvedValue(60);
  spyOn(CreditRepository, "reserveModelRequest").mockImplementation(
    async ({ desired }) =>
      success({
        holdId: crypto.randomUUID(),
        granted: desired,
        available: 50,
        spendable: 50,
        reserved: 0,
      }),
  );
  spyOn(CreditRepository, "gateFreeTierCap").mockResolvedValue(success(null));
  spyOn(CreditRepository, "releaseCreditHolds").mockResolvedValue(undefined);
  const deduction = spyOn(
    CreditRepository,
    "deductCreditsForSTT",
  ).mockImplementation((_user, cost) =>
    Promise.resolve(success({ charged: cost })),
  );
  const error = mock<EndpointLogger["error"]>(() => undefined);
  const info = mock<EndpointLogger["info"]>(() => undefined);
  const warn = mock<EndpointLogger["warn"]>(() => undefined);
  const logger: EndpointLogger = {
    error,
    info,
    warn,
    vibe: () => undefined,
    debug: () => undefined,
    isDebugEnabled: false,
  };

  const calls: string[] = [];
  const providerFetch = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const url = String(input);
    calls.push(url);
    // The hashed end user goes to NanoGPT only.
    expect(new Headers(init?.headers).get("x-end-user-id")).toBe(
      url === nanoUrl ? aimlapiSafetyIdentifier(user) : null,
    );
    if (url === nanoUrl) {
      expect(init?.body).toBeInstanceOf(FormData);
      if (init?.body instanceof FormData) {
        expect(init.body.get("model")).toBe("Whisper-Large-V3");
      }
      return nanoResponse(
        init?.body instanceof FormData ? init.body.get("file") : null,
      );
    }
    if (url === EDEN_AI_URLS.upload) {
      return Response.json({
        file_id: "eden-file",
        metadata: { duration: 12 },
      });
    }
    expect(url).toBe(EDEN_AI_URLS.universalAiAsync);
    expect(init?.body).toBe(
      JSON.stringify({
        model: "audio/speech_to_text_async/openai",
        input: { file: "eden-file", language: "en" },
      }),
    );
    return Response.json({
      public_id: "eden-job",
      status: "success",
      cost: "0.003",
      output: { text: "English test transcript." },
    });
  };
  spyOn(fixtures, "createFixtureFetch").mockReturnValue(
    Object.assign(providerFetch, { preconnect: globalThis.fetch.preconnect }),
  );

  return {
    authorize,
    calls,
    deduction,
    error,
    info,
    warn,
    providerAvailability,
    submit: (
      file: File = new File(
        [new Uint8Array(SpeechToTextRepository.MIN_AUDIO_BYTES)],
        "speech.wav",
        { type: "audio/wav" },
      ),
      language = "en",
    ): Promise<ResponseType<SpeechToTextPostResponseOutput>> =>
      SpeechToTextRepository.submit(
        sttEndpoints.POST.requestSchema.parse({
          fileUpload: {
            files: [file],
          },
          modelId: SttModelId.WHISPER_LARGE_V3,
          language,
        }),
        user,
        locale,
        logger,
        rootlessToolExecutionContext(),
      ),
  };
}

describe("STT provider audio rejection", () => {
  afterEach(() => {
    mock.restore();
    agentEnv.NANO_GPT_API_KEY = nanoKey;
  });

  it("logs what the rejected file really is", async () => {
    // Prod WruUs9bn937V2a2-: NanoGPT answered "Audio validation failed" for a
    // 78 KB audio/mp4 and the row could not say what the bytes were.
    const { error, submit } = setup(() =>
      Response.json(
        {
          error: {
            message: "Audio validation failed",
            type: "invalid_request_error",
            code: "AUDIO_VALIDATION_FAILED",
          },
        },
        { status: 400 },
      ),
    );
    await submit();
    expect(error).toHaveBeenCalledWith(
      "[STT] Transcription API error",
      expect.objectContaining({
        target: "nanoGPT",
        status: 400,
        normalizedMime: "audio/wav",
        audioDurationMs: 60_000,
        audioContainer: expect.objectContaining({ container: "unknown" }),
      }),
    );
  });
});

describe("STT provider audio rejection failover", () => {
  afterEach(() => {
    mock.restore();
    agentEnv.NANO_GPT_API_KEY = nanoKey;
  });

  const audioValidationFailed = (): Response =>
    Response.json(
      {
        error: {
          message: "Audio validation failed",
          type: "invalid_request_error",
          param: null,
          code: "AUDIO_VALIDATION_FAILED",
        },
      },
      { status: 400 },
    );

  it.each(["audio/mp4;codecs=mp4a.40.2", "video/mp4"])(
    "uploads %s voice recordings under NanoGPT's supported M4A name",
    async (type) => {
      const bytes = new Uint8Array(SpeechToTextRepository.MIN_AUDIO_BYTES);
      bytes.set([0, 0, 0, 12, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d]);
      const { calls, submit } = setup(async (upload) => {
        expect(upload).toBeInstanceOf(File);
        if (upload instanceof File) {
          expect(upload.type).toBe("audio/x-m4a");
          expect(upload.name).toBe("audio.m4a");
          expect(new Uint8Array(await upload.arrayBuffer())).toEqual(bytes);
        }
        return Response.json({ text: "Test transcript.", duration: 1 });
      });

      expect(
        await submit(new File([bytes], "recording.mp4", { type })),
      ).toMatchObject({
        success: true,
        data: { response: { text: "Test transcript." } },
      });
      expect(calls).toEqual([nanoUrl]);
    },
  );

  it("uses the configured alternate route after an unsupported file type", async () => {
    const { calls, submit, error } = setup(() =>
      Response.json(
        { error: { message: "Unsupported file type: audio/mp4 (.mp4)." } },
        { status: 400 },
      ),
    );
    const file = new File(
      [new Uint8Array(SpeechToTextRepository.MIN_AUDIO_BYTES)],
      "recording.mp4",
      { type: "audio/mp4" },
    );

    const result = await submit(file);
    assert(result.success);
    // Only admins read which provider answered.
    expect(result.data.response).not.toHaveProperty("provider");
    expect(calls).toEqual([
      nanoUrl,
      EDEN_AI_URLS.upload,
      EDEN_AI_URLS.universalAiAsync,
    ]);
    expect(error).toHaveBeenCalledWith(
      "[STT] Transcription API error",
      expect.objectContaining({ normalizedMime: "audio/x-m4a", status: 400 }),
    );
  });

  it("tries the next route when NanoGPT rejects audio that passed our checks", async () => {
    // Atlas thread 2f316757 (2026-12-09): three 1.4-3 s Firefox Ogg Opus
    // call clips with a valid OpusHead were refused by NanoGPT Whisper and
    // each became a 500 card with the provider's raw JSON.
    const { calls, submit } = setup(audioValidationFailed);
    const result = await submit();
    expect(calls).toEqual([
      nanoUrl,
      EDEN_AI_URLS.upload,
      EDEN_AI_URLS.universalAiAsync,
    ]);
    expect(result).toMatchObject({
      success: true,
      data: { response: { text: "English test transcript." } },
    });
  });

  it("never hands the audio to another model when the chosen one has no second route", async () => {
    // Before 12-18 a NanoGPT refusal moved Whisper Large V3 audio to Eden's
    // OpenAI Whisper, a different model the user never chose.
    const { calls, submit } = setup(audioValidationFailed, {
      sameModelAlternate: false,
    });
    const result = await submit();
    expect(calls).toEqual([nanoUrl]);
    expect(result.success).toBe(false);
  });

  it("answers a validation error with a localized message when every route rejects the audio", async () => {
    agentEnv.NANO_GPT_API_KEY = "fixture-only";
    const { submit } = setup(audioValidationFailed);
    spyOn(providers, "getEnvAvailability").mockResolvedValue({
      ...availability,
      edenAiStt: false,
    });
    const result = await submit();
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.errorType.errorKey).toBe("errorTypes.validation_error");
      expect(result.message).toBe(t("post.errors.audioRejected"));
      expect(result.message).not.toContain("{");
    }
  });

  it("shows the provider's message without its JSON envelope", () => {
    expect(
      SpeechToTextRepository.providerErrorDetail(
        JSON.stringify({ error: { message: "Upstream  overloaded" } }),
      ),
    ).toBe("Upstream overloaded");
    expect(SpeechToTextRepository.providerErrorDetail("Bad gateway")).toBe(
      "Bad gateway",
    );
  });
});

describe("STT upstream availability", () => {
  afterEach(() => {
    mock.restore();
    agentEnv.NANO_GPT_API_KEY = nanoKey;
  });

  it("keeps the failed supplier receipt on the error and fallback records", async () => {
    const { error, warn, deduction, submit } = setup(() =>
      Response.json(
        { error: { code: "server_error" } },
        {
          status: 502,
          headers: {
            "x-request-id": "nano-fixture-502",
            "cf-ray": "fixture-edge",
          },
        },
      ),
    );
    expect((await submit()).success).toBe(true);
    const receipt = {
      status: 502,
      providerRequestId: "nano-fixture-502",
      providerEdgeRay: "fixture-edge",
      providerErrorCode: "server_error",
    };
    expect(error).toHaveBeenCalledWith(
      "[STT] Transcription API error",
      expect.objectContaining({
        status: 502,
        refusalDetail: {
          providerRequestId: receipt.providerRequestId,
          providerEdgeRay: receipt.providerEdgeRay,
          providerErrorCode: receipt.providerErrorCode,
          elapsedMs: expect.any(Number),
        },
      }),
    );
    expect(warn).toHaveBeenCalledWith(
      "[STT] Trying an alternate transcription route",
      expect.objectContaining({
        refusalDetail: expect.objectContaining({
          sampleFailures: [
            expect.objectContaining({ ...receipt, kind: "upstream-status" }),
          ],
          alternateSucceededChunks: 1,
          alternateReportedSpeech: true,
          alternateFailedChunks: 0,
        }),
      }),
    );
    expect(deduction).toHaveBeenCalledTimes(1);
    expect(deduction.mock.calls[0]?.[5]).toMatchObject({
      apiProvider: ApiProvider.EDEN_AI_STT,
      providerJobId: "eden-job",
    });
  });
});

describe("STT model paused by its provider", () => {
  afterEach(() => {
    mock.restore();
    agentEnv.NANO_GPT_API_KEY = nanoKey;
  });

  it.each(["en", "auto"])(
    "never shows the supplier's text when the language is %s",
    async (language) => {
      const { submit, deduction } = setup(
        () =>
          Response.json(
            {
              error: {
                message:
                  "Access to OpenAI models (GPT) is temporarily restricted for this account because of content policy violations.",
                code: "account_temporarily_restricted",
              },
            },
            { status: 403 },
          ),
        { sameModelAlternate: false },
      );
      expect(await submit(undefined, language)).toMatchObject({
        success: false,
        message: t("post.errors.providerUnavailable"),
      });
      expect(deduction).not.toHaveBeenCalled();
    },
  );
});

describe("STT recording shorter than the provider minimum", () => {
  afterEach(() => {
    mock.restore();
    agentEnv.NANO_GPT_API_KEY = nanoKey;
  });

  it("refuses a 75 ms Ogg Opus tap above the byte minimum without a provider call", async () => {
    // Prod aK63nM 2026-12-09: a 1,613-byte Firefox recording passed the 1 KB
    // minimum and NanoGPT answered "Audio validation failed".
    const page = (
      granule: number,
      payload: number[],
      type: number,
    ): number[] => {
      const header = new Uint8Array(27);
      header.set([..."OggS"].map((c) => c.charCodeAt(0)));
      header[5] = type;
      new DataView(header.buffer).setUint32(6, granule, true);
      header[26] = 1;
      return [...header, payload.length, ...payload];
    };
    const head = [..."OpusHead"].map((c) => c.charCodeAt(0));
    const bytes = new Uint8Array([
      ...page(0, [...head, 1, 1, 56, 1, 0, 0, 0, 0, 0, 0, 0], 2),
      ...page(312 + 3600, [4], 4),
      ...new Array<number>(SpeechToTextRepository.MIN_AUDIO_BYTES).fill(0),
    ]);
    const { calls, submit } = setup(() => Response.json({}));
    const result = await submit(
      new File([bytes], "recording.ogg", { type: "audio/ogg" }),
    );
    expect(result.success).toBe(false);
    expect(calls).toHaveLength(0);
  });
});

describe("STT NanoGPT rate limit", () => {
  afterEach(() => {
    mock.restore();
    agentEnv.NANO_GPT_API_KEY = nanoKey;
  });

  it("avoids a confirmed daily key limit until midnight and bills each serving provider", async () => {
    const edenCharge = roundMediaCost(
      upstreamCostToCredits(0.003, ApiProvider.EDEN_AI_STT),
    );
    let now = Date.UTC(2001, 0, 1, 18);
    spyOn(Date, "now").mockImplementation(() => now);
    const {
      authorize,
      calls,
      deduction,
      error,
      info,
      providerAvailability,
      submit,
    } = setup();
    const result = await submit();

    expect(calls).toEqual([
      nanoUrl,
      EDEN_AI_URLS.upload,
      EDEN_AI_URLS.universalAiAsync,
    ]);
    expect(result).toMatchObject({
      success: true,
      data: {
        creditCost: edenCharge,
        response: {
          text: "English test transcript.",
        },
      },
    });
    expect(authorize.mock.calls.map((call) => call[2])).toEqual([
      SttModelId.WHISPER_LARGE_V3,
      SttModelId.WHISPER_LARGE_V3,
    ]);
    expect(deduction).toHaveBeenCalledTimes(1);
    expect(deduction.mock.calls[0]?.[1]).toBe(edenCharge);
    expect(deduction.mock.calls[0]?.[5]).toMatchObject({
      apiProvider: ApiProvider.EDEN_AI_STT,
      modelId: SttModelId.WHISPER_LARGE_V3,
      providerJobId: "eden-job",
    });
    expect(deduction.mock.calls[0]?.[6]).toMatchObject({
      upstreamCostUsd: 0.003,
      fallbackCostUsd: 0,
      billingBasis: "upstream_cost",
    });
    expect(error).toHaveBeenCalledWith(
      "[STT] Transcription API error",
      expect.objectContaining({
        target: "nanoGPT",
        status: 429,
        model: "Whisper-Large-V3",
        upstreamErrorCode: "api_key_usd_limit",
        providerStepEvidence: expect.objectContaining({
          providerRequestId: "nano-fixture-429",
          keyFullySpent: true,
          retryAfter: null,
        }),
      }),
    );
    expect(info).toHaveBeenCalledWith(
      "[STT] Alternate transcription route completed",
      expect.objectContaining({
        provider: ApiProvider.EDEN_AI_STT,
        model: SttModelId.WHISPER_LARGE_V3,
        providerStepEvidence: expect.objectContaining({ duration: 12 }),
      }),
    );

    calls.length = 0;
    expect(await submit()).toMatchObject({ success: true });
    expect(calls).toEqual([EDEN_AI_URLS.upload, EDEN_AI_URLS.universalAiAsync]);
    expect(error).toHaveBeenCalledTimes(1);
    expect(deduction).toHaveBeenCalledTimes(2);

    calls.length = 0;
    providerAvailability.mockResolvedValueOnce({
      ...availability,
      edenAiStt: false,
    });
    expect(await submit()).toMatchObject({ success: false });
    expect(calls).toEqual([nanoUrl]);
    expect(deduction).toHaveBeenCalledTimes(2);

    calls.length = 0;
    now = Date.UTC(2001, 0, 2);
    expect(await submit()).toMatchObject({ success: true });
    expect(calls).toEqual([
      nanoUrl,
      EDEN_AI_URLS.upload,
      EDEN_AI_URLS.universalAiAsync,
    ]);
    expect(deduction).toHaveBeenCalledTimes(3);
  });

  it("tries the selected provider again when only projected spend exceeded the limit", async () => {
    spyOn(Date, "now").mockReturnValue(Date.UTC(2001, 0, 3));
    const { calls, submit } = setup(() => limited("9.99"));

    expect(await submit()).toMatchObject({ success: true });
    expect(await submit()).toMatchObject({ success: true });
    expect(calls.filter((url) => url === nanoUrl)).toHaveLength(2);
  });

  it("keeps a supplier input error and does not send the recording to Eden", async () => {
    const body = JSON.stringify({ error: "Invalid audio format" });
    const { calls, deduction, submit } = setup(
      () => new Response(body, { status: 400 }),
    );
    // A clear "say it again" as a validation error, never the raw body.
    expect(await submit()).toMatchObject({
      success: false,
      message: t("post.errors.audioRejected"),
      errorType: { errorKey: "errorTypes.validation_error" },
    });
    expect(calls).toEqual([nanoUrl]);
    expect(deduction).not.toHaveBeenCalled();
  });
});

describe("STT wallet refusal", () => {
  afterEach(() => {
    mock.restore();
  });

  it("counts the browser recorder's credit refusal and keeps the warning for other callers", async () => {
    // Prod 12-08 09:25 (wz5pRA + RidXqc): a guest at 0 credits recorded in
    // the chat; the recorder kept the audio and offered a top-up
    // ("STT: Recording kept after a credit refusal"), yet the server logged
    // the same correct refusal twice as a warning.
    const { coreEnv } = await import("next-vibe/core/env");
    const { hasReportedHttpRefusal, setHttpSecurityContext } =
      await import("next-vibe/logger/security-event");
    const { createEndpointLogger } = await import("next-vibe/logger/server");
    const { NextRequest } = await import("next-vibe/ui/lib/request");
    spyOn(providers, "getEnvAvailability").mockResolvedValue(availability);
    spyOn(spending, "protectedBalance").mockResolvedValue(success(0));
    spyOn(ffmpeg, "scanAudioDuration").mockResolvedValue(1);
    spyOn(CreditRepository, "getBalance").mockResolvedValue(
      success({
        total: 0,
        free: 0,
        permanent: 0,
        expiring: 0,
        earned: 0,
        capacity: 7,
        expiresAt: null,
      }),
    );
    const provider = mock(() => Promise.resolve(Response.json({})));
    spyOn(fixtures, "createFixtureFetch").mockReturnValue(
      Object.assign(provider, { preconnect: globalThis.fetch.preconnect }),
    );
    const submitWith = (
      logger: EndpointLogger,
    ): Promise<ResponseType<SpeechToTextPostResponseOutput>> =>
      SpeechToTextRepository.submit(
        sttEndpoints.POST.requestSchema.parse({
          fileUpload: {
            files: [
              new File(
                [new Uint8Array(SpeechToTextRepository.MIN_AUDIO_BYTES)],
                "speech.webm",
                { type: "audio/webm" },
              ),
            ],
          },
          modelId: SttModelId.WHISPER_LARGE_V3,
          language: "en",
        }),
        user,
        locale,
        logger,
        rootlessToolExecutionContext(),
      );

    const browserLogger = createEndpointLogger(false, locale);
    const browserInfo = spyOn(browserLogger, "info").mockImplementation(
      () => undefined,
    );
    const browserWarn = spyOn(browserLogger, "warn").mockImplementation(
      () => undefined,
    );
    const request = new NextRequest(
      new URL(
        "/api/en-US/vibe/agent/speech-to-text",
        coreEnv.NEXT_PUBLIC_APP_URL,
      ),
      { method: "POST", headers: { "sec-fetch-site": "same-origin" } },
    );
    setHttpSecurityContext(browserLogger, request.headers, undefined, request);
    const browserRefusal = await submitWith(browserLogger);
    expect(browserRefusal.success).toBe(false);
    expect(
      !browserRefusal.success && hasReportedHttpRefusal(browserRefusal),
    ).toBe(true);
    expect(browserInfo).toHaveBeenCalledWith(
      "[STT] Insufficient credits",
      expect.objectContaining({ balance: 0 }),
    );
    expect(browserWarn).not.toHaveBeenCalledWith(
      "[STT] Insufficient credits",
      expect.anything(),
    );

    const scriptLogger = createEndpointLogger(false, locale);
    const scriptWarn = spyOn(scriptLogger, "warn").mockImplementation(
      () => undefined,
    );
    const scriptRefusal = await submitWith(scriptLogger);
    expect(scriptRefusal.success).toBe(false);
    expect(
      !scriptRefusal.success && hasReportedHttpRefusal(scriptRefusal),
    ).toBe(false);
    expect(scriptWarn).toHaveBeenCalledWith(
      "[STT] Insufficient credits",
      expect.objectContaining({ balance: 0 }),
    );
    expect(provider).not.toHaveBeenCalled();
  });
});

describe("STT upload type", () => {
  it("accepts a Chrome mp4 recording that Bun types by its extension as video/mp4", () => {
    // Bun ignores the part's audio/mp4;codecs=opus header and types
    // "recording.mp4" as video/mp4 (prod 12-10 ZbsOflqW).
    const parsed = sttEndpoints.POST.requestSchema.safeParse({
      fileUpload: {
        files: [
          new File([new Uint8Array(16)], "recording.mp4", {
            type: "video/mp4",
          }),
        ],
      },
      modelId: SttModelId.WHISPER_LARGE_V3,
      language: "en",
    });
    expect(parsed.success).toBe(true);
  });
});

describe("STT network failure diagnostics and failover", () => {
  afterEach(() => {
    mock.restore();
  });

  it("logs non-empty details and fails over when an upstream timeout rejects with an empty message", async () => {
    const { createEndpointLogger } = await import("next-vibe/logger/server");
    const fixture = setup(() => {
      const timeoutError = new DOMException("", "TimeoutError");
      return Promise.reject(timeoutError);
    });
    const logger = createEndpointLogger(false, locale);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const result = await SpeechToTextRepository.submit(
      sttEndpoints.POST.requestSchema.parse({
        fileUpload: {
          files: [
            new File(
              [new Uint8Array(SpeechToTextRepository.MIN_AUDIO_BYTES)],
              "speech.webm",
              { type: "audio/webm" },
            ),
          ],
        },
        modelId: SttModelId.WHISPER_LARGE_V3,
        language: "en",
      }),
      user,
      locale,
      logger,
      rootlessToolExecutionContext(),
    );
    expect(result.success).toBe(true);
    expect(fixture.calls[0]).toBe(nanoUrl);
    expect(fixture.calls).toContain(EDEN_AI_URLS.upload);
    expect(warn).toHaveBeenCalledWith(
      "[STT] Transcription route network failure",
      expect.objectContaining({
        provider: ApiProvider.NANO_GPT,
        error: "TimeoutError",
        errorName: "TimeoutError",
        timedOut: true,
        retryable: true,
      }),
    );
  });

  it("does not warn or try alternates when the caller aborts the transcription", async () => {
    const { createEndpointLogger } = await import("next-vibe/logger/server");
    const controller = new AbortController();
    const fixture = setup(() => {
      controller.abort();
      return Promise.reject(new DOMException("", "AbortError"));
    });
    const logger = createEndpointLogger(false, locale);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const result = await SpeechToTextRepository.submit(
      sttEndpoints.POST.requestSchema.parse({
        fileUpload: {
          files: [
            new File(
              [new Uint8Array(SpeechToTextRepository.MIN_AUDIO_BYTES)],
              "speech.webm",
              { type: "audio/webm" },
            ),
          ],
        },
        modelId: SttModelId.WHISPER_LARGE_V3,
        language: "en",
      }),
      user,
      locale,
      logger,
      { ...rootlessToolExecutionContext(), abortSignal: controller.signal },
    );
    expect(result.success).toBe(false);
    expect(fixture.calls).toEqual([nanoUrl]);
    expect(warn).not.toHaveBeenCalledWith(
      "[STT] Transcription route network failure",
      expect.anything(),
    );
    const { hasReportedHttpRefusal } =
      await import("next-vibe/logger/security-event");
    expect(!result.success && hasReportedHttpRefusal(result)).toBe(true);
  });

  it("fails over on empty-message socket codes and marks exhaustive network failures as already reported", async () => {
    const { createEndpointLogger } = await import("next-vibe/logger/server");
    const {
      hasReportedHttpRefusal,
      httpFailureSource,
      setHttpSecurityContext,
    } = await import("next-vibe/logger/security-event");
    const { NextRequest } = await import("next-vibe/ui/lib/request");

    // Primary fails with empty-message ECONNRESET -> alternate Eden succeeds.
    const failoverFixture = setup(() =>
      Promise.reject(Object.assign(new Error(""), { code: "ECONNRESET" })),
    );
    const failoverLogger = createEndpointLogger(false, locale);
    spyOn(failoverLogger, "warn").mockImplementation(() => undefined);
    const failoverResult = await SpeechToTextRepository.submit(
      sttEndpoints.POST.requestSchema.parse({
        fileUpload: {
          files: [
            new File(
              [new Uint8Array(SpeechToTextRepository.MIN_AUDIO_BYTES)],
              "speech.webm",
              { type: "audio/webm" },
            ),
          ],
        },
        modelId: SttModelId.WHISPER_LARGE_V3,
        language: "en",
      }),
      user,
      locale,
      failoverLogger,
      rootlessToolExecutionContext(),
    );
    expect(failoverResult.success).toBe(true);
    expect(failoverFixture.calls[0]).toBe(nanoUrl);
    expect(failoverFixture.calls).toContain(EDEN_AI_URLS.upload);

    // When every route hits a network error, the primary warn already logged it,
    // so the returned error carries failure source + reported flag (no duplicate API Error).
    const allFailLogger = createEndpointLogger(false, locale);
    const req = new NextRequest(
      "https://example.test/api/en-GLOBAL/vibe/agent/speech-to-text",
      { method: "POST", headers: { "sec-fetch-site": "same-origin" } },
    );
    setHttpSecurityContext(allFailLogger, req.headers, undefined, req);
    const allFailWarn = spyOn(allFailLogger, "warn").mockImplementation(
      () => undefined,
    );
    spyOn(fixtures, "createFixtureFetch").mockReturnValue(
      Object.assign(
        () =>
          Promise.reject(Object.assign(new Error(""), { code: "ECONNRESET" })),
        { preconnect: globalThis.fetch.preconnect },
      ),
    );
    const exhausted = await SpeechToTextRepository.submit(
      sttEndpoints.POST.requestSchema.parse({
        fileUpload: {
          files: [
            new File(
              [new Uint8Array(SpeechToTextRepository.MIN_AUDIO_BYTES)],
              "speech.webm",
              { type: "audio/webm" },
            ),
          ],
        },
        modelId: SttModelId.WHISPER_LARGE_V3,
        language: "en",
      }),
      user,
      locale,
      allFailLogger,
      rootlessToolExecutionContext(),
    );
    expect(exhausted.success).toBe(false);
    if (!exhausted.success) {
      expect(hasReportedHttpRefusal(exhausted)).toBe(true);
      expect(httpFailureSource(exhausted)?.denialCode).toBe(
        "stt-network-failure",
      );
    }
    expect(allFailWarn).toHaveBeenCalledWith(
      "[STT] Transcription route network failure",
      expect.objectContaining({
        error: "ECONNRESET",
        errorCode: "ECONNRESET",
        retryable: true,
      }),
    );
  });
});

describe("STT request cost", () => {
  it("only attributes a speech chunk to the provider after its first request, including an abort", async () => {
    const controller = new AbortController();
    const recordProviderWait = mock(
      (_provider: ApiProvider, _elapsedMs: number) => undefined,
    );
    const fixture = setup(() => {
      expect(recordProviderWait).not.toHaveBeenCalled();
      controller.abort();
      return Promise.reject(new DOMException("Test cancelled", "AbortError"));
    });
    spyOn(ffmpeg, "scanAudioDuration").mockImplementation(async () => {
      expect(recordProviderWait).not.toHaveBeenCalled();
      return 1;
    });
    const result = await SpeechToTextRepository.transcribe(
      [
        new File(
          [new Uint8Array(SpeechToTextRepository.MIN_AUDIO_BYTES)],
          "speech.webm",
          { type: "audio/webm" },
        ),
      ],
      user,
      locale,
      createEndpointLogger(false, locale),
      SttModelId.WHISPER_LARGE_V3,
      { ...rootlessToolExecutionContext(), abortSignal: controller.signal },
      { language: "en", recordProviderWait },
    );
    expect(result.success).toBe(false);
    expect(fixture.calls).toEqual([nanoUrl]);
    expect(recordProviderWait).toHaveBeenCalledTimes(1);
    expect(recordProviderWait.mock.calls[0]?.[0]).toBe(ApiProvider.NANO_GPT);
    expect(recordProviderWait.mock.calls[0]?.[1]).toBeGreaterThanOrEqual(0);
    expect(fixture.deduction).not.toHaveBeenCalled();
  });

  afterEach(() => {
    mock.restore();
    agentEnv.NANO_GPT_API_KEY = nanoKey;
  });

  it("records the provider cost behind a Whisper overage and stays within the hold", async () => {
    const floorCharge = roundMediaCost(upstreamCostToCredits(0.001, ApiProvider.NANO_GPT));
    const fixture = setup(() =>
      Response.json({
        text: "Fixture transcript.",
        usage: { seconds: 4, cost: 0.003, currency: "USD" },
      }),
    );
    spyOn(ffmpeg, "scanAudioDuration").mockResolvedValue(3);

    expect(await fixture.submit()).toMatchObject({
      success: true,
      data: { creditCost: floorCharge },
    });
    expect(fixture.deduction.mock.calls[0]?.[1]).toBe(floorCharge);
    expect(fixture.error).toHaveBeenCalledWith(
      "[Speech] Provider cost exceeded the reserved catalog price",
      expect.objectContaining({
        reservedCredits: floorCharge,
        speechChargeEvidence: {
          apiProvider: ApiProvider.NANO_GPT,
          providerModel: "Whisper-Large-V3",
          chunkCount: 1,
          scannedAudioSeconds: 3,
          settlementAudioSeconds: 4,
          chunkDurationReceipts: [
            {
              chunk: 0,
              localSeconds: 3,
              usageSeconds: 4,
              uploadBytes: expect.any(Number),
              preparation: "original",
            },
          ],
          providerCostChunks: 1,
          upstreamCostUsd: 0.003,
          fallbackCostUsd: 0,
        },
      }),
    );
  });

  it("holds NanoGPT's $0.001 request floor, so a short clip settles at its real cost", async () => {
    // Prod 2026-12-18: 15.4 s reserved 0.1 credits, NanoGPT billed $0.001.
    const floorCharge = roundMediaCost(upstreamCostToCredits(0.001, ApiProvider.NANO_GPT));
    const fixture = setup(() =>
      Response.json({
        text: "Fixture transcript.",
        usage: { seconds: 15.4, cost: 0.001, currency: "USD" },
      }),
    );
    spyOn(ffmpeg, "scanAudioDuration").mockResolvedValue(15.4);

    expect(await fixture.submit()).toMatchObject({
      success: true,
      data: { creditCost: floorCharge },
    });
    expect(fixture.deduction.mock.calls[0]?.[1]).toBe(floorCharge);
    expect(fixture.error).not.toHaveBeenCalledWith(
      "[Speech] Provider cost exceeded the reserved catalog price",
      expect.anything(),
    );
  });

  it("holds the second a whole-second supplier counts past our scan", async () => {
    // Prod 2026-12-24: 24.9955 s scanned, NanoGPT billed 26 s of Qwen3 ASR.
    const fixture = setup();
    spyOn(fixtures, "createFixtureFetch").mockReturnValue(
      Object.assign(
        async (): Promise<Response> =>
          Response.json({
            text: "Fixture transcript.",
            usage: { seconds: 26, cost: 0.00008658, currency: "USD" },
          }),
        { preconnect: globalThis.fetch.preconnect },
      ),
    );
    spyOn(ffmpeg, "scanAudioDuration").mockResolvedValue(24.9955);
    const wav = await Bun.file(
      "src/generated/ai-fixtures/media/test-voice.wav",
    ).arrayBuffer();
    const result = await SpeechToTextRepository.transcribeAudio(
      [new File([wav], "speech.wav", { type: "audio/wav" })],
      user,
      locale,
      {
        error: fixture.error,
        info: fixture.info,
        warn: fixture.warn,
        vibe: () => undefined,
        debug: () => undefined,
        isDebugEnabled: false,
      },
      SttModelId.QWEN3_ASR_0_6B,
      rootlessToolExecutionContext(),
    );
    expect(result.success).toBe(true);
    expect(fixture.deduction.mock.calls[0]?.[1]).toBeCloseTo(
      roundMediaCost(
        upstreamCostToCredits(0.00008658, ApiProvider.NANO_GPT),
      ),
      6,
    );
    expect(fixture.error).not.toHaveBeenCalled();
  });

  it("measures a long upload and refuses a free account before Eden upload or debit", async () => {
    // Low-rate PCM keeps this two-hour fixture below the upload size limit.
    const seconds = 2 * 60 * 60;
    const rate = 1000;
    const size = seconds * rate;
    const bytes = new Uint8Array(44 + size);
    const header = new DataView(bytes.buffer);
    const encoder = new TextEncoder();
    bytes.set(encoder.encode("RIFF"), 0);
    header.setUint32(4, bytes.length - 8, true);
    bytes.set(encoder.encode("WAVEfmt "), 8);
    header.setUint32(16, 16, true);
    header.setUint16(20, 1, true);
    header.setUint16(22, 1, true);
    header.setUint32(24, rate, true);
    header.setUint32(28, rate, true);
    header.setUint16(32, 1, true);
    header.setUint16(34, 8, true);
    bytes.set(encoder.encode("data"), 36);
    header.setUint32(40, size, true);
    const file = new File([bytes], "long.wav", { type: "audio/wav" });

    const fixture = setup();
    spyOn(ffmpeg, "scanAudioDuration").mockRestore();
    fixture.providerAvailability.mockResolvedValue({
      ...availability,
      nanoGPT: false,
    });
    const reserve = spyOn(CreditRepository, "reserveModelRequest");
    const logger: EndpointLogger = {
      error: fixture.error,
      info: fixture.info,
      warn: fixture.warn,
      vibe: () => undefined,
      debug: () => undefined,
      isDebugEnabled: false,
    };
    expect(
      await ffmpeg.scanAudioDuration(
        file,
        new AbortController().signal,
        logger,
      ),
    ).toBe(seconds);
    const result = await SpeechToTextRepository.transcribe(
      [file],
      {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: user.leadId,
        roles: [UserPermissionRole.CUSTOMER],
      },
      locale,
      logger,
      SttModelId.OPENAI_WHISPER,
      rootlessToolExecutionContext(),
      { language: "en" },
    );
    expect(result).toMatchObject({
      success: false,
      errorType: { errorKey: "errorTypes.payment_required" },
    });
    expect(result.message).toMatch(/covers [\d.,]+ min of audio.*buy credits/);
    expect(fixture.calls).toEqual([]);
    expect(reserve).not.toHaveBeenCalled();
    expect(fixture.deduction).not.toHaveBeenCalled();
  });

  it("measures the full length of an MP3 with a bad frame in the middle", async () => {
    setup();
    spyOn(ffmpeg, "scanAudioDuration").mockRestore();
    const logger = createEndpointLogger(false, locale);
    const signal = new AbortController().signal;
    const mp3 = await ffmpeg.withFfmpegWorkspace(logger, async (workspace) => {
      const output = workspace.file("tone.mp3");
      await workspace.ffmpeg(["-f", "lavfi", "-i", "sine=d=2", output]);
      return await workspace.readOutput("tone.mp3");
    });
    // Two files joined, as a phone recorder or a downloader writes them.
    const twice = new Uint8Array(Buffer.concat([mp3, mp3]));
    const joined = new File([twice], "joined.mp3", { type: "audio/mpeg" });
    const seconds = await ffmpeg.scanAudioDuration(joined, signal, logger);
    expect(seconds).toBeGreaterThan(3.9);
  });

  it("logs container evidence and normalizes temp paths and heap pointers when scanAudioDuration fails", async () => {
    const fixture = setup();
    spyOn(ffmpeg, "scanAudioDuration").mockRestore();
    const logger: EndpointLogger = {
      error: fixture.error,
      info: fixture.info,
      warn: fixture.warn,
      vibe: () => undefined,
      debug: () => undefined,
      isDebugEnabled: false,
    };
    const corrupt = new File(
      [new Uint8Array([0x00, 0x01, 0x02, 0x03, 0x04, 0x05, 0x06, 0x07])],
      "broken.webm",
      { type: "audio/webm" },
    );
    expect(
      await ffmpeg.scanAudioDuration(
        corrupt,
        new AbortController().signal,
        logger,
      ),
    ).toBeNull();
    expect(fixture.warn).toHaveBeenCalledWith(
      "[STT] Could not measure audio duration",
      expect.objectContaining({
        reason: "failed",
        mimeType: "audio/webm",
        sizeBytes: 8,
        container: "unknown",
        mp4Brand: null,
        mp4Boxes: null,
        mp4Truncated: null,
        headHex: "0001020304050607",
        afterId3Hex: null,
      }),
    );
    const meta = fixture.warn.mock.calls.find(
      (call) => call[0] === "[STT] Could not measure audio duration",
    )?.[1];
    const detail =
      meta &&
      typeof meta === "object" &&
      "detail" in meta &&
      typeof meta.detail === "string"
        ? meta.detail
        : "";
    expect(detail).toContain("<tmp>/input.media");
    expect(detail).not.toMatch(/vibe-stt-duration-/);
    expect(detail).not.toMatch(/\b0x[0-9a-f]{6,}\b/i);
  });

  it.each([
    [SttModelId.QWEN3_ASR_0_6B, "qwen/qwen3-asr-0.6b"],
    [SttModelId.COHERE_TRANSCRIBE_2_NANO, "cohere/transcribe-2-nano"],
  ])("%s gets a browser WebM recording as WAV", async (modelId, providerModel) => {
    const uploaded: Array<{
      name: string;
      type: string;
      bytes: number;
      model: string | null;
    }> = [];
    const fixture = setup();
    fixture.providerAvailability.mockResolvedValue({
      ...availability,
      openRouter: true,
    });
    agentEnv.OPENROUTER_API_KEY ||= "fixture-only";
    const customFetch = async (
      _input: RequestInfo | URL,
      init?: RequestInit,
    ): Promise<Response> => {
      if (init?.body instanceof FormData) {
        const part = init.body.get("file");
        const modelField = init.body.get("model");
        if (part instanceof File) {
          uploaded.push({
            name: part.name,
            type: part.type,
            bytes: part.size,
            model: typeof modelField === "string" ? modelField : null,
          });
        }
      }
      return Response.json({ text: "hello from the recording" });
    };
    spyOn(fixtures, "createFixtureFetch").mockReturnValue(
      Object.assign(customFetch, { preconnect: globalThis.fetch.preconnect }),
    );
    const wavBytes = new Uint8Array(
      await Bun.file(
        "src/generated/ai-fixtures/media/test-voice.wav",
      ).arrayBuffer(),
    );
    const transcode = spyOn(ffmpeg, "transcodeAudioToWav").mockResolvedValue(
      new File([wavBytes], "audio.wav", { type: "audio/wav" }),
    );
    const webmFile = new File([wavBytes], "voice.webm", {
      type: "video/webm",
    });
    const logger: EndpointLogger = {
      error: fixture.error,
      info: fixture.info,
      warn: fixture.warn,
      vibe: () => undefined,
      debug: () => undefined,
      isDebugEnabled: false,
    };
    const context = rootlessToolExecutionContext();
    const result = await SpeechToTextRepository.transcribeAudio(
      [webmFile],
      user,
      locale,
      logger,
      modelId,
      context,
    );
    expect(result).toMatchObject({
      success: true,
      data: { response: { text: "hello from the recording" } },
    });
    expect(transcode).toHaveBeenCalledTimes(1);
    expect(transcode).toHaveBeenCalledWith(
      webmFile,
      logger,
      context.abortSignal,
    );
    expect(uploaded).toEqual([
      {
        name: "audio.wav",
        type: "audio/wav",
        bytes: wavBytes.length,
        model: providerModel,
      },
    ]);

    // Also verify real ffmpeg transcodeAudioToWav produces a valid RIFF/WAVE file
    transcode.mockRestore();
    const realWav = await ffmpeg.transcodeAudioToWav(
      new File([wavBytes], "voice.wav", { type: "audio/wav" }),
      logger,
    );
    expect(realWav).not.toBeNull();
    expect(realWav?.type).toBe("audio/wav");
    expect(realWav?.name).toBe("audio.wav");
    const header = new TextDecoder().decode(
      new Uint8Array(await realWav!.arrayBuffer()).slice(0, 4),
    );
    expect(header).toBe("RIFF");
  });

  it.each([false, true])(
    "retries a Qwen upload rejected for size once (second rejection: %s)",
    async (rejectCompact) => {
      const fixture = setup();
      const wav = await Bun.file(
        "src/generated/ai-fixtures/media/test-voice.wav",
      ).arrayBuffer();
      const original = new File([wav], "speech.wav", { type: "audio/wav" });
      const uploads: File[] = [];
      const fetchImpl = async (
        _input: RequestInfo | URL,
        init?: RequestInit,
      ): Promise<Response> => {
        if (init?.body instanceof FormData) {
          expect(init.body.get("model")).toBe("qwen/qwen3-asr-0.6b");
          const part = init.body.get("file");
          if (part instanceof File) {
            uploads.push(part);
          }
        }
        return uploads.length === 1 || rejectCompact
          ? Response.json(
              { error: { code: "request_body_too_large" } },
              { status: 413 },
            )
          : Response.json({ text: "Compact fixture transcribed." });
      };
      spyOn(fixtures, "createFixtureFetch").mockReturnValue(
        Object.assign(fetchImpl, { preconnect: globalThis.fetch.preconnect }),
      );
      const logger = {
        ...createEndpointLogger(false, locale),
        error: fixture.error,
      };
      const result = await SpeechToTextRepository.transcribeAudio(
        [original],
        user,
        locale,
        logger,
        SttModelId.QWEN3_ASR_0_6B,
        rootlessToolExecutionContext(),
      );

      expect(uploads).toHaveLength(2);
      expect(uploads[0]?.size).toBe(original.size);
      expect(uploads[1]?.type).toBe("audio/mpeg");
      expect(uploads[1]?.size).toBeLessThan(original.size);
      expect(result.success).toBe(!rejectCompact);
      expect(fixture.deduction).toHaveBeenCalledTimes(rejectCompact ? 0 : 1);
      expect(fixture.error).toHaveBeenCalledWith(
        "[STT] Transcription API error",
        expect.objectContaining({ status: 413 }),
      );
    },
  );

  it("sends a recording above NanoGPT's upload size as a small copy at once", async () => {
    const fixture = setup();
    // 150 s of silence, 16 kHz mono 16-bit: 4.8 MB, which NanoGPT refuses.
    const samples = 150 * 32_000;
    const header = Buffer.alloc(44);
    header.write("RIFF", 0);
    header.writeUInt32LE(36 + samples, 4);
    header.write("WAVEfmt ", 8);
    header.writeUInt32LE(16, 16);
    header.writeUInt16LE(1, 20);
    header.writeUInt16LE(1, 22);
    header.writeUInt32LE(16_000, 24);
    header.writeUInt32LE(32_000, 28);
    header.writeUInt16LE(2, 32);
    header.writeUInt16LE(16, 34);
    header.write("data", 36);
    header.writeUInt32LE(samples, 40);
    const original = new File(
      [new Uint8Array(header), new Uint8Array(samples)],
      "speech.wav",
      { type: "audio/wav" },
    );
    const uploads: File[] = [];
    const fetchImpl = async (
      _input: RequestInfo | URL,
      init?: RequestInit,
    ): Promise<Response> => {
      const part =
        init?.body instanceof FormData ? init.body.get("file") : null;
      if (part instanceof File) {
        uploads.push(part);
      }
      return Response.json({ text: "Long recording transcribed." });
    };
    spyOn(fixtures, "createFixtureFetch").mockReturnValue(
      Object.assign(fetchImpl, { preconnect: globalThis.fetch.preconnect }),
    );
    const result = await SpeechToTextRepository.transcribeAudio(
      [original],
      user,
      locale,
      { ...createEndpointLogger(false, locale), error: fixture.error },
      SttModelId.QWEN3_ASR_0_6B,
      rootlessToolExecutionContext(),
    );

    expect(result.success).toBe(true);
    expect(uploads).toHaveLength(1);
    expect(uploads[0]?.type).toBe("audio/mpeg");
    expect(uploads[0]?.size).toBeLessThan(1_000_000);
    expect(fixture.error).not.toHaveBeenCalled();
  });

  it("refuses a concurrent request when its full estimate cannot be held", async () => {
    const fixture = setup();
    const reserve = spyOn(
      CreditRepository,
      "reserveModelRequest",
    ).mockResolvedValue(
      success({
        holdId: null,
        granted: 0,
        available: 0,
        spendable: 50,
        reserved: 50,
      }),
    );
    expect(await fixture.submit()).toMatchObject({
      success: false,
      errorType: { errorKey: "errorTypes.payment_required" },
    });
    expect(reserve).toHaveBeenCalledWith(
      expect.objectContaining({
        desired: expect.any(Number),
        minimum: expect.any(Number),
      }),
      expect.anything(),
      expect.anything(),
      locale,
    );
    expect(fixture.calls).toEqual([]);
    expect(fixture.deduction).not.toHaveBeenCalled();
  });

  it("keeps a billed Eden transcription failure without a customer debit", async () => {
    const fixture = setup();
    const record = spyOn(receipts, "recordAbsorbedProviderCharge").mockResolvedValue(undefined);
    spyOn(providers, "getEnvAvailability").mockResolvedValue({
      ...availability,
      nanoGPT: false,
      edenAiStt: true,
    });
    spyOn(fixtures, "createFixtureFetch").mockReturnValue(
      Object.assign(
        async (input: RequestInfo | URL): Promise<Response> => {
          if (String(input) === EDEN_AI_URLS.upload) {
            return Response.json({ file_id: "eden-file" });
          }
          expect(String(input)).toBe(EDEN_AI_URLS.universalAiAsync);
          return Response.json({
            public_id: "eden-failed-job",
            status: "failed",
            cost: "0.001",
          });
        },
        { preconnect: globalThis.fetch.preconnect },
      ),
    );

    expect((await fixture.submit()).success).toBe(false);
    expect(fixture.deduction).not.toHaveBeenCalled();
    expect(record).toHaveBeenCalledTimes(1);
    expect(record).toHaveBeenCalledWith(
      expect.objectContaining({
        apiProvider: ApiProvider.EDEN_AI_STT,
        modelId: SttModelId.WHISPER_LARGE_V3,
        providerJobId: "eden-failed-job",
        costSource: "provider-reported",
        costUsd: 0.001,
        absorptionReason: "nothing-delivered",
      }),
      expect.anything(),
    );
  });

  it("classifies an explicit Eden AI empty transcript with zero segments as STT_NO_SPEECH_DETECTED", async () => {
    const fixture = setup();
    spyOn(providers, "getEnvAvailability").mockResolvedValue({
      ...availability,
      nanoGPT: false,
      edenAiStt: true,
    });
    spyOn(fixtures, "createFixtureFetch").mockReturnValue(
      Object.assign(
        async (input: RequestInfo | URL): Promise<Response> => {
          const url = String(input);
          if (url === EDEN_AI_URLS.upload) {
            return Response.json({
              file_id: "eden-file",
              metadata: { duration: 0.23 },
            });
          }
          expect(url).toBe(EDEN_AI_URLS.universalAiAsync);
          return Response.json({
            public_id: "eden-silent-job",
            status: "success",
            cost: "0.000023",
            output: { text: "", diarization: { entries: [] } },
          });
        },
        { preconnect: globalThis.fetch.preconnect },
      ),
    );

    const result = await fixture.submit();
    expect(result).toMatchObject({
      success: true,
      data: { response: { text: "" } },
    });
    expect(fixture.info).toHaveBeenCalledWith(
      "[STT] Provider reported no speech in audio",
      expect.objectContaining({
        outputPresent: true,
        textReported: true,
        segmentCount: 0,
        uploadDuration: 0.23,
      }),
    );
    expect(fixture.warn).not.toHaveBeenCalledWith(
      "[STT] Empty transcription received",
      expect.anything(),
    );
  });

  it("keeps warning when Eden AI omits output or reports diarization segments without text", async () => {
    for (const jobPayload of [
      { public_id: "eden-missing-output", status: "success", cost: "0.001" },
      {
        public_id: "eden-segments-no-text",
        status: "success",
        cost: "0.001",
        output: {
          text: "",
          diarization: {
            entries: [{ start_time: 0, end_time: 1.2, confidence: 0.9 }],
          },
        },
      },
    ]) {
      const fixture = setup();
      spyOn(providers, "getEnvAvailability").mockResolvedValue({
        ...availability,
        nanoGPT: false,
        edenAiStt: true,
      });
      spyOn(fixtures, "createFixtureFetch").mockReturnValue(
        Object.assign(
          async (input: RequestInfo | URL): Promise<Response> => {
            const url = String(input);
            if (url === EDEN_AI_URLS.upload) {
              return Response.json({
                file_id: "eden-file",
                metadata: { duration: 1.2 },
              });
            }
            return Response.json(jobPayload);
          },
          { preconnect: globalThis.fetch.preconnect },
        ),
      );

      const result = await fixture.submit();
      expect(result).toMatchObject({
        success: true,
        data: { response: { text: "" } },
      });
      expect(fixture.warn).toHaveBeenCalledWith(
        "[STT] Empty transcription received",
        expect.objectContaining({ providerJobId: jobPayload.public_id }),
      );
      mock.restore();
    }
  });
});
