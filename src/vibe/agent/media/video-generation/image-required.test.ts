/**
 * Image-to-video only models (Media Studio /media-studio/video, chat tool, API):
 * a request without a start image is rejected with a named validation error
 * before any balance check or provider call.
 */

import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import * as envAvailability from "../../availability/env-availability";
import { getModelPrice } from "../../models/models";
import { ApiProvider } from "../../models/models";
import * as media from "../shared/media-generation";
import { DEFAULT_VIDEO_GEN_MODEL_SELECTION } from "./constants";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import * as models from "./models";
import { VideoGenerationRepository } from "./repository";

afterEach(() => mock.restore());

/** ModelsLab providerModels whose request builder needs init_image. */
const MODELSLAB_IMAGE_TO_VIDEO = new Set([
  "kling-v2-5-turbo-i2v",
  "kling-v2-1-master-i2v",
  "ltx-2-3-pro-i2v",
  "Hailuo-2.3-i2v",
  "Hailuo-2.3-Fast-i2v",
  "wan2.6-i2v",
  "wan2.6-i2v-flash",
  "seedance-1-5-pro",
  "omni-human-1.5",
  "grok-i2v",
]);

it("makes a video from text alone with the default model, at 720p when no size is named", () => {
  const id = DEFAULT_VIDEO_GEN_MODEL_SELECTION.manualModelId;
  expect(id).toBe(models.VideoGenModelId.WAN_3_0_UNCENSORED);
  expect(models.videoGenModelRequiresImage(id ?? "")).toBe(false);
  const route = models.videoGenModelOptions.find((option) => option.id === id);
  expect(route?.apiProvider).toBe(ApiProvider.VENICE_AI);
  if (!route) {
    return;
  }
  const unnamed = models.resolveVideoRequest(route, {});
  expect(unnamed.resolution).toBe("720p");
  expect(unnamed.creditCost).toBeCloseTo(getModelPrice(route), 5);
  expect(
    models.resolveVideoRequest(route, { resolution: "1080p" }).creditCost,
  ).toBeGreaterThan(unnamed.creditCost);
});

describe("image-to-video only models", () => {
  it("flags exactly the routes the ModelsLab builder rejects without an image", async () => {
    const { buildModelsLabVideoRequest } =
      await import("./providers/modelslab");
    for (const def of Object.values(models.videoGenModelDefinitions)) {
      for (const provider of def.providers) {
        if (provider.apiProvider !== ApiProvider.MODELSLAB) {
          continue;
        }
        const request = buildModelsLabVideoRequest({
          providerModel: provider.providerModel,
          prompt: "a lighthouse",
          durationSeconds: 5,
        });
        const needsImage = !request.ok && request.reason === "imageRequired";
        const flagged =
          "requiresFrameImage" in provider &&
          provider.requiresFrameImage === true;
        expect({ route: provider.providerModel, flagged }).toEqual({
          route: provider.providerModel,
          flagged: needsImage,
        });
        expect(flagged).toBe(
          MODELSLAB_IMAGE_TO_VIDEO.has(provider.providerModel),
        );
      }
    }
    expect(
      models.videoGenModelRequiresImage(models.VideoGenModelId.WAN_2_6_I2V),
    ).toBe(true);
    expect(
      models.videoGenModelRequiresImage(models.VideoGenModelId.WAN_2_7_T2V),
    ).toBe(false);
    expect(models.videoGenModelRequiresImage("not-a-model")).toBe(false);
  });

  it("rejects a missing start image before billing, and lets an image through", async () => {
    const model = models.videoGenModelOptions.find(
      (option) => option.id === models.VideoGenModelId.WAN_2_6_I2V,
    );
    if (!model) {
      return expect(model).toBeDefined();
    }
    spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
      ...(await envAvailability.getEnvAvailability()),
      modelsLab: true,
      heldRoutes: [],
      unbottledForce: false,
    });
    spyOn(models, "getVideoGenModelById").mockReturnValue(model);
    const { t } = scopedTranslation.scopedT("en-US");
    const logger = createEndpointLogger(false, "en-US");
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const balance = spyOn(media, "checkMediaBalance").mockResolvedValue(
      fail({
        message: t("post.errors.modelUnavailable"),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      }),
    );
    const generate = (
      frameReferences?: { role: "first" | "last"; url: string }[],
      platform: Platform = Platform.NEXT_API,
    ): ReturnType<typeof VideoGenerationRepository.generateVideo> =>
      VideoGenerationRepository.generateVideo(
        definition.POST.requestSchema.parse({
          prompt: "Animate the lighthouse",
          model: model.id,
          frameReferences,
        }),
        {
          isPublic: true,
          leadId: crypto.randomUUID(),
          roles: [UserPermissionRole.PUBLIC],
        },
        "en-US",
        logger,
        t,
        rootlessToolExecutionContext(),
        platform,
      );

    for (const frames of [
      undefined,
      [{ role: "last" as const, url: "https://example.test/end.png" }],
    ]) {
      expect(await generate(frames)).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
        message: t("post.errors.imageRequiredForModel", {
          model: "Wan 2.6 I2V",
        }),
      });
    }
    expect(balance).not.toHaveBeenCalled();
    expect(warn.mock.calls).toEqual([
      [
        "[VideoGen] Model requires a start image",
        {
          model: model.id,
          provider: model.apiProvider,
          // The calling surface (prod 12-19 syqTcTwvObzzclUg had none).
          platform: "next-api",
          fromThread: false,
          refusalDetail: {
            reason: "missing-start-image",
            stage: "before-provider-request",
            frameRoles: undefined,
          },
        },
      ],
      [
        "[VideoGen] Model requires a start image",
        {
          model: model.id,
          provider: model.apiProvider,
          // The calling surface (prod 12-19 syqTcTwvObzzclUg had none).
          platform: "next-api",
          fromThread: false,
          refusalDetail: {
            reason: "missing-start-image",
            stage: "before-provider-request",
            frameRoles: ["last"],
          },
        },
      ],
    ]);

    // A chat model's call gets the same refusal (the model reads it as its
    // tool result) but no warning here: the loop's delivery report owns it.
    const toolRefusal = await generate(undefined, Platform.AI);
    expect(toolRefusal).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(httpFailureSource(toolRefusal)).toMatchObject({
      stage: "handler-result",
      denialCode: "video-missing-start-image",
      evidence: {
        model: model.id,
        provider: model.apiProvider,
        frameRoles: [],
      },
    });
    expect(balance).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledTimes(2);

    // With a start image the request reaches the balance check.
    await generate([{ role: "first", url: "https://example.test/start.png" }]);
    expect(balance).toHaveBeenCalled();
    expect(warn).toHaveBeenCalledTimes(2);
  });
});
