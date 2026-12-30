import { expect, it, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { wrapErrorResponse } from "next-vibe/core/route/next-response";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { scopedTranslation as allowanceTranslation } from "@/credits/public-cap/i18n";

import { chatModelOptionsIndex } from "../../ai-stream/models";
import { isModelOptionTokenBased } from "../../models/models";
import { ChatModelId } from "../../ai-stream/models-definitions";
import { AiStreamRepository } from "../../ai-stream/repository";
import { scopedTranslation as aiStreamTranslation } from "../../ai-stream/stream/i18n";
import endpoints from "./definition";
import { ImageQuality, ImageSize } from "./enum";
import { scopedTranslation } from "./i18n";
import * as imageModels from "./models";
import { ImageGenModelId } from "./models";
import { ImageGenerationRepository } from "./repository";

it("preserves credit refusals, stops and policy decisions on the headless image endpoint", async () => {
  const locale = "en-US";
  const { t } = scopedTranslation.scopedT(locale);
  const { t: allowanceT } = allowanceTranslation.scopedT(locale);
  const logger = createEndpointLogger(false, locale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const refusal = fail({
    message: allowanceT("repository.capUnavailable"),
    errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    allowance: {
      scope: "pool",
      remaining: 0.17,
      requestedCredits: 6.5,
      resetsAt: "2026-12-04T00:00:00.000Z",
    },
  });
  const streamFailure = fail({
    message: t("post.errors.noImageGenerated"),
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });
  const stream = spyOn(AiStreamRepository, "createAiStream")
    .mockResolvedValueOnce(refusal)
    .mockResolvedValueOnce(streamFailure)
    .mockResolvedValueOnce(
      success({
        success: true,
        messageId: "fixture",
        lastAiMessageId: "fixture",
        lastAiMessageContent: null,
        assistantMessageWritten: false,
        cancelledBeforeOutput: true,
        totalCreditsDeducted: 0,
        pinnedToolCount: 0,
      }),
    )
    .mockResolvedValueOnce(
      success({
        success: true,
        messageId: "fixture",
        lastAiMessageId: "fixture",
        lastAiMessageContent: null,
        assistantMessageWritten: false,
        providerFailureFinishReason: "content-filter",
        totalCreditsDeducted: 0,
        pinnedToolCount: 0,
      }),
    )
    .mockResolvedValueOnce(
      success({
        success: true,
        messageId: "fixture",
        lastAiMessageId: "fixture",
        lastAiMessageContent: null,
        assistantMessageWritten: false,
        providerFailureFinishReason: "content-filter",
        providerErrorText: "content-filter",
        totalCreditsDeducted: 0.1,
        pinnedToolCount: 0,
      }),
    );
  // The catalog has no token-priced image model since 2026-12-15 (GPT-5
  // Image Mini resolves to the per-image GPT Image 2.6 Flare), but the
  // headless runner stays the framework path for them: a token-priced
  // fixture model reaches it.
  const tokenPriced = chatModelOptionsIndex[ChatModelId.GPT_5_MINI];
  if (!tokenPriced || !isModelOptionTokenBased(tokenPriced)) {
    return expect(tokenPriced?.creditCost).toBeFunction();
  }
  const headlessModel = spyOn(
    imageModels,
    "getImageGenModelById",
  ).mockReturnValue({
    ...tokenPriced,
    id: ImageGenModelId.GPT_5_IMAGE_MINI,
  });
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const submit = () =>
    ImageGenerationRepository.submit(
      {
        prompt: "A small red circle",
        model: ImageGenModelId.GPT_5_IMAGE_MINI,
        size: ImageSize.SQUARE_1024,
        quality: ImageQuality.STANDARD,
      },
      {
        isPublic: true,
        leadId: "11111111-1111-4111-8111-111111111111",
        roles: [UserPermissionRole.PUBLIC],
      },
      locale,
      logger,
      t,
      rootlessToolExecutionContext(),
      Platform.NEXT_API,
    );

  try {
    const result = await submit();
    expect(result).toEqual(refusal);
    if (!result.success) {
      const response = wrapErrorResponse(
        result,
        logger,
        locale,
        endpoints.POST,
      );
      expect(response.status).toBe(402);
      expect(await response.json()).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        allowance: refusal.allowance,
      });
    }
    expect(warn).toHaveBeenCalled();
    expect(stream).toHaveBeenCalledTimes(1);

    expect(await submit()).toMatchObject({
      success: false,
      message: streamFailure.message,
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
    expect(stream).toHaveBeenCalledTimes(2);

    const { t: aiStreamT } = aiStreamTranslation.scopedT(locale);
    expect(await submit()).toMatchObject({
      success: false,
      message: aiStreamT("errors.userDeclinedTool"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(stream).toHaveBeenCalledTimes(3);

    const filter = await submit();
    expect(filter).toMatchObject(
      success(
        {
          imageUrl: "",
          creditCost: 0,
          refusal: {
            kind: "contentPolicy",
            message: expect.stringContaining("GPT-5 Mini"),
          },
        },
        { isErrorResponse: true },
      ),
    );
    expect(stream).toHaveBeenCalledTimes(4);

    expect(await submit()).toMatchObject(
      success(
        {
          imageUrl: "",
          creditCost: 0.1,
          modelUsed: ImageGenModelId.GPT_5_IMAGE_MINI,
          refusal: {
            kind: "contentPolicy",
            message: expect.stringContaining("GPT-5 Mini"),
          },
        },
        { isErrorResponse: true },
      ),
    );
    expect(stream).toHaveBeenCalledTimes(5);
    expect(stream).toHaveBeenLastCalledWith(
      expect.objectContaining({ awaitResult: true }),
    );
    expect(error).not.toHaveBeenCalledWith(
      "[ImageGen] Headless model produced no image",
      expect.anything(),
    );
  } finally {
    error.mockRestore();
    headlessModel.mockRestore();
    stream.mockRestore();
    warn.mockRestore();
  }
});
