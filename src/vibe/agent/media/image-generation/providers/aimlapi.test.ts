import {
  afterEach,
  beforeEach,
  describe,
  expect,
  mock,
  spyOn,
  test,
} from "bun:test";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";

import { coreEnv } from "../../../../core/env";
import { Environment } from "../../../../env/env-util";
import {
  activeProviderFamilyHold,
  clearRouteStalls,
} from "../../../ai-stream/providers/routing/route-stall-breaker";
import { agentEnv } from "../../../env";
import { ApiProvider, calculateCreditCost } from "../../../models/models";
import { requiresModelConsent } from "../../../models/uncensored-consent/constants";
import { aimlapiGuard } from "../../shared/aimlapi-guard";
import { isMediaFailureLogged } from "../../shared/media-tool-timing";
import { ContentLevel } from "../../../skills/enum";
import {
  getImageGenModelById,
  imageGenModelDefinitions,
  ImageGenModelId,
} from "../models";
import {
  AIMLAPI_GEMINI_ASPECT_RATIOS,
  AIMLAPI_GPT_IMAGE_ASPECT_RATIOS,
  AIMLAPI_IMAGE_ACCOUNT_POLICY,
  aimlapiGptImageSize,
  aimlapiImageFailureClass,
  aimlapiImageSize,
  generateWithAimlapi,
  isAimlapiInvalidParameter,
} from "./aimlapi";

/** Above this pixel count AI/ML API bills $0.042 instead of $0.024. */
const PRICE_STEP_PIXELS = 2_601_123;

interface RecordedCall {
  url: string;
  body: string | undefined;
  form: FormData | undefined;
}

function scriptedFetch(responses: Response[]): {
  fetchImpl: typeof globalThis.fetch;
  calls: RecordedCall[];
} {
  const calls: RecordedCall[] = [];
  const queue = [...responses];
  const handler = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    calls.push({
      url: String(input),
      body: typeof init?.body === "string" ? init.body : undefined,
      form: init?.body instanceof FormData ? init.body : undefined,
    });
    return queue.shift() ?? new Response("{}", { status: 500 });
  };
  return {
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    calls,
  };
}

const json = (body: WidgetData, status = 200): Response =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });

// Deterministic DNS for the SSRF guard that reads reference links: example
// hosts resolve to a documentation address, `.invalid` is NXDOMAIN.
void mock.module("node:dns/promises", () => ({
  lookup: async (host: string): Promise<{ address: string; family: number }[]> => {
    if (host.endsWith(".invalid")) {
      throw Object.assign(new Error(`getaddrinfo ENOTFOUND ${host}`), {
        code: "ENOTFOUND",
      });
    }
    return [{ address: "93.184.216.34", family: 4 }];
  },
}));

const logger = createEndpointLogger(false, "en-GLOBAL");
const safetyIdentifier = "a".repeat(64);

describe("aimlapiImageSize", () => {
  test("every offered ratio stays under the $0.024 price step", () => {
    const [route] =
      imageGenModelDefinitions[ImageGenModelId.SEEDREAM_5_5_UNCENSORED]
        .providers;
    const ratios =
      route && "supportedAspectRatios" in route
        ? (route.supportedAspectRatios ?? [])
        : [];
    expect(ratios.length).toBeGreaterThan(0);
    for (const ratio of ratios) {
      const { width, height } = aimlapiImageSize(ratio);
      const [w = 1, h = 1] = ratio.split(":").map(Number);
      expect(width * height).toBeLessThanOrEqual(PRICE_STEP_PIXELS);
      expect(width * height).toBeGreaterThan(1_900_000);
      expect(Math.abs(width / height - w / h)).toBeLessThan(0.02);
    }
    expect(aimlapiImageSize(undefined)).toEqual({ width: 1440, height: 1440 });
  });
});

describe("generateWithAimlapi", () => {
  let originalKey: typeof agentEnv.AIMLAPI_API_KEY;
  beforeEach(() => {
    aimlapiGuard.resetForTests();
    originalKey = agentEnv.AIMLAPI_API_KEY;
    agentEnv.AIMLAPI_API_KEY = "local-provider-fixture";
  });
  afterEach(() => {
    agentEnv.AIMLAPI_API_KEY = originalKey;
  });

  test("sends an explicit size and returns the url with the real cost", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      Response.json(
        {
          data: [{ url: "https://files.aimlapi.com/files/a.png" }],
          meta: { usage: { credits_used: 48000, usd_spent: 0.024 } },
        },
        {
          headers: {
            "cf-ray": "fixture-success-edge",
            date: "Wed, 01 Jan 2025 12:00:00 GMT",
          },
        },
      ),
    ]);
    const result = await generateWithAimlapi({
      providerModel: "aimlapi/seedream-5.5-uncensored",
      prompt: "a red apple",
      aspectRatio: "9:16",
      logger,
      locale: "en-GLOBAL",
      safetyIdentifier,
      fetchImpl,
    });
    expect(result.success && result.data).toEqual({
      imageUrl: "https://files.aimlapi.com/files/a.png",
      upstreamCostUsd: 0.024,
      providerJobId: undefined,
      providerEdgeId: "fixture-success-edge",
      providerResponseDate: "2025-01-01T12:00:00.000Z",
      submittedSize: "1088x1920",
      responseHeadersMs: expect.any(Number),
      firstBodyMs: expect.any(Number),
    });
    expect(calls[0]?.url).toBe("https://api.aimlapi.com/v1/images/generations");
    expect(JSON.parse(calls[0]?.body ?? "{}")).toEqual({
      model: "aimlapi/seedream-5.5-uncensored",
      prompt: "a red apple",
      safety_identifier: safetyIdentifier,
      size: { width: 1088, height: 1920 },
      response_format: "url",
    });
  });

  test.each([
    {
      providerModel: "blackforestlabs/flux-pro-1.1",
      size: { image_size: { width: 576, height: 1024 } },
      submittedSize: "576x1024",
    },
    {
      providerModel: "blackforestlabs/flux-pro-1.1-ultra",
      size: { aspect_ratio: "9:16" },
      submittedSize: "9:16",
    },
  ])("sends the documented portrait request for $providerModel", async ({ providerModel, size, submittedSize }) => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ data: [{ url: "https://files.aimlapi.com/files/flux.png" }] }),
    ]);
    const result = await generateWithAimlapi({
      providerModel,
      prompt: "a red apple",
      aspectRatio: "9:16",
      logger,
      locale: "en-GLOBAL",
      safetyIdentifier,
      fetchImpl,
    });

    expect(result.success && result.data.submittedSize).toBe(submittedSize);
    expect(JSON.parse(calls[0]?.body ?? "{}")).toEqual({
      model: providerModel,
      prompt: "a red apple",
      safety_identifier: safetyIdentifier,
      ...size,
    });
  });

  test("a reference past the 20 MiB request limit is refused before any call", async () => {
    const { fetchImpl, calls } = scriptedFetch([]);
    const bytes = Buffer.alloc(16 * 1024 * 1024, 7).toString("base64");
    const result = await generateWithAimlapi({
      providerModel: "google/gemini-nano-banana-3",
      prompt: "make it blue",
      inputMediaUrl: `data:image/png;base64,${bytes}`,
      logger,
      locale: "en-GLOBAL",
      safetyIdentifier,
      fetchImpl,
    });
    expect(calls).toEqual([]);
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
      message: expect.stringMatching(/16\.0 MB.*up to 15 MB/),
    });
  });

  test("a linked reference past the limit is read only up to it", async () => {
    const mb = 1024 * 1024;
    let sentMb = 0;
    const endless = new ReadableStream<Uint8Array>({
      pull(controller): void {
        sentMb += 1;
        controller.enqueue(new Uint8Array(mb));
      },
    });
    const { fetchImpl, calls } = scriptedFetch([
      new Response(endless, { headers: { "content-type": "image/png" } }),
    ]);
    const result = await generateWithAimlapi({
      providerModel: "openai/gpt-image-2.6-flare",
      prompt: "make it blue",
      inputMediaUrl: "https://example.com/endless.png",
      logger,
      locale: "en-GLOBAL",
      safetyIdentifier,
      fetchImpl,
    });
    expect(calls).toHaveLength(1);
    expect(sentMb).toBeLessThan(25);
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
      message: expect.stringContaining("up to 20 MB"),
    });
  });

  test("a reference just under the request limit is sent", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ data: [{ url: "https://files.aimlapi.com/files/b.png" }] }),
    ]);
    const bytes = Buffer.alloc(14 * 1024 * 1024, 7).toString("base64");
    const result = await generateWithAimlapi({
      providerModel: "google/gemini-nano-banana-3",
      prompt: "make it blue",
      inputMediaUrl: `data:image/png;base64,${bytes}`,
      logger,
      locale: "en-GLOBAL",
      safetyIdentifier,
      fetchImpl,
    });
    expect(calls).toHaveLength(1);
    expect(result.success).toBe(true);
  });

  test("an HTTP 400 content policy reply is classified as a content-policy refusal, while other 400 errors keep the provider's words", async () => {
    const { fetchImpl } = scriptedFetch([
      json({ error: { name: "ProviderError", message: "Content policy violation" } }, 400),
      json({ error: { name: "ProviderError", message: "Unsupported image format" } }, 400),
    ]);
    const policyResult = await generateWithAimlapi({
      providerModel: "aimlapi/seedream-5.5-uncensored",
      prompt: "x",
      logger,
      locale: "en-GLOBAL",
      safetyIdentifier,
      fetchImpl,
    });
    expect(policyResult).toMatchObject({
      success: true,
      data: { imageUrl: "", refusal: { kind: "contentPolicy" } },
    });
    const otherResult = await generateWithAimlapi({
      providerModel: "aimlapi/seedream-5.5-uncensored",
      prompt: "x",
      logger,
      locale: "en-GLOBAL",
      safetyIdentifier,
      fetchImpl,
    });
    expect(!otherResult.success && otherResult.message).toContain(
      "Unsupported image format (HTTP 400)",
    );
  });

  test("a connection reset names whether the provider had answered", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const reset = (): Error =>
      Object.assign(new Error("The socket connection was closed"), {
        code: "ECONNRESET",
      });
    const generate = async (
      fetchResponse: () => Promise<Response>,
    ): Promise<void> => {
      const result = await generateWithAimlapi({
        providerModel: "aimlapi/seedream-5.5-uncensored",
        prompt: "x",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl: Object.assign(fetchResponse, {
          preconnect: fetch.preconnect,
        }),
      });
      expect(result.success).toBe(false);
    };
    try {
      await generate(() => Promise.reject(reset()));
      await generate(async () => {
        const body = new ReadableStream<Uint8Array>({
          pull: (controller) => controller.error(reset()),
        });
        return new Response(body, { headers: { "x-request-id": "job-1" } });
      });
      const receipt = {
        attempt: 1,
        elapsedMs: expect.any(Number),
        startedAt: expect.any(String),
        method: "POST",
        host: "api.aimlapi.com",
      };
      expect(error.mock.calls.map((call) => call[1])).toEqual([
        expect.objectContaining({
          openRequest: {
            ...receipt,
            phase: "before-headers",
            httpStatus: null,
            providerJobId: null,
          },
        }),
        expect.objectContaining({
          openRequest: {
            ...receipt,
            phase: "during-body",
            httpStatus: 200,
            providerJobId: "job-1",
          },
        }),
      ]);
    } finally {
      error.mockRestore();
    }
  });

  test("an invalid-parameter 400 answers in our words and keeps the provider's in the error log", async () => {
    // prod 2026-12-15 kXlyMITM7Bu-mUcf: a 33:1 reference on Seedream.
    const providerText =
      "The parameter `image` specified in the request are not valid: expected the aspect ratio to be between 0.06 and 16.00, but received image with aspect ratio: 33.03 instead. Request id: test-request";
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
    const { fetchImpl } = scriptedFetch([
      json({ error: { name: "ProviderError", message: providerText } }, 400),
    ]);
    const result = await generateWithAimlapi({
      providerModel: "aimlapi/seedream-5.5-uncensored",
      prompt: "x",
      logger,
      locale: "en-GLOBAL",
      safetyIdentifier,
      fetchImpl,
    });
    expect(result.success).toBe(false);
    const message = result.success ? "" : result.message;
    expect(message).not.toContain("specified in the request");
    expect(message).toContain("HTTP 400");
    expect(result.success ? null : result.errorType?.errorKey).toBe(
      ErrorResponseTypes.VALIDATION_ERROR.errorKey,
    );
    expect(error).toHaveBeenCalledWith(
      "[AIMLAPI Images] API error",
      expect.objectContaining({
        status: 400,
        failureClass: "invalid-parameter",
        error: expect.stringContaining("aspect ratio: 33.03"),
      }),
    );
    } finally {
      error.mockRestore();
    }
  });

  test("returns re-upload guidance for a Gemini edit with a decoder rejection", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ error: {
        message: "The provided file is malformed or corrupted and could not be decoded.",
      } }, 400),
    ]);
    const result = await generateWithAimlapi({
      providerModel: "google/gemini-nano-banana-3",
      prompt: "fixture",
      inputMediaUrl: "data:image/png;base64,AAAA",
      logger,
      locale: "en-GLOBAL",
      safetyIdentifier,
      fetchImpl,
    });

    expect(result).toMatchObject({
      success: false,
      expected: true,
      message: expect.stringContaining("upload it again"),
    });
    expect(calls).toHaveLength(1);
  });

  test("returns the typed refusal and counts AI/ML API's confirmed policy rejection", async () => {
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const message =
      "This request cannot be processed due to provider's usage policy violation.";
    try {
      const { fetchImpl } = scriptedFetch([
        json({ error: { message } }, 400),
        json(
          {
            error: {
              message:
                "The request failed because the output image may be related to copyright restrictions. Request id: q_jmLpClQU9tFPTUaeUxY",
            },
          },
          400,
        ),
        json({ error: { message } }, 500),
        json({ error: { message } }, 500),
      ]);
      const params = {
        providerModel: "aimlapi/seedream-5.5-uncensored",
        prompt: "x",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
        retryDelayMs: 0,
      } satisfies Parameters<typeof generateWithAimlapi>[0];
      const refusal = await generateWithAimlapi(params);
      expect(refusal).toMatchObject({
        success: true,
        data: {
          imageUrl: "",
          refusal: { kind: "contentPolicy", message: expect.any(String) },
        },
      });
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.AIMLAPI_IMAGE_POLICY_REFUSED,
        expect.objectContaining({ status: 400 }),
      );
      expect(error).not.toHaveBeenCalled();

      expect(await generateWithAimlapi(params)).toMatchObject({
        success: true,
        data: { imageUrl: "", refusal: { kind: "contentPolicy" } },
      });
      expect(info).toHaveBeenLastCalledWith(
        OperationalOutcome.AIMLAPI_IMAGE_POLICY_REFUSED,
        expect.objectContaining({
          refusalKind: "copyrightOutput",
          providerRequestId: "q_jmLpClQU9tFPTUaeUxY",
        }),
      );
      expect(error).not.toHaveBeenCalled();

      const outage = await generateWithAimlapi(params);
      expect(outage).toMatchObject({ success: false });
      // The "[AIMLAPI Images] API error" row below is this failure's row:
      // the tool's turn timing raises no second slow-wait row for it.
      expect(!outage.success && isMediaFailureLogged(outage)).toBe(true);
      expect(info.mock.calls.filter(([name]) => name === OperationalOutcome.AIMLAPI_SEEDREAM_SUBMITTED)).toHaveLength(3);
      expect(info.mock.calls.filter(([name]) => name === OperationalOutcome.AIMLAPI_SEEDREAM_COPYRIGHT_REFUSED)).toHaveLength(1);
      expect(info.mock.calls.filter(([name]) => name === OperationalOutcome.AIMLAPI_SEEDREAM_USAGE_POLICY_REFUSED)).toHaveLength(1);
      expect(error).toHaveBeenCalledWith(
        "[AIMLAPI Images] API error",
        expect.objectContaining({ status: 500 }),
      );
    } finally {
      info.mockRestore();
      error.mockRestore();
    }
  });

  test("gives a Flare safety refusal the localized result and keeps the vendor receipt on the refusal record", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    try {
      const { fetchImpl } = scriptedFetch([
        json(
          {
            error: {
              message:
                "Your request was rejected by the safety system. If you believe this is an error, contact us at help@aimlapi.com and include the request ID fixture-flare_1.",
            },
          },
          400,
        ),
      ]);
      const result = await generateWithAimlapi({
        providerModel: "openai/gpt-image-2.6-flare",
        prompt: "fixture",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
      });
      expect(result).toMatchObject({
        success: true,
        data: { imageUrl: "", refusal: { kind: "contentPolicy" } },
      });
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.AIMLAPI_IMAGE_POLICY_REFUSED,
        expect.objectContaining({
          status: 400,
          model: "openai/gpt-image-2.6-flare",
          refusalKind: "safetySystem",
          providerRequestId: "fixture-flare_1",
        }),
      );
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
      info.mockRestore();
    }
  });

  test("recognizes the HTTP 200 Flare safety refusal with a header-only receipt", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    try {
      const { fetchImpl, calls } = scriptedFetch([
        Response.json(
          {
            data: null,
            error: {
              message:
                "Your request was rejected by the safety system. If you believe this is an error, contact us at help@aimlapi.com",
            },
          },
          { status: 200, headers: { "x-request-id": "fixture-flare-header" } },
        ),
      ]);
      const result = await generateWithAimlapi({
        providerModel: "openai/gpt-image-2.6-flare",
        prompt: "fixture",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
      });
      expect(result).toMatchObject({
        success: true,
        data: { imageUrl: "", refusal: { kind: "contentPolicy" } },
      });
      expect(calls).toHaveLength(1);
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.AIMLAPI_IMAGE_POLICY_REFUSED,
        expect.objectContaining({
          status: 200,
          refusalKind: "safetySystem",
          providerRequestId: "fixture-flare-header",
        }),
      );
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
      info.mockRestore();
    }
  });

  test("uses the input moderation code even when the vendor changes its wording", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    try {
      const requestId = "fixture-input-refusal";
      const body = {
        error: { code: "moderation_blocked", message: "Input declined." },
        moderation_details: { moderation_stage: "input" },
      };
      const { fetchImpl } = scriptedFetch([
        Response.json(body, { status: 400, headers: { "x-request-id": requestId } }),
        json({ ...body, moderation_details: { moderation_stage: "output" } }, 400),
        json(body, 503),
        json(body, 503),
        json({ ...body, error: { code: "different_code" } }, 400),
      ]);
      const params = {
        providerModel: "openai/gpt-image-2.6-flare",
        prompt: "fixture",
        safetyIdentifier,
        logger,
        locale: "en-GLOBAL",
        fetchImpl,
        retryDelayMs: 0,
      } satisfies Parameters<typeof generateWithAimlapi>[0];
      expect(await generateWithAimlapi(params)).toMatchObject({
        success: true,
        data: { imageUrl: "", refusal: { kind: "contentPolicy", message: expect.any(String) } },
      });
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.AIMLAPI_IMAGE_POLICY_REFUSED,
        expect.objectContaining({
          status: 400,
          refusalKind: "inputModeration",
          moderationStage: "input",
          errorCode: "moderation_blocked",
          providerRequestId: requestId,
        }),
      );
      for (let index = 0; index < 3; index++) {
        expect((await generateWithAimlapi(params)).success).toBe(false);
      }
    } finally {
      error.mockRestore();
      info.mockRestore();
    }
  });

  test("stops sending requests for an end user the provider blocked", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const until = "2099-06-01T16:48:35.403Z";
      const { fetchImpl, calls } = scriptedFetch([
        json(
          {
            error: {
              message: `Usage policy restriction: requests for this end user (the "user"/"safety_identifier" you sent) are blocked until ${until} after usage policy violations reported by the provider. Contact help@aimlapi.com.`,
            },
          },
          403,
        ),
      ]);
      const params = {
        providerModel: "aimlapi/seedream-5.5-uncensored",
        prompt: "x",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier: "blocked-end-user-test",
        fetchImpl,
        retryDelayMs: 0,
      } satisfies Parameters<typeof generateWithAimlapi>[0];
      for (let index = 0; index < 3; index++) {
        // Every answer, the first and the short-circuited ones, names when
        // the provider's block ends.
        expect(await generateWithAimlapi(params)).toMatchObject({
          success: true,
          data: {
            imageUrl: "",
            refusal: {
              kind: "contentPolicy",
              message: expect.stringContaining("until Jun 1, 04:48 PM UTC."),
            },
          },
        });
      }
      expect(calls.length).toBe(1);
      expect(error).toHaveBeenCalledTimes(1);
      expect(error).toHaveBeenLastCalledWith(
        "[AIMLAPI Images] Provider blocked the end user",
        expect.objectContaining({ status: 403, blockedUntil: until }),
      );
    } finally {
      error.mockRestore();
    }
  });

  test("reports a provider account restriction as a failover-eligible family hold", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const { fetchImpl, calls } = scriptedFetch([
        Response.json(
          {
            error: {
              message:
                "Usage policy restriction: access to google models is closed for this account after usage policy violations reported by the provider.",
              data: { kind: "err_trust_provider_closed" },
            },
          },
          { status: 403, headers: { "x-request-id": "fixture-account-policy" } },
        ),
        json({ error: { message: "Forbidden" } }, 403),
      ]);
      const params = {
        providerModel: "google/gemini-nano-banana-3",
        prompt: "fixture",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
      } satisfies Parameters<typeof generateWithAimlapi>[0];

      const restricted = await generateWithAimlapi(params);
      expect(restricted).toMatchObject({
        success: false,
        message:
          "The image provider restricted access to this model under its usage policy. No credits were charged.",
      });
      if (!restricted.success) {
        expect(httpFailureSource(restricted)?.denialCode).toBe(
          AIMLAPI_IMAGE_ACCOUNT_POLICY,
        );
      }
      expect(
        activeProviderFamilyHold(
          ApiProvider.AIMLAPI,
          "google/gemini-nano-banana-3",
        ),
      ).toBeDefined();
      expect(calls).toHaveLength(1);
      expect(error).toHaveBeenCalledWith(
        "[AIMLAPI Images] Provider restricted image requests for the account",
        expect.objectContaining({
          status: 403,
          refusalKind: "accountPolicy",
          providerRequestId: "fixture-account-policy",
          family: "google",
        }),
      );
      expect((await generateWithAimlapi(params)).success).toBe(false);
      expect(calls).toHaveLength(2);
      expect(error).toHaveBeenLastCalledWith(
        "[AIMLAPI Images] API error",
        expect.objectContaining({ status: 403, failureClass: "http-403" }),
      );
    } finally {
      clearRouteStalls();
      error.mockRestore();
    }
  });

  test("returns the charge AI/ML API reports for a refused call so it is stored as absorbed cost", async () => {
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    try {
      const { fetchImpl } = scriptedFetch([
        json({
          data: [],
          message: "This request cannot be processed due to Provider's usage policy violation.",
          meta: { usage: { usd_spent: 0.024 } },
        }),
      ]);
      const result = await generateWithAimlapi({
        providerModel: "google/gemini-nano-banana-2.1",
        prompt: "fixture",
        safetyIdentifier,
        logger,
        locale: "en-GLOBAL",
        fetchImpl,
      });
      expect(result).toMatchObject({
        success: true,
        data: {
          imageUrl: "",
          upstreamCostUsd: 0.024,
          refusal: { kind: "contentPolicy" },
        },
      });
    } finally {
      info.mockRestore();
    }
  });

  test("classifies a successful HTTP response with a policy refusal and no image", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    try {
      const { fetchImpl } = scriptedFetch([
        json({
          data: [],
          message: "This request cannot be processed due to Provider's usage policy violation.",
          meta: { usage: { usd_spent: 0 } },
        }),
        json({ data: [] }),
      ]);
      const params = {
        providerModel: "google/gemini-nano-banana-2.1",
        prompt: "fixture",
        safetyIdentifier,
        logger,
        locale: "en-GLOBAL",
        fetchImpl,
      } satisfies Parameters<typeof generateWithAimlapi>[0];
      expect(await generateWithAimlapi(params)).toMatchObject({
        success: true,
        data: { imageUrl: "", refusal: { kind: "contentPolicy" } },
      });
      expect(info).toHaveBeenLastCalledWith(
        OperationalOutcome.AIMLAPI_IMAGE_POLICY_REFUSED,
        expect.objectContaining({
          status: 200,
          refusalKind: "usagePolicy",
          upstreamCostUsd: 0,
        }),
      );
      expect(error).not.toHaveBeenCalled();
      expect((await generateWithAimlapi(params)).success).toBe(false);
      expect(error).toHaveBeenLastCalledWith(
        "[AIMLAPI Images] No image URL in response",
        expect.objectContaining({ status: 200, failureClass: "http-200" }),
      );
    } finally {
      error.mockRestore();
      info.mockRestore();
    }
  });

  test("Gemini image: 1K at the asked ratio, a square when none, reference in image_urls", async () => {
    const reply = (): Response =>
      json({
        data: [{ url: "https://files.aimlapi.com/files/b.png" }],
        meta: { usage: { credits_used: 1, usd_spent: 0.067203 } },
      });
    const { fetchImpl, calls } = scriptedFetch([reply(), reply(), reply()]);
    const run = (
      aspectRatio: string | undefined,
      inputMediaUrl: string | undefined,
    ): ReturnType<typeof generateWithAimlapi> =>
      generateWithAimlapi({
        providerModel: "google/gemini-3.1-flash-image-preview",
        prompt: "a red apple",
        aspectRatio,
        inputMediaUrl,
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
      });
    const first = await run("16:9", undefined);
    expect(first.success && first.data.upstreamCostUsd).toBe(0.067203);
    await run(undefined, undefined);
    await run(undefined, "data:image/png;base64,AAAA");
    expect(calls.map((call) => JSON.parse(call.body ?? "{}"))).toEqual([
      {
        model: "google/gemini-3.1-flash-image-preview",
        prompt: "a red apple",
        safety_identifier: safetyIdentifier,
        resolution: "1K",
        aspect_ratio: "16:9",
      },
      {
        model: "google/gemini-3.1-flash-image-preview",
        prompt: "a red apple",
        safety_identifier: safetyIdentifier,
        resolution: "1K",
        aspect_ratio: "1:1",
      },
      {
        model: "google/gemini-3.1-flash-image-preview",
        prompt: "a red apple",
        safety_identifier: safetyIdentifier,
        resolution: "1K",
        image_urls: ["data:image/png;base64,AAAA"],
      },
    ]);
    expect(
      calls.every(
        (call) => call.url === "https://api.aimlapi.com/v1/images/generations",
      ),
    ).toBe(true);
  });

  test("Nano Banana Pro: text to image on its id, a reference edit on the -edit id", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ data: [{ url: "https://cdn.example.com/a.png" }] }),
      json({ data: [{ url: "https://cdn.example.com/b.png" }] }),
    ]);
    const base = {
      providerModel: "google/gemini-3-pro-image-preview",
      prompt: "fixture",
      safetyIdentifier,
      logger,
      locale: "en-GLOBAL",
      fetchImpl,
    } satisfies Parameters<typeof generateWithAimlapi>[0];
    expect((await generateWithAimlapi(base)).success).toBe(true);
    expect(
      (
        await generateWithAimlapi({
          ...base,
          inputMediaUrl: "data:image/png;base64,AAAA",
        })
      ).success,
    ).toBe(true);
    expect(JSON.parse(calls[0]?.body ?? "{}")).toMatchObject({
      model: "google/gemini-3-pro-image-preview",
    });
    expect(JSON.parse(calls[1]?.body ?? "{}")).toMatchObject({
      model: "google/gemini-3-pro-image-preview-edit",
      image_urls: ["data:image/png;base64,AAAA"],
    });
  });

  test("GPT Image: WxH size on generations, the reference as a multipart edit", async () => {
    const reply = (): Response =>
      json({
        data: [{ url: "https://files.aimlapi.com/files/c.png" }],
        meta: { usage: { credits_used: 1, usd_spent: 0.030492 } },
      });
    const { fetchImpl, calls } = scriptedFetch([
      reply(),
      new Response(new Uint8Array([137, 80, 78, 71]), {
        headers: { "content-type": "image/png" },
      }),
      reply(),
    ]);
    const generated = await generateWithAimlapi({
      providerModel: "openai/gpt-image-2.6-flare",
      prompt: "a red apple",
      aspectRatio: "3:2",
      logger,
      locale: "en-GLOBAL",
      safetyIdentifier,
      fetchImpl,
    });
    expect(generated.success && generated.data.submittedSize).toBe(
      "1536x1024",
    );
    expect(JSON.parse(calls[0]?.body ?? "{}")).toEqual({
      model: "openai/gpt-image-2.6-flare",
      prompt: "a red apple",
      safety_identifier: safetyIdentifier,
      size: "1536x1024",
      response_format: "url",
    });

    const edited = await generateWithAimlapi({
      providerModel: "openai/gpt-image-2.6-flare",
      prompt: "make it green",
      inputMediaUrl: "https://example.com/apple.png",
      logger,
      locale: "en-GLOBAL",
      safetyIdentifier,
      fetchImpl,
    });
    expect(edited.success && edited.data.imageUrl).toBe(
      "https://files.aimlapi.com/files/c.png",
    );
    expect(calls[1]?.url).toBe("https://example.com/apple.png");
    expect(calls[2]?.url).toBe("https://api.aimlapi.com/v1/images/edits");
    const form = calls[2]?.form;
    expect(form?.get("model")).toBe("openai/gpt-image-2.6-flare");
    expect(form?.get("prompt")).toBe("make it green");
    expect(form?.get("safety_identifier")).toBe(safetyIdentifier);
    expect(form?.get("size")).toBe("1024x1024");
    const image = form?.get("image");
    expect(image instanceof File && image.type).toBe("image/png");
  });

  test("names the env key when AIMLAPI_API_KEY is missing", async () => {
    agentEnv.AIMLAPI_API_KEY = undefined;
    const { fetchImpl, calls } = scriptedFetch([]);
    const result = await generateWithAimlapi({
      providerModel: "aimlapi/seedream-5.5-uncensored",
      prompt: "x",
      logger,
      locale: "en-GLOBAL",
      safetyIdentifier,
      fetchImpl,
    });
    expect(!result.success && result.message).toContain("AIMLAPI_API_KEY");
    expect(calls).toHaveLength(0);
  });

  test("retries once on transient HTTP 500 and recovers with the generated image", async () => {
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const { fetchImpl, calls } = scriptedFetch([
        Response.json(
          {
            error: {
              message:
                "The provider completed without returning any image output.",
            },
          },
          { status: 500, headers: { "x-request-id": "fixture-job-1" } },
        ),
        Response.json(
          {
            data: [{ url: "https://files.aimlapi.com/files/recovered.png" }],
            meta: { usage: { credits_used: 1, usd_spent: 0.067 } },
          },
          { status: 200, headers: { "x-request-id": "fixture-job-2" } },
        ),
      ]);
      const result = await generateWithAimlapi({
        providerModel: "google/gemini-nano-banana-3",
        prompt: "edit lighting",
        inputMediaUrl: "data:image/png;base64,AAAA",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
        retryDelayMs: 0,
      });
      expect(calls).toHaveLength(2);
      expect(result.success && result.data).toMatchObject({
        imageUrl: "https://files.aimlapi.com/files/recovered.png",
        providerJobId: "fixture-job-2",
        upstreamCostUsd: 0.067,
      });
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[AIMLAPI Images] Recovered after upstream HTTP 5xx",
        expect.objectContaining({
          model: "google/gemini-nano-banana-3",
          previousStatus: 500,
          previousProviderJobId: "fixture-job-1",
          providerJobId: "fixture-job-2",
        }),
      );
    } finally {
      info.mockRestore();
      error.mockRestore();
    }
  });

  test.each([200, 500])(
    "preserves model maintenance on HTTP %i without resubmitting",
    async (status) => {
      using error = spyOn(logger, "error").mockImplementation(() => undefined);
      const reply = json(
        {
          error: {
            message: "The model is under maintenance, please contact support.",
          },
        },
        status,
      );
      reply.headers.set("x-request-id", "fixture-maintenance-request");
      const { fetchImpl, calls } = scriptedFetch([reply]);
      const result = await generateWithAimlapi({
        providerModel: "aimlapi/seedream-5.5-uncensored",
        prompt: "a red apple",
        safetyIdentifier,
        logger,
        locale: "en-GLOBAL",
        fetchImpl,
      });

      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        message: expect.stringContaining("The model is under maintenance"),
      });
      expect(calls).toHaveLength(1);
      expect(error).toHaveBeenCalledWith(
        "[AIMLAPI Images] API error",
        expect.objectContaining({
          status,
          failureClass: "model-maintenance",
          occurrenceEvidence: expect.objectContaining({
            status,
            providerJobId: "fixture-maintenance-request",
            failureClass: "model-maintenance",
          }),
        }),
      );
      expect(aimlapiImageFailureClass(500, "Internal error")).toBe("http-500");
    },
  );

  test("lets a configured alternate take over after a Nano Banana job returned no image", async () => {
    const { fetchImpl, calls } = scriptedFetch([
      json({ error: { message: "The provider completed without returning any image output." } }, 500),
    ]);
    const result = await generateWithAimlapi({
      providerModel: "google/gemini-nano-banana-3",
      prompt: "edit lighting",
      inputMediaUrl: "data:image/png;base64,AAAA",
      nextRouteAvailable: true,
      safetyIdentifier,
      logger,
      locale: "en-GLOBAL",
      fetchImpl,
    });

    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      message: expect.stringContaining("HTTP 500"),
    });
    expect(calls).toHaveLength(1);
  });

  test("logs both attempts when HTTP 5xx persists on retry", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const { fetchImpl, calls } = scriptedFetch([
        Response.json(
          { error: { message: "Internal failure 1" } },
          {
            status: 500,
            headers: {
              "x-request-id": "fixture-fail-1",
              "cf-ray": "fixture-edge-1",
              date: "Wed, 01 Jan 2025 12:00:00 GMT",
            },
          },
        ),
        Response.json(
          { error: { message: "Internal failure 2" } },
          { status: 502, headers: { "x-request-id": "fixture-fail-2" } },
        ),
      ]);
      const result = await generateWithAimlapi({
        providerModel: "google/gemini-nano-banana-3",
        prompt: "edit lighting",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
        retryDelayMs: 0,
      });
      expect(calls).toHaveLength(2);
      expect(result.success).toBe(false);
      expect(error).toHaveBeenCalledWith(
        "[AIMLAPI Images] API error",
        expect.objectContaining({
          status: 502,
          attempts: 2,
          previousStatus: 500,
          previousProviderJobId: "fixture-fail-1",
          providerJobId: "fixture-fail-2",
          supplierAttempts: [
            {
              status: 500,
              providerJobId: "fixture-fail-1",
              edgeRequestId: "fixture-edge-1",
              requestStartedAt: expect.any(String),
              responseDate: "2025-01-01T12:00:00.000Z",
              responseHeadersMs: expect.any(Number),
              responseBodyMs: expect.any(Number),
              retryAfterMs: null,
            },
            {
              status: 502,
              providerJobId: "fixture-fail-2",
              edgeRequestId: null,
              requestStartedAt: expect.any(String),
              responseDate: null,
              responseHeadersMs: expect.any(Number),
              responseBodyMs: expect.any(Number),
              retryAfterMs: null,
            },
          ],
        }),
      );
    } finally {
      error.mockRestore();
    }
  });

  test("classifies GPT Image Sunburst safety refusal with safety_violations suffix", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    try {
      const { fetchImpl } = scriptedFetch([
        Response.json(
          {
            error: {
              message:
                "Your request was rejected by the safety system. If you believe this is an error, contact us at help@aimlapi.com and include the request ID fixture-sunburst-1. safety_violations=[sexual].",
            },
          },
          { status: 400, headers: { "x-request-id": "fixture-sunburst-1" } },
        ),
      ]);
      const result = await generateWithAimlapi({
        providerModel: "openai/gpt-image-2.6-sunburst",
        prompt: "fixture",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
      });
      expect(result).toMatchObject({
        success: true,
        data: { imageUrl: "", refusal: { kind: "contentPolicy" } },
      });
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.AIMLAPI_IMAGE_POLICY_REFUSED,
        expect.objectContaining({
          status: 400,
          model: "openai/gpt-image-2.6-sunburst",
          refusalKind: "safetySystem",
          providerRequestId: "fixture-sunburst-1",
        }),
      );
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
      info.mockRestore();
    }
  });

  test("classifies a plain-text Sunburst safety refusal (no JSON body) as a refusal", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    try {
      const { fetchImpl } = scriptedFetch([
        new Response(
          "Your request was rejected by the safety system. If you believe this is an error, contact us at help@aimlapi.com and include the request ID fixture-plain-1. safety_violations=[sexual].",
          { status: 400, headers: { "content-type": "text/plain" } },
        ),
      ]);
      const result = await generateWithAimlapi({
        providerModel: "openai/gpt-image-2.6-sunburst",
        prompt: "fixture",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
      });
      expect(result).toMatchObject({
        success: true,
        data: { imageUrl: "", refusal: { kind: "contentPolicy" } },
      });
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.AIMLAPI_IMAGE_POLICY_REFUSED,
        expect.objectContaining({
          refusalKind: "safetySystem",
          providerRequestId: "fixture-plain-1",
        }),
      );
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
      info.mockRestore();
    }
  });

  test("classifies Gemini IMAGE_SAFETY 400 refusal via shared policy classifier and counts once", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    try {
      const { fetchImpl } = scriptedFetch([
        json({ error: { message: "Blocked by safety filter: IMAGE_SAFETY" } }, 400),
      ]);
      const result = await generateWithAimlapi({
        providerModel: "google/gemini-nano-banana-3",
        prompt: "fixture",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
      });
      expect(result).toMatchObject({
        success: true,
        data: { imageUrl: "", refusal: { kind: "contentPolicy" } },
      });
      expect(
        info.mock.calls.filter(
          ([name]) => name === OperationalOutcome.AIMLAPI_IMAGE_POLICY_REFUSED,
        ),
      ).toHaveLength(1);
      expect(error).not.toHaveBeenCalled();
    } finally {
      error.mockRestore();
      info.mockRestore();
    }
  });

  test("waits out the supplier Retry-After on an overload and fails without retry past the cap", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    try {
      const overloaded = (retryAfter: string): Response =>
        Response.json(
          { error: { message: "The service is temporarily overloaded. Please retry shortly." } },
          { status: 529, headers: { "retry-after": retryAfter } },
        );
      const { fetchImpl, calls } = scriptedFetch([
        overloaded("0"),
        json({ data: [{ url: "https://cdn.example.com/a.png" }] }),
        overloaded("120"),
      ]);
      const params = {
        providerModel: "aimlapi/seedream-5.5-uncensored",
        prompt: "x",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
        retryDelayMs: 0,
      } satisfies Parameters<typeof generateWithAimlapi>[0];
      expect(await generateWithAimlapi(params)).toMatchObject({
        success: true,
        data: { imageUrl: "https://cdn.example.com/a.png" },
      });
      expect(info).toHaveBeenCalledWith(
        "[AIMLAPI Images] Retrying after transient upstream HTTP 5xx",
        expect.objectContaining({ status: 529, retryAfterMs: 0 }),
      );
      expect((await generateWithAimlapi(params)).success).toBe(false);
      expect(calls).toHaveLength(3);
      expect(error).toHaveBeenLastCalledWith(
        "[AIMLAPI Images] API error",
        expect.objectContaining({
          status: 529,
          failureClass: "overloaded",
          retryAfterMs: 120_000,
        }),
      );
    } finally {
      error.mockRestore();
      info.mockRestore();
    }
  });

  test("keeps an HTML gateway failure out of the result and honors its retry delay", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const { fetchImpl, calls } = scriptedFetch([
        new Response("<!DOCTYPE html><title>Gateway error</title>", {
          status: 520,
          headers: {
            "content-type": "text/html; charset=UTF-8",
            "retry-after": "60",
            "cf-ray": "fixture-gateway",
          },
        }),
      ]);
      const result = await generateWithAimlapi({
        providerModel: "aimlapi/seedream-5.5-uncensored",
        prompt: "fixture",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
      });
      expect(result).toMatchObject({
        success: false,
        message: "External service error: HTTP 520",
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
      expect(calls).toHaveLength(1);
      expect(error).toHaveBeenCalledWith(
        "[AIMLAPI Images] API error",
        expect.objectContaining({
          status: 520,
          gatewayHtml: true,
          retryAfterExceededBudget: true,
          error: "Gateway returned HTML (HTTP 520)",
          supplierAttempts: [
            expect.objectContaining({
              edgeRequestId: "fixture-gateway",
              requestStartedAt: expect.any(String),
              retryAfterMs: 60_000,
            }),
          ],
        }),
      );
    } finally {
      error.mockRestore();
    }
  });

  test("a reference link to a host that does not exist is a missing link, not a provider failure", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    // Production guard behaviour (test/dev runs skip the DNS check).
    const originalEnvironment = coreEnv.NODE_ENV;
    const originalPreviewMode = coreEnv.IS_PREVIEW_MODE;
    coreEnv.NODE_ENV = Environment.PRODUCTION;
    coreEnv.IS_PREVIEW_MODE = false;
    try {
      const calls: string[] = [];
      const handler = async (input: RequestInfo | URL): Promise<Response> => {
        calls.push(String(input));
        return new Response("{}", { status: 500 });
      };
      const result = await generateWithAimlapi({
        providerModel: "openai/gpt-image-2.6-sunburst",
        prompt: "edit",
        inputMediaUrl: "https://files.invalid/a.png",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
      });
      expect(result.success).toBe(false);
      expect(!result.success && result.errorType?.errorKey).toBe(
        "errorTypes.not_found",
      );
      // Neither the link nor AI/ML API was called.
      expect(calls).toEqual([]);
      expect(error).not.toHaveBeenCalled();
      expect(warn).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.REMOTE_IMAGE_HOST_UNKNOWN,
        expect.objectContaining({ tool: "generate-image", host: "files.invalid" }),
      );
    } finally {
      coreEnv.NODE_ENV = originalEnvironment;
      coreEnv.IS_PREVIEW_MODE = originalPreviewMode;
      error.mockRestore();
      warn.mockRestore();
      info.mockRestore();
    }
  });

  test("retries once on HTTP 200 proxy read timeout and recovers", async () => {
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const { fetchImpl, calls } = scriptedFetch([
        Response.json(
          {
            error:
              "The origin web server did not return a complete response within the 120-second Proxy Read Timeout window.",
          },
          { status: 200, headers: { "x-request-id": "fixture-timeout-1" } },
        ),
        Response.json(
          {
            data: [{ url: "https://files.aimlapi.com/files/ok.png" }],
            meta: { usage: { credits_used: 48000, usd_spent: 0.024 } },
          },
          { status: 200, headers: { "x-request-id": "fixture-timeout-2" } },
        ),
      ]);
      const result = await generateWithAimlapi({
        providerModel: "aimlapi/seedream-5.5-uncensored",
        prompt: "fixture",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
        retryDelayMs: 0,
      });
      expect(calls).toHaveLength(2);
      expect(result.success && result.data.imageUrl).toBe(
        "https://files.aimlapi.com/files/ok.png",
      );
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[AIMLAPI Images] Recovered after transient upstream error",
        expect.objectContaining({
          previousStatus: 200,
          previousProviderJobId: "fixture-timeout-1",
          providerJobId: "fixture-timeout-2",
        }),
      );
    } finally {
      info.mockRestore();
      error.mockRestore();
    }
  });

  test("retries once on AI/ML API mcdn.freecdn.io staging DNS failure and recovers", async () => {
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const { fetchImpl, calls } = scriptedFetch([
        Response.json(
          {
            error: {
              message:
                "The parameter `image` specified in the request are not valid: Error while downloading: https://mcdn.freecdn.io/public/fixture-dns-1/fixture-dns-1.jpg, error: lookup mcdn.freecdn.io on 10.0.0.1:53: no such host. Request id: fixture-dns-1",
            },
          },
          { status: 400, headers: { "x-request-id": "fixture-dns-1" } },
        ),
        Response.json(
          {
            data: [{ url: "https://files.aimlapi.com/files/ok-edit.png" }],
            meta: { usage: { credits_used: 48000, usd_spent: 0.024 } },
          },
          { status: 200, headers: { "x-request-id": "fixture-dns-2" } },
        ),
      ]);
      const result = await generateWithAimlapi({
        providerModel: "aimlapi/seedream-5.5-uncensored",
        prompt: "fixture",
        inputMediaUrl: "data:image/png;base64,AAAA",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
        retryDelayMs: 0,
      });
      expect(calls).toHaveLength(2);
      expect(result.success && result.data.imageUrl).toBe(
        "https://files.aimlapi.com/files/ok-edit.png",
      );
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[AIMLAPI Images] Recovered after transient upstream error",
        expect.objectContaining({
          previousStatus: 400,
          previousProviderJobId: "fixture-dns-1",
          providerJobId: "fixture-dns-2",
        }),
      );
    } finally {
      info.mockRestore();
      error.mockRestore();
    }
  });
  test.each(["url=", "url: "])("retries once on an AI/ML API staged reference timeout (%s)", async (urlPrefix) => {
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const message = `The parameter \`image\` specified in the request are not valid: Timeout while downloading ${urlPrefix}https://files.aimlapi.com/files/fixture-staged.webp. Request id: fixture-timeout-1`;
    try {
      expect(aimlapiImageFailureClass(400, message)).toBe(
        "staging-download-timeout",
      );
      expect(isAimlapiInvalidParameter(400, message)).toBe(false);
      const { fetchImpl, calls } = scriptedFetch([
        Response.json(
          { error: { message } },
          { status: 400, headers: { "x-request-id": "fixture-timeout-1" } },
        ),
        Response.json(
          {
            data: [{ url: "https://files.aimlapi.com/files/ok-edit.png" }],
            meta: { usage: { credits_used: 48000, usd_spent: 0.024 } },
          },
          { status: 200, headers: { "x-request-id": "fixture-timeout-2" } },
        ),
      ]);
      const result = await generateWithAimlapi({
        providerModel: "aimlapi/seedream-5.5-uncensored",
        prompt: "fixture",
        inputMediaUrl: "data:image/png;base64,AAAA",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
        retryDelayMs: 0,
      });
      expect(calls).toHaveLength(2);
      expect(result.success).toBe(true);
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[AIMLAPI Images] Retrying after transient upstream error",
        expect.objectContaining({ reason: "staging-download-timeout" }),
      );
    } finally {
      info.mockRestore();
      error.mockRestore();
    }
  });

  test("keeps a download timeout on a lookalike host classified as invalid input", () => {
    const message =
      "The parameter `image` specified in the request are not valid: Timeout while downloading url: https://files.aimlapi.com.example.test/fixture.webp";
    expect(aimlapiImageFailureClass(400, message)).toBe("invalid-parameter");
    expect(isAimlapiInvalidParameter(400, message)).toBe(true);
  });

  test("does not retry an HTTP 500 response whose body is a content-policy refusal", async () => {
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const { fetchImpl, calls } = scriptedFetch([
        Response.json(
          {
            error: {
              message:
                "This request cannot be processed due to provider's usage policy violation.",
            },
          },
          { status: 500 },
        ),
      ]);
      const result = await generateWithAimlapi({
        providerModel: "google/gemini-nano-banana-3",
        prompt: "fixture",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier,
        fetchImpl,
        retryDelayMs: 0,
      });
      expect(calls).toHaveLength(1);
      expect(result.success).toBe(false);
    } finally {
      error.mockRestore();
    }
  });

  test("cools down a user on strict families after 3 policy refusals without blocking Seedream", async () => {
    const policyBody = Response.json(
      {
        error: {
          message:
            "This request cannot be processed due to provider's usage policy violation.",
        },
      },
      { status: 400 },
    );
    const { fetchImpl, calls } = scriptedFetch([
      policyBody.clone(),
      policyBody.clone(),
      policyBody.clone(),
      Response.json(
        {
          data: [{ url: "https://files.aimlapi.com/files/seedream-ok.png" }],
          meta: { usage: { usd_spent: 0.024 } },
        },
        { status: 200 },
      ),
    ]);
    const userHash = "c".repeat(64);
    for (let i = 0; i < 3; i++) {
      const refused = await generateWithAimlapi({
        providerModel: "google/gemini-nano-banana-3",
        prompt: "fixture",
        logger,
        locale: "en-GLOBAL",
        safetyIdentifier: userHash,
        fetchImpl,
      });
      expect(refused.success).toBe(true);
      expect(refused.success && refused.data.refusal?.kind).toBe(
        "contentPolicy",
      );
    }
    expect(calls).toHaveLength(3);

    // 4th strict-family call short-circuits locally with 0 upstream calls.
    const cooledDown = await generateWithAimlapi({
      providerModel: "openai/gpt-image-2.6-sunburst",
      prompt: "fixture",
      logger,
      locale: "en-GLOBAL",
      safetyIdentifier: userHash,
      fetchImpl,
    });
    expect(cooledDown.success).toBe(true);
    expect(cooledDown.success && cooledDown.data.refusal?.kind).toBe(
      "contentPolicy",
    );
    expect(calls).toHaveLength(3);

    // Non-strict Seedream still runs normally for the same user.
    const seedreamResult = await generateWithAimlapi({
      providerModel: "aimlapi/seedream-5.5-uncensored",
      prompt: "fixture",
      logger,
      locale: "en-GLOBAL",
      safetyIdentifier: userHash,
      fetchImpl,
    });
    expect(seedreamResult.success).toBe(true);
    expect(calls).toHaveLength(4);
  });
});

describe("Seedream 5.5 AI/ML API catalogue entry", () => {
  test("keeps the documented price and 18+ consent under the provider-specific name", () => {
    const option = getImageGenModelById(
      ImageGenModelId.SEEDREAM_5_5_UNCENSORED,
    );
    expect(option && "creditCostPerImage" in option && option.creditCostPerImage).toBe(2.4);
    expect(option && calculateCreditCost(option, 0, 0)).toBeGreaterThan(2.4);
    expect(option?.name).toBe("Seedream 5.5 (AI/ML API)");
    expect(
      imageGenModelDefinitions[ImageGenModelId.SEEDREAM_5_5_UNCENSORED].content,
    ).toBe(ContentLevel.OPEN);
    expect(requiresModelConsent(option?.content, option?.utilities)).toBe(true);
  });
});

describe("Google and OpenAI image routes on AI/ML API", () => {
  test("every offered ratio is one the provider accepts", () => {
    const routeRatios = (id: ImageGenModelId): readonly string[] => {
      const option = getImageGenModelById(id);
      return option && "supportedAspectRatios" in option
        ? (option.supportedAspectRatios ?? [])
        : [];
    };
    for (const id of [
      ImageGenModelId.GEMINI_3_1_FLASH_IMAGE_PREVIEW,
      ImageGenModelId.GEMINI_NANO_BANANA_2_1,
    ]) {
      expect(getImageGenModelById(id)?.apiProvider).toBe(ApiProvider.AIMLAPI);
      expect(routeRatios(id)).toEqual([...AIMLAPI_GEMINI_ASPECT_RATIOS]);
    }
    for (const id of [
      ImageGenModelId.GPT_IMAGE_2_6_FLARE,
      ImageGenModelId.GPT_IMAGE_2_6_SUNBURST,
    ]) {
      expect(getImageGenModelById(id)?.apiProvider).toBe(ApiProvider.AIMLAPI);
      expect(routeRatios(id)).toEqual(AIMLAPI_GPT_IMAGE_ASPECT_RATIOS);
    }
    for (const ratio of AIMLAPI_GPT_IMAGE_ASPECT_RATIOS) {
      const [width = 0, height = 0] = aimlapiGptImageSize(ratio)
        .split("x")
        .map(Number);
      expect(width % 16).toBe(0);
      expect(height % 16).toBe(0);
      expect(width * height).toBeGreaterThanOrEqual(655_360);
    }
  });

  test("Google and OpenAI image models resolve to a route OpenRouter does not refuse", () => {
    for (const id of [
      ImageGenModelId.GEMINI_3_1_FLASH_IMAGE_PREVIEW,
      ImageGenModelId.GEMINI_3_PRO_IMAGE_PREVIEW,
      ImageGenModelId.GEMINI_NANO_BANANA_2_1,
      ImageGenModelId.GPT_IMAGE_2_6_FLARE,
      ImageGenModelId.GPT_IMAGE_2_6_SUNBURST,
    ]) {
      expect(getImageGenModelById(id)?.apiProvider).not.toBe(
        ApiProvider.OPENROUTER,
      );
    }
  });
});
