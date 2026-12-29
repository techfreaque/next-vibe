import { createHash } from "node:crypto";

import { expect, it, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { z } from "zod";

import { ChatModelId, getChatModelById } from "../../ai-stream/models";
import { AiStreamRepository } from "../../ai-stream/repository";
import * as storageIndex from "../../chat/storage/index";
import { LocalStorageAdapter } from "../../chat/storage/local-adapter";
import { parseStorageUrl } from "../../chat/storage/url-utils";
import { isModelOptionTokenBased, upstreamCostToCredits } from "../../models/models";
import * as media from "../shared/media-generation";
import { labelAiGeneratedImage } from "./ai-label";
import { ImageQuality, ImageSize } from "./enum";
import { scopedTranslation } from "./i18n";
import * as imageModels from "./models";
import { ImageGenModelId } from "./models";
import { ImageGenerationRepository } from "./repository";

const pictureReplay = new URL(
  "../../../../generated/ai-fixtures/http-cache/regular/0085-atlas-openai-gpt-5-image-mini-res.json",
  import.meta.url,
);

it("preserves the replayed image checksum and stream charge on storage handoff", async (): Promise<void> => {
  const { events } = z
    .object({ events: z.array(z.string()) })
    .parse(await Bun.file(pictureReplay).json());
  const image = events
    .find((event) => event.includes("data:image/png;base64,"))
    ?.match(/data:image\/png;base64,([A-Za-z0-9+/=]+)/)?.[1];
  expect(image).toBeDefined();
  if (!image) {
    return;
  }
  const receipt = events.find((event) => event.includes('"usage":{'));
  const { usage } = z
    .object({ usage: z.object({ cost: z.number().positive() }) })
    .parse(JSON.parse(receipt?.slice("data: ".length) ?? "null"));

  // No token-priced image route is currently selectable. Replay the result
  // of the headless stream at its normal boundary instead of invoking a vendor.
  const tokenModel = getChatModelById(ChatModelId.GPT_5_MINI);
  if (!isModelOptionTokenBased(tokenModel)) {
    expect(tokenModel.creditCost).toBeFunction();
    return;
  }
  const replayedCharge = upstreamCostToCredits(usage.cost, tokenModel);
  const bytes = Buffer.from(image, "base64");
  const expectedChecksum = createHash("sha256")
    .update(labelAiGeneratedImage(bytes, tokenModel.name).bytes)
    .digest("hex");
  const storage = new LocalStorageAdapter();
  const threadId = crypto.randomUUID();
  const leadId = crypto.randomUUID();
  const stored = await storage.uploadFile(bytes, {
    filename: "headless-fixture.png",
    mimeType: "image/png",
    threadId,
    leadId,
  });
  const locale = "en-US";
  const { t } = scopedTranslation.scopedT(locale);
  const logger = createEndpointLogger(false, locale);
  const model = spyOn(imageModels, "getImageGenModelById").mockReturnValue({
    ...tokenModel,
    id: ImageGenModelId.GPT_5_IMAGE_MINI,
  });
  const adapter = spyOn(storageIndex, "getStorageAdapter").mockReturnValue(storage);
  const legacyRead = spyOn(storage, "readFileAsBase64");
  const deduct = spyOn(media, "deductMediaCredits").mockResolvedValue(
    success({ charged: 0 }),
  );
  const stream = spyOn(AiStreamRepository, "createAiStream").mockResolvedValue(
    success({
      success: true,
      messageId: "headless-picture-fixture",
      lastAiMessageId: "headless-picture-fixture",
      lastAiMessageContent: null,
      assistantMessageWritten: false,
      lastGeneratedMediaUrl: stored.url,
      totalCreditsDeducted: replayedCharge,
      pinnedToolCount: 0,
    }),
  );

  let delivered: ReturnType<typeof parseStorageUrl> = null;
  try {
    const result = await ImageGenerationRepository.submit(
      {
        prompt: "Draw a small colored circle",
        model: ImageGenModelId.GPT_5_IMAGE_MINI,
        size: ImageSize.SQUARE_1024,
        quality: ImageQuality.STANDARD,
      },
      { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
      locale,
      logger,
      t,
      rootlessToolExecutionContext(),
      Platform.NEXT_API,
    );
    expect(result.success).toBe(true);
    if (!result.success) {
      return;
    }
    delivered = parseStorageUrl(result.data.imageUrl);
    expect(delivered?.fileId).toBeDefined();
    expect(delivered?.fileId).not.toBe(stored.fileId);
    if (!delivered) {
      return;
    }
    const output = await storage.readFileBytes(
      delivered.fileId,
      delivered.threadId,
    );
    expect(output).not.toBeNull();
    if (!output) {
      return;
    }
    const checksum = createHash("sha256").update(output.bytes).digest("hex");
    expect(checksum).toBe(expectedChecksum);
    expect(result.data.creditCost).toBe(replayedCharge);
    expect(stream).toHaveBeenCalledTimes(1);
    expect(deduct).not.toHaveBeenCalled();
    expect(legacyRead).not.toHaveBeenCalled();
    console.log("Headless picture replay", {
      checksum,
      bytes: output.bytes.byteLength,
      credits: result.data.creditCost,
      legacyReads: legacyRead.mock.calls.length,
    });
  } finally {
    model.mockRestore();
    adapter.mockRestore();
    legacyRead.mockRestore();
    deduct.mockRestore();
    stream.mockRestore();
    if (delivered && delivered.fileId !== stored.fileId) {
      await storage.deleteFile(delivered.fileId, delivered.threadId);
    }
    await storage.deleteFile(stored.fileId, threadId);
  }
});
