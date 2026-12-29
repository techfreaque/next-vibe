/**
 * A requested video model runs as requested or not at all (Max 2026-12-18,
 * T-144): attached frames on a model that cannot take them are rejected
 * before any balance check, hold or provider call, and the refusal names the
 * models that can. A capable model reaches billing under its own id.
 */

import { afterEach, describe, expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import * as envAvailability from "../../availability/env-availability";
import * as consent from "../../models/uncensored-consent/repository";
import * as media from "../shared/media-generation";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import * as models from "./models";
import { VideoGenerationRepository } from "./repository";

afterEach(() => mock.restore());

const { t } = scopedTranslation.scopedT("en-US");

async function setup(): Promise<{
  balance: ReturnType<typeof spyOn<typeof media, "checkMediaBalance">>;
  generate: (
    model: models.VideoGenModelId,
    frameReferences: { role: "first" | "last" | "reference"; url: string }[],
  ) => ReturnType<typeof VideoGenerationRepository.generateVideo>;
}> {
  const logger = createEndpointLogger(false, "en-US");
  spyOn(logger, "warn").mockImplementation(() => undefined);
  spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
    ...(await envAvailability.getEnvAvailability()),
    aimlApi: true,
    falAi: true,
    modelsLab: true,
    openRouter: true,
    replicate: true,
    veniceAI: true,
    heldRoutes: [],
    unbottledForce: false,
  });
  spyOn(consent.UncensoredConsentRepository, "gate").mockResolvedValue({
    success: true,
    data: undefined,
  });
  // Stop right at billing: reaching it means the request would run.
  const balance = spyOn(media, "checkMediaBalance").mockResolvedValue(
    fail({
      message: t("post.errors.modelUnavailable"),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    }),
  );
  const generate = (
    model: models.VideoGenModelId,
    frameReferences: { role: "first" | "last" | "reference"; url: string }[],
  ): ReturnType<typeof VideoGenerationRepository.generateVideo> =>
    VideoGenerationRepository.generateVideo(
      definition.POST.requestSchema.parse({
        prompt: "Animate the lighthouse",
        model,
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
      Platform.NEXT_API,
    );
  return { balance, generate };
}

const START = [{ role: "first" as const, url: "https://example.test/a.png" }];

describe("no video model substitution", () => {
  it("rejects a start image on a text-only model before any charge and lists capable models", async () => {
    const { balance, generate } = await setup();
    const id = models.VideoGenModelId.SEEDANCE_2_5_FLASH_UNCENSORED;
    const requested = models.getVideoGenModelById(id);
    if (!requested) {
      return expect(requested).toBeDefined();
    }
    const capable = models.videoGenModelsServing({
      image: true,
      lastFrame: false,
    });
    expect(capable.length).toBeGreaterThan(0);
    const result = await generate(id, START);
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
      message: t("post.errors.modelTextOnly", {
        model: requested.name,
        models: capable.map((m) => `${m.name} (${m.id})`).join(", "),
      }),
    });
    expect(balance).not.toHaveBeenCalled();
  });

  it("rejects an end image on a start-image-only model and names models with both", async () => {
    const { balance, generate } = await setup();
    const id = models.VideoGenModelId.RUNWAY_GEN_4_5;
    const requested = models.getVideoGenModelById(id);
    if (!requested) {
      return expect(requested).toBeDefined();
    }
    const result = await generate(id, [
      ...START,
      { role: "last", url: "https://example.test/b.png" },
    ]);
    expect(result.success).toBe(false);
    expect(result.success ? "" : result.message).toBe(
      t("post.errors.modelNoEndFrame", {
        model: requested.name,
        models: models
          .videoGenModelsServing({ image: true, lastFrame: true })
          .map((m) => `${m.name} (${m.id})`)
          .join(", "),
      }),
    );
    expect(balance).not.toHaveBeenCalled();
  });

  it("runs a capable model under its own id (run model == requested model)", async () => {
    for (const option of models.videoGenModelOptions) {
      const caps = models.videoGenModelCapabilities(option.id);
      if (!caps?.acceptsStartFrame || caps.editsVideo) {
        continue;
      }
      const { balance, generate } = await setup();
      await generate(option.id, START);
      expect(balance).toHaveBeenCalledTimes(1);
      expect({ requested: option.id, billed: balance.mock.calls[0]?.[4]?.id }).toEqual({
        requested: option.id,
        billed: option.id,
      });
      mock.restore();
    }
  });

  it.each([
    ["clip.mp4", "post.errors.videoReferenceUnsupported"],
    ["sound.mp3", "post.errors.audioReferenceUnsupported"],
  ] as const)(
    "names the unsupported reference in %s before any charge",
    async (file, messageKey) => {
      const { balance, generate } = await setup();
      const id = models.VideoGenModelId.RUNWAY_GEN_4_5;
      const requested = models.getVideoGenModelById(id);
      if (!requested) {
        return expect(requested).toBeDefined();
      }
      const result = await generate(id, [
        { role: "reference", url: `https://example.test/${file}` },
      ]);
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
        message: t(messageKey, { model: requested.name }),
      });
      expect(balance).not.toHaveBeenCalled();
    },
  );
});
