/**
 * Third-party reference links are loaded by us before dispatch (prod
 * 2026-12-15, Seedream 5.5 Uncensored on AI/ML API): an Instagram
 * lookaside link (a web page) and a signed fbcdn link the CDN refused the
 * provider failed the job with "image format is not supported" / "Error while
 * downloading". Now the provider gets real image bytes, or is never called.
 */

import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { MAX_UPLOAD_BYTES } from "next-vibe/core/route/body-limit";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import { Environment } from "next-vibe/env/env-util";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import sharp from "sharp";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";

import * as fixtureFetch from "../../ai-stream/testing/fetch-cache";
import * as storageIndex from "../../chat/storage/index";
import * as envAvailability from "../../availability/env-availability";
import { UncensoredConsentRepository } from "../../models/uncensored-consent/repository";
import * as media from "../shared/media-generation";
import { takeMediaToolTiming } from "../shared/media-tool-timing";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import { ImageGenModelId } from "./models";
import * as aimlapiProvider from "./providers/aimlapi";
import { ImageGenerationRepository } from "./repository";

afterEach(() => mock.restore());

// Public IP literals skip DNS, so the SSRF guard needs no network.
const LOOKASIDE = "https://93.184.215.14/seo/google_widget/crawler/?media_id=1";
const SIGNED_CDN = "https://93.184.215.15/v/t51.2885-15/photo.jpg?oe=expired";
const PROVIDER_IMAGE = "https://cdn.aimlapi.example.test/out.png";

type FetchCall = { url: string };

async function setup(
  reference: (url: string) => Response | Promise<Response>,
): Promise<{
  calls: FetchCall[];
  provider: ReturnType<
    typeof spyOn<typeof aimlapiProvider, "generateWithAimlapi">
  >;
  deduct: ReturnType<typeof spyOn<typeof media, "deductMediaCredits">>;
  releaseCalls: boolean[];
  png: Buffer;
}> {
  spyOn(UncensoredConsentRepository, "gate").mockResolvedValue(
    success(undefined),
  );
  spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
    ...(await envAvailability.getEnvAvailability()),
    aimlApi: true,
  });
  const { t: tCredits } = creditsTranslation.scopedT("en-US");
  const releaseCalls: boolean[] = [];
  spyOn(media, "checkMediaBalance").mockImplementation(async () =>
    success({
      tCredits,
      holdId: "hold-reference",
      releaseHold: async (settled = false) => {
        releaseCalls.push(settled);
      },
    }),
  );
  const deduct = spyOn(media, "deductMediaCredits").mockResolvedValue(
    success({ charged: 0 }),
  );
  const png = await sharp({
    create: {
      width: 8,
      height: 8,
      channels: 3,
      background: { r: 40, g: 120, b: 200 },
    },
  })
    .png()
    .toBuffer();
  const calls: FetchCall[] = [];
  spyOn(fixtureFetch, "createFixtureFetch").mockReturnValue(
    Object.assign(
      async (input: RequestInfo | URL): Promise<Response> => {
        const url = String(input);
        calls.push({ url });
        return url === PROVIDER_IMAGE
          ? new Response(new Uint8Array(png), {
              headers: { "content-type": "image/png" },
            })
          : reference(url);
      },
      { preconnect: fetch.preconnect },
    ),
  );
  spyOn(storageIndex.getStorageAdapter(), "uploadFile").mockResolvedValue({
    url: "/api/en-US/vibe/agent/chat/threads/files/t/image.png",
    fileId: "image.png",
    metadata: {
      id: "image.png",
      filename: "image.png",
      originalFilename: "image.png",
      mimeType: "image/png",
      size: png.byteLength,
      uploadedAt: new Date(),
      threadId: "t",
    },
  });
  const provider = spyOn(
    aimlapiProvider,
    "generateWithAimlapi",
  ).mockResolvedValue(success({ imageUrl: PROVIDER_IMAGE }));
  return { calls, provider, deduct, releaseCalls, png };
}

function run(
  inputMediaUrl: string,
  logger = createEndpointLogger(false, "en-US"),
  callerToolCallId?: string,
): ReturnType<typeof ImageGenerationRepository.generateImage> {
  const { t } = scopedTranslation.scopedT("en-US");
  return ImageGenerationRepository.generateImage(
    definition.POST.requestSchema.parse({
      model: ImageGenModelId.SEEDREAM_5_5_UNCENSORED,
      prompt: "Turn the photo into a watercolor",
      inputMediaUrl,
    }),
    {
      isPublic: false,
      id: "22222222-2222-4222-8222-222222222222",
      leadId: "11111111-1111-4111-8111-111111111111",
      roles: [UserPermissionRole.CUSTOMER],
    },
    "en-US",
    logger,
    t,
    { ...rootlessToolExecutionContext(), callerToolCallId },
    Platform.AI,
  );
}

describe("image generation reference links", () => {
  it("refuses a web page link before the provider call, counted, not charged", async () => {
    const { calls, provider, deduct, releaseCalls } = await setup(
      () =>
        new Response("<html>Instagram</html>", {
          headers: { "content-type": "text/html; charset=utf-8" },
        }),
    );
    const logger = createEndpointLogger(false, "en-US");
    const info = spyOn(logger, "info");
    const warn = spyOn(logger, "warn");
    const error = spyOn(logger, "error");
    const callerToolCallId = "reference-web-page";
    const result = await run(LOOKASIDE, logger, callerToolCallId);
    expect(result.success).toBe(false);
    expect(result.success ? "" : result.message).toContain("93.184.215.14");
    expect(result.success ? null : result.expected).toBe(true);
    expect(httpFailureSource(result)).toEqual({
      stage: "handler-result",
      denialCode: "image-reference-not-media",
      evidence: { publicHttpStatus: 200, probeStage: "content-type" },
    });
    expect(provider).not.toHaveBeenCalled();
    expect(calls.map((call) => call.url)).toEqual([LOOKASIDE]);
    expect(deduct).not.toHaveBeenCalled();
    expect(releaseCalls).toEqual([false]);
    expect(takeMediaToolTiming({ threadId: undefined, callerToolCallId: callerToolCallId })).toMatchObject({
      tool: "generate_image",
      referenceMs: expect.any(Number),
      deliveryMs: 0,
      attempts: [],
    });
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.REFERENCE_LINK_NOT_MEDIA,
      expect.objectContaining({
        tool: "generate-image",
        reason: "notMedia",
        host: "93.184.215.14",
        status: 200,
        contentType: "text/html",
        probeStage: "content-type",
      }),
    );
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  it("refuses a link the CDN answers with 403", async () => {
    const { provider, deduct } = await setup(
      () =>
        new Response("URL signature expired", {
          status: 403,
          headers: { "content-type": "text/plain" },
        }),
    );
    const logger = createEndpointLogger(false, "en-US");
    const info = spyOn(logger, "info");
    const result = await run(SIGNED_CDN, logger);
    expect(result.success).toBe(false);
    expect(result.success ? "" : result.message).toContain("403");
    expect(httpFailureSource(result)).toEqual({
      stage: "handler-result",
      denialCode: "image-reference-unreachable",
      evidence: { publicHttpStatus: 403, probeStage: "http-status" },
    });
    expect(provider).not.toHaveBeenCalled();
    expect(deduct).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.REFERENCE_LINK_NOT_MEDIA,
      expect.objectContaining({
        reason: "unreachable",
        status: 403,
        contentType: "text/plain",
        probeStage: "http-status",
      }),
    );
  });

  it("records the existing reference deadline when headers never arrive", async () => {
    const controller = new AbortController();
    const { provider, deduct, releaseCalls } = await setup(() => {
      controller.abort();
      return Promise.reject(
        new DOMException("Fixture deadline", "TimeoutError"),
      );
    });
    spyOn(AbortSignal, "timeout").mockReturnValue(controller.signal);
    const callerToolCallId = "reference-header-deadline";
    const result = await run(SIGNED_CDN, undefined, callerToolCallId);
    expect(result.success).toBe(false);
    expect(httpFailureSource(result)).toEqual({
      stage: "handler-result",
      denialCode: "image-reference-unreachable",
      evidence: {
        publicHttpStatus: null,
        probeStage: "fetch-error",
        deadlineExceeded: true,
      },
    });
    expect(takeMediaToolTiming({ threadId: undefined, callerToolCallId: callerToolCallId })).toMatchObject({
      tool: "generate_image",
      referenceMs: expect.any(Number),
      attempts: [],
    });
    expect(provider).not.toHaveBeenCalled();
    expect(deduct).not.toHaveBeenCalled();
    expect(releaseCalls).toEqual([false]);
  });

  it("follows og:image on an HTML share page and sends the image bytes to the provider", async () => {
    const pngBytes = await sharp({
      create: { width: 32, height: 32, channels: 3, background: "#0af" },
    })
      .png()
      .toBuffer();
    const { calls, provider, deduct } = await setup((url) =>
      url === LOOKASIDE
        ? new Response(
            `<!doctype html><html><head><meta property="og:image" content="${SIGNED_CDN}"></head><body>Share page</body></html>`,
            { headers: { "content-type": "text/html; charset=utf-8" } },
          )
        : new Response(new Uint8Array(pngBytes), {
            headers: { "content-type": "image/png" },
          }),
    );
    const result = await run(LOOKASIDE);
    expect(result.success, JSON.stringify(result)).toBe(true);
    expect(calls.map((call) => call.url)).toEqual([
      LOOKASIDE,
      SIGNED_CDN,
      PROVIDER_IMAGE,
    ]);
    expect(provider).toHaveBeenCalledTimes(1);
    expect(provider.mock.calls[0]?.[0].inputMediaUrl).toBe(
      `data:image/png;base64,${pngBytes.toString("base64")}`,
    );
    expect(deduct).toHaveBeenCalledTimes(1);
  });

  it("refuses an HTML share page whose og:image is also HTML without looping", async () => {
    const { calls, provider, deduct, releaseCalls } = await setup((url) =>
      url === LOOKASIDE
        ? new Response(
            `<html><head><meta property="og:image" content="${SIGNED_CDN}"></head></html>`,
            { headers: { "content-type": "text/html; charset=utf-8" } },
          )
        : new Response(
            `<html><head><meta property="og:image" content="${LOOKASIDE}"></head></html>`,
            { headers: { "content-type": "text/html; charset=utf-8" } },
          ),
    );
    const result = await run(LOOKASIDE);
    expect(result.success).toBe(false);
    expect(httpFailureSource(result)).toEqual({
      stage: "handler-result",
      denialCode: "image-reference-not-media",
      evidence: { publicHttpStatus: 200, probeStage: "content-type" },
    });
    expect(calls.map((call) => call.url)).toEqual([LOOKASIDE, SIGNED_CDN]);
    expect(provider).not.toHaveBeenCalled();
    expect(deduct).not.toHaveBeenCalled();
    expect(releaseCalls).toEqual([false]);
  });

  it("sends a fetchable third-party image to the provider as bytes", async () => {
    const pngBytes = await sharp({
      create: { width: 32, height: 32, channels: 3, background: "#fff" },
    })
      .png()
      .toBuffer();
    const { provider, deduct } = await setup(
      () =>
        new Response(new Uint8Array(pngBytes), {
          headers: { "content-type": "image/png" },
        }),
    );
    const result = await run(SIGNED_CDN);
    expect(result.success, JSON.stringify(result)).toBe(true);
    expect(provider).toHaveBeenCalledTimes(1);
    expect(provider.mock.calls[0]?.[0].inputMediaUrl).toBe(
      `data:image/png;base64,${pngBytes.toString("base64")}`,
    );
    expect(deduct).toHaveBeenCalledTimes(1);
  });

  it("passes an oversized real image on as the link", async () => {
    const big = new Uint8Array(MAX_UPLOAD_BYTES + 1024);
    big.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const { provider } = await setup(
      () => new Response(big, { headers: { "content-type": "image/png" } }),
    );
    const result = await run(SIGNED_CDN);
    expect(result.success, JSON.stringify(result)).toBe(true);
    expect(provider.mock.calls[0]?.[0].inputMediaUrl).toBe(SIGNED_CDN);
  });

  it("refuses an oversized HTML body before the provider call", async () => {
    const big = new Uint8Array(MAX_UPLOAD_BYTES + 1024);
    big.set(new TextEncoder().encode("<!doctype html><html>"));
    const { provider, deduct } = await setup(
      () =>
        new Response(big, {
          headers: { "content-type": "application/octet-stream" },
        }),
    );
    const result = await run(SIGNED_CDN);
    expect(result.success).toBe(false);
    expect(provider).not.toHaveBeenCalled();
    expect(deduct).not.toHaveBeenCalled();
  });

  it("refuses a link whose bytes are no image despite an image content type", async () => {
    const { provider } = await setup(
      () =>
        new Response("<!doctype html><p>login</p>", {
          headers: { "content-type": "image/jpeg" },
        }),
    );
    const result = await run(SIGNED_CDN);
    expect(result.success).toBe(false);
    expect(provider).not.toHaveBeenCalled();
  });

  it("keeps own storage bytes until provider dispatch", async () => {
    const { calls, provider } = await setup(() => {
      throw new Error("own files are never fetched over HTTP");
    });
    const png = await sharp({
      create: { width: 32, height: 32, channels: 3, background: "#fff" },
    })
      .png()
      .toBuffer();
    const ownFile = `data:image/png;base64,${png.toString("base64")}`;
    spyOn(media, "resolveMediaSource").mockResolvedValue({
      kind: "bytes",
      mimeType: "image/png",
      data: png,
    });
    const result = await run(
      "/api/en-GLOBAL/vibe/agent/chat/threads/files/11111111-1111-4111-8111-111111111111/ref.png",
    );
    expect(result.success, JSON.stringify(result)).toBe(true);
    expect(provider.mock.calls[0]?.[0].inputMediaUrl).toBe(ownFile);
    expect(calls.map((call) => call.url)).toEqual([PROVIDER_IMAGE]);
  });

  it("refuses a truncated raster after prefetch and releases the hold", async () => {
    const jpeg = await sharp({
      create: { width: 128, height: 128, channels: 3, background: "#fff" },
    })
      .jpeg()
      .toBuffer();
    const { calls, provider, deduct, releaseCalls } = await setup(
      () =>
        new Response(new Uint8Array(jpeg.subarray(0, jpeg.length - 32)), {
          headers: { "content-type": "image/jpeg" },
        }),
    );

    const result = await run(SIGNED_CDN);
    expect(result.success ? "" : result.message).toContain("could not read");
    expect(result.success ? null : result.expected).toBe(true);
    expect(calls.map((call) => call.url)).toEqual([SIGNED_CDN]);
    expect(provider).not.toHaveBeenCalled();
    expect(deduct).not.toHaveBeenCalled();
    expect(releaseCalls).toEqual([false]);
  });

  it("refuses private, metadata and redirect-to-metadata links before any fetch of them", async () => {
    const originalEnvironment = coreEnv.NODE_ENV;
    const originalPreviewMode = coreEnv.IS_PREVIEW_MODE;
    coreEnv.NODE_ENV = Environment.PRODUCTION;
    coreEnv.IS_PREVIEW_MODE = false;
    try {
      const { calls, provider, deduct } = await setup(
        (url) =>
          new Response(null, {
            status: 302,
            headers: {
              location:
                url === LOOKASIDE
                  ? "http://169.254.169.254/latest/meta-data/"
                  : "/",
            },
          }),
      );
      for (const url of [
        "http://169.254.169.254/latest/meta-data/iam/",
        "http://10.0.0.5/internal.png",
        "http://127.0.0.1:5432/",
      ]) {
        const result = await run(url);
        expect(result.success).toBe(false);
      }
      expect(calls).toEqual([]);
      const redirected = await run(LOOKASIDE);
      expect(redirected.success).toBe(false);
      // Only the public first hop was requested; the metadata hop never.
      expect(calls.map((call) => call.url)).toEqual([LOOKASIDE]);
      expect(provider).not.toHaveBeenCalled();
      expect(deduct).not.toHaveBeenCalled();
    } finally {
      coreEnv.NODE_ENV = originalEnvironment;
      coreEnv.IS_PREVIEW_MODE = originalPreviewMode;
    }
  });
});
