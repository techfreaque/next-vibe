/**
 * Video generation loads a third-party image reference before dispatch, the
 * same rule as image generation (prod 2026-12-15: an Instagram page and a
 * CDN-blocked fbcdn link reached the provider and failed the job there).
 */

import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import {
  hasReportedHttpRefusal,
  httpFailureSource,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import sharp from "sharp";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";

import * as fixtureFetch from "../../ai-stream/testing/fetch-cache";
import * as storageIndex from "../../chat/storage/index";
import { hasWellFormedSignedFileParams } from "../../chat/storage/signed-file-url-params";
import { buildStorageFilePath } from "../../chat/storage/storage-url";
import * as storageUrls from "../../chat/storage/url-utils";
import { ChatFileRepository } from "../../chat/threads/files/[threadId]/[filename]/repository";
import { agentEnv } from "../../env";
import * as availability from "../../availability/env-availability";
import * as referenceProbe from "../image-generation/reference-probe";
import { ApiProvider } from "../../models/models";
import * as media from "../shared/media-generation";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import * as models from "./models";
import * as modelsLabProvider from "./providers/modelslab";
import * as openRouterProvider from "./providers/openrouter";
import { VideoGenerationRepository } from "./repository";

afterEach(() => mock.restore());

const REFERENCE = "https://93.184.215.14/v/t51.2885-15/photo.jpg?oe=expired";

const VIDEO_REFERENCE = "https://93.184.215.16/clips/source.mp4";

/** ISO-BMFF header of an MP4 (size, "ftyp", brand "isom"). */
const MP4_HEAD = Uint8Array.from([
  0x00, 0x00, 0x00, 0x18, 0x66, 0x74, 0x79, 0x70, 0x69, 0x73, 0x6f, 0x6d, 0x00,
  0x00, 0x02, 0x00,
]);

async function generate(
  reference: () => Response,
  frame: { url: string; role: "first" | "reference" } = {
    url: REFERENCE,
    role: "first",
  },
): Promise<{
  result: Awaited<ReturnType<typeof VideoGenerationRepository.generateVideo>>;
  provider: ReturnType<
    typeof spyOn<typeof modelsLabProvider, "generateVideoWithModelsLab">
  >;
  deduct: ReturnType<typeof spyOn<typeof media, "deductMediaCredits">>;
}> {
  const videoInput = frame.role === "reference";
  const model = models.videoGenModelOptions.find(
    (option) =>
      option.apiProvider === ApiProvider.MODELSLAB &&
      (videoInput
        ? option.inputs.includes("video")
        : option.inputs.includes("image") && !option.inputs.includes("video")),
  );
  if (!model) {
    return expect.unreachable("missing a ModelsLab image-to-video route");
  }
  spyOn(models, "getVideoGenModelById").mockReturnValue(model);
  const available = await availability.getEnvAvailability();
  spyOn(availability, "getEnvAvailability").mockResolvedValue({
    ...available,
    modelsLab: true,
  });
  const { t } = scopedTranslation.scopedT("en-US");
  const { t: tCredits } = creditsTranslation.scopedT("en-US");
  spyOn(media, "checkMediaBalance").mockImplementation(async () =>
    success({
      tCredits,
      holdId: "hold-video",
      releaseHold: async () => undefined,
    }),
  );
  const deduct = spyOn(media, "deductMediaCredits").mockResolvedValue(
    success({ charged: 0 }),
  );
  spyOn(fixtureFetch, "createFixtureFetch").mockReturnValue(
    Object.assign(async (): Promise<Response> => reference(), {
      preconnect: fetch.preconnect,
    }),
  );
  spyOn(storageIndex.getStorageAdapter(), "uploadFile").mockResolvedValue({
    url: "/api/en-US/vibe/agent/chat/threads/files/t/clip.mp4",
    fileId: "clip.mp4",
    metadata: {
      id: "clip.mp4",
      filename: "clip.mp4",
      originalFilename: "clip.mp4",
      mimeType: "video/mp4",
      size: 4,
      uploadedAt: new Date(),
      threadId: "t",
    },
  });
  const provider = spyOn(
    modelsLabProvider,
    "generateVideoWithModelsLab",
  ).mockResolvedValue(
    success({
      videoUrl: "https://modelslab.example.test/clip.mp4",
      videoBuffer: Buffer.from([0x00, 0x00, 0x00, 0x18]),
      jobTiming: {
        submitMs: 1,
        pollDelayMs: 0,
        pollRequestMs: 0,
        pollCount: 0,
        failedPollCount: 0,
        initialEtaSeconds: null,
        providerGenerationTime: null,
      },
    }),
  );
  const result = await VideoGenerationRepository.generateVideo(
    definition.POST.requestSchema.parse({
      model: model.id,
      prompt: "The person in the photo turns and smiles",
      frameReferences: [frame],
    }),
    {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.CUSTOMER],
    },
    "en-US",
    createEndpointLogger(false, "en-US"),
    t,
    rootlessToolExecutionContext(),
    Platform.AI,
  );
  return { result, provider, deduct };
}

describe("video generation reference links", () => {
  it.each([true, false])(
    "only sends a signed Seedance video reference after reading it as the caller (readable: %s)",
    async (readable) => {
      const model = models.videoGenModelOptions.find(
        (option) =>
          option.apiProvider === ApiProvider.OPENROUTER &&
          option.providerModel === "bytedance/seedance-2.0",
      );
      if (!model) {
        return expect.unreachable("missing OpenRouter Seedance fixture route");
      }
      const threadId = crypto.randomUUID();
      const filename = `${crypto.randomUUID()}.mp4`;
      const path = buildStorageFilePath(threadId, filename);
      const user: JwtPrivatePayloadType = {
        isPublic: false,
        id: crypto.randomUUID(),
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.CUSTOMER],
      };
      const { t } = scopedTranslation.scopedT("en-US");
      const { t: tCredits } = creditsTranslation.scopedT("en-US");
      spyOn(models, "getVideoGenModelById").mockReturnValue(model);
      const available = await availability.getEnvAvailability();
      spyOn(availability, "getEnvAvailability").mockResolvedValue({
        ...available,
        openRouter: true,
      });
      spyOn(media, "checkMediaBalance").mockResolvedValue(
        success({ tCredits, releaseHold: async () => undefined }),
      );
      const read = spyOn(ChatFileRepository, "getFile").mockResolvedValue({
        buffer: readable ? Buffer.from(MP4_HEAD) : Buffer.alloc(0),
        contentType: "video/mp4",
      });
      spyOn(storageUrls, "makeAbsoluteStorageUrl").mockImplementation((value) =>
        new URL(value, "https://files.example.test").toString(),
      );
      const provider = spyOn(
        openRouterProvider,
        "generateVideoWithOpenRouter",
      ).mockResolvedValue(
        fail({
          message: t("post.errors.referenceStagingFailed"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
      );

      const result = await VideoGenerationRepository.generateVideo(
        definition.POST.requestSchema.parse({
          model: model.id,
          prompt: "Continue the clip",
          frameReferences: [{ url: path, role: "reference" }],
        }),
        user,
        "en-US",
        createEndpointLogger(false, "en-US"),
        t,
        rootlessToolExecutionContext(),
        Platform.AI,
      );

      expect(result.success).toBe(false);
      expect(read.mock.calls[0]?.[0]).toMatchObject({ threadId, filename });
      expect(read.mock.calls[0]?.[1]).toEqual(user);
      if (!readable) {
        expect(provider).not.toHaveBeenCalled();
        return;
      }
      expect(provider).toHaveBeenCalledTimes(1);
      const frame = provider.mock.calls[0]?.[0].frameReferences?.[0];
      expect(frame?.role).toBe("reference");
      const signed = URL.parse(frame?.url ?? "");
      expect(signed?.origin).toBe("https://files.example.test");
      expect(signed?.pathname).toBe(path);
      expect(
        hasWellFormedSignedFileParams(
          signed?.searchParams ?? new URLSearchParams(),
        ),
      ).toBe(true);
    },
  );

  it("refuses a web page link before the provider call", async () => {
    const { result, provider, deduct } = await generate(
      () =>
        new Response("<html></html>", {
          headers: { "content-type": "text/html" },
        }),
    );
    expect(result.success).toBe(false);
    expect(result.success ? null : result.expected).toBe(true);
    expect(provider).not.toHaveBeenCalled();
    expect(deduct).not.toHaveBeenCalled();
  });

  it("hands the provider the fetched image as bytes", async () => {
    const png = await sharp({
      create: { width: 4, height: 4, channels: 3, background: "#000" },
    })
      .png()
      .toBuffer();
    const { result, provider } = await generate(
      () =>
        new Response(new Uint8Array(png), {
          headers: { "content-type": "image/png" },
        }),
    );
    expect(result.success, JSON.stringify(result)).toBe(true);
    expect(provider.mock.calls[0]?.[0].inputImageUrl).toBe(
      `data:image/png;base64,${png.toString("base64")}`,
    );
  });

  it("passes a video link with an MP4 signature on unchanged", async () => {
    const { result, provider } = await generate(
      () =>
        new Response(MP4_HEAD, { headers: { "content-type": "video/mp4" } }),
      { url: VIDEO_REFERENCE, role: "reference" },
    );
    expect(result.success, JSON.stringify(result)).toBe(true);
    expect(provider).toHaveBeenCalledTimes(1);
  });

  it("refuses a video link that is a web page before the provider call", async () => {
    const { result, provider, deduct } = await generate(
      () =>
        new Response("<!doctype html><title>Watch</title>", {
          headers: { "content-type": "text/html" },
        }),
      { url: VIDEO_REFERENCE, role: "reference" },
    );
    expect(result.success).toBe(false);
    expect(provider).not.toHaveBeenCalled();
    expect(deduct).not.toHaveBeenCalled();
  });
});

it.each([
  {
    provider: ApiProvider.AIMLAPI,
    id: models.VideoGenModelId.VEO_3_1_FAST,
    reason:
      "Veo could not generate videos because the input image violates Google's Responsible AI practices",
  },
  {
    provider: ApiProvider.VENICE_AI,
    id: models.VideoGenModelId.SEEDANCE_2_5_FLASH,
    reason: "Content policy violation",
  },
  {
    provider: ApiProvider.VENICE_AI,
    id: models.VideoGenModelId.SEEDANCE_2_5_FLASH,
    reason: "Upstream render failed",
    jobFailed: true,
  },
])(
  "preserves the $provider decision for $reason without re-probing the reference or billing",
  async ({ provider, id, reason, jobFailed }) => {
    const model = models.videoGenModelOptions.find(
      (option) => option.id === id && option.apiProvider === provider,
    );
    if (!model) {
      expect.unreachable("missing the requested video route");
    }
    const isVenice = provider === ApiProvider.VENICE_AI;
    const available = await availability.getEnvAvailability();
    spyOn(availability, "getEnvAvailability").mockResolvedValue({
      ...available,
      [isVenice ? "veniceAI" : "aimlApi"]: true,
    });
    const { t } = scopedTranslation.scopedT("en-US");
    const { t: tCredits } = creditsTranslation.scopedT("en-US");
    spyOn(models, "getVideoGenModelById").mockReturnValue(model);
    spyOn(media, "checkMediaBalance").mockResolvedValue(
      success({
        tCredits,
        holdId: "hold-video",
        releaseHold: async () => undefined,
      }),
    );
    const deduct = spyOn(media, "deductMediaCredits").mockResolvedValue(
      success({ charged: 0 }),
    );
    const probe = spyOn(referenceProbe, "findUnusableReference");
    const png = await sharp({
      create: { width: 4, height: 4, channels: 3, background: "#000" },
    })
      .png()
      .toBuffer();
    const providerPoll = mock(() =>
      isVenice
        ? Response.json(
            { error: reason, credits_refunded: true },
            { status: 422, headers: { "x-venice-request-id": "fixture-poll-422" } },
          )
        : Response.json({ status: "error", error: { message: reason } }),
    );
    spyOn(fixtureFetch, "createFixtureFetch").mockReturnValue(
      Object.assign(
        async (
          input: RequestInfo | URL,
          init?: RequestInit,
        ): Promise<Response> => {
          const url = input instanceof Request ? input.url : input.toString();
          if (url === REFERENCE) {
            return new Response(new Uint8Array(png), {
              headers: { "content-type": "image/png" },
            });
          }
          if (init?.method === "POST" && !url.endsWith("/retrieve")) {
            return Response.json(
              isVenice
                ? { queue_id: "fixture-venice-policy" }
                : { id: "fixture-ai-ml-veo", status: "queued" },
              {
                headers: { "x-vibe-fixture-replay": "true" },
              },
            );
          }
          return providerPoll();
        },
        { preconnect: fetch.preconnect },
      ),
    );
    const key = isVenice ? "VENICE_AI_API_KEY" : "AIMLAPI_API_KEY";
    const originalKey = agentEnv[key];
    agentEnv[key] = "local-provider-fixture";
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error");
    try {
      const result = await VideoGenerationRepository.generateVideo(
        definition.POST.requestSchema.parse({
          model: model.id,
          prompt: "Animate the reference",
          frameReferences: [{ url: REFERENCE, role: "first" }],
          duration: 4,
          resolution: "720p",
        }),
        {
          isPublic: false,
          id: crypto.randomUUID(),
          leadId: crypto.randomUUID(),
          roles: [UserPermissionRole.CUSTOMER],
        },
        "en-US",
        logger,
        t,
        rootlessToolExecutionContext(),
        Platform.AI,
      );
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.message).toContain(reason);
        // Venice's adapter wrote the refusal's error row (checked below), so
        // the tool log adds no second one (prod 12-27, W2PJIOXZYSEGPILw).
        expect(hasReportedHttpRefusal(result)).toBe(isVenice && !jobFailed);
        if (isVenice && !jobFailed) {
          expect(httpFailureSource(result)).toMatchObject({
            denialCode: "video-provider-content-rejected",
            evidence: {
              providerReceipt: {
                httpStatus: 422,
                providerRequestId: "fixture-poll-422",
                providerJobId: "fixture-venice-policy",
                providerFailureKind: "content-policy",
                providerCreditsRefunded: true,
              },
            },
          });
        }
        if (jobFailed) {
          expect(result.errorType.errorKey).toBe(
            ErrorResponseTypes.EXTERNAL_SERVICE_ERROR.errorKey,
          );
          expect(httpFailureSource(result)).toMatchObject({
            denialCode: "venice-video-job-failed",
          });
        }
      }
      expect(providerPoll).toHaveBeenCalledTimes(1);
      expect(probe).not.toHaveBeenCalled();
      expect(deduct).not.toHaveBeenCalled();
      if (isVenice) {
        expect(
          error.mock.calls.find(
            ([message]) => message === "[Venice Video] Retrieve failed",
          )?.[1],
        ).toMatchObject({
          status: 422,
          providerJobId: "fixture-venice-policy",
          occurrenceEvidence: {
            status: 422,
            providerRequestId: "fixture-poll-422",
            providerJobId: "fixture-venice-policy",
            providerCreditsRefunded: true,
          },
        });
      }
    } finally {
      agentEnv[key] = originalKey;
    }
  },
);
