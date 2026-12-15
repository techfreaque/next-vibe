/**
 * Video generation loads a third-party image reference before dispatch, the
 * same rule as image generation (prod 2026-12-15: an Instagram page and a
 * CDN-blocked fbcdn link reached the provider and failed the job there).
 */

import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import sharp from "sharp";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";

import * as fixtureFetch from "../ai-stream/testing/fetch-cache";
import * as storageIndex from "../chat/storage/index";
import { ApiProvider } from "../models/models";
import * as media from "../shared/media-generation";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import * as models from "./models";
import * as modelsLabProvider from "./providers/modelslab";
import { VideoGenerationRepository } from "./repository";

afterEach(() => mock.restore());

const REFERENCE = "https://93.184.215.14/v/t51.2885-15/photo.jpg?oe=expired";

async function generate(reference: () => Response): Promise<{
  result: Awaited<ReturnType<typeof VideoGenerationRepository.generateVideo>>;
  provider: ReturnType<
    typeof spyOn<typeof modelsLabProvider, "generateVideoWithModelsLab">
  >;
  deduct: ReturnType<typeof spyOn<typeof media, "deductMediaCredits">>;
}> {
  const model = models.videoGenModelOptions.find(
    (option) =>
      option.apiProvider === ApiProvider.MODELSLAB &&
      option.inputs.includes("image") &&
      !option.inputs.includes("video"),
  );
  if (!model) {
    return expect.unreachable("missing a ModelsLab image-to-video route");
  }
  spyOn(models, "getVideoGenModelById").mockReturnValue(model);
  const { t } = scopedTranslation.scopedT("en-US");
  const { t: tCredits } = creditsTranslation.scopedT("en-US");
  spyOn(media, "checkMediaBalance").mockImplementation(async () =>
    success({ tCredits, holdId: "hold-video", releaseHold: async () => undefined }),
  );
  const deduct = spyOn(media, "deductMediaCredits").mockResolvedValue(
    success(undefined),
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
      frameReferences: [{ url: REFERENCE, role: "first" }],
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
});
