import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { getRouteHandler } from "@/generated/routes/handlers";
import { CREDIT_VALUE_USD } from "@/products/constants";

import * as envAvailability from "../../availability/env-availability";
import { ApiProvider, listedCostToCredits } from "../../models/models";
import { retiredModelMessage } from "../../models/selection/unavailable-model-message";
import * as media from "../shared/media-generation";
import { VIDEO_GEN_ALIAS } from "./constants";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import * as models from "./models";
import { VideoGenerationRepository } from "./repository";

afterEach(() => mock.restore());

it("leaves an incomplete frame reference for route validation before applying defaults", async () => {
  const handler = await getRouteHandler(VIDEO_GEN_ALIAS);
  if (!handler?.requestDefaults) {
    expect.unreachable("expected video request defaults");
  }
  const requestData = {
    prompt: "Animate the attached image",
    frameReferences: [{ role: "first" }],
  };
  const patch = await handler.requestDefaults(
    {
      user: {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      locale: "en-US",
      platform: Platform.AI,
      toolExecutionContext: rootlessToolExecutionContext(),
    },
    { requestData, urlPathParams: {} },
  );
  expect(patch).toEqual({});
  expect(definition.POST.requestSchema.safeParse(requestData).success).toBe(false);
});

it("quotes Grok Lite with the requested duration, resolution and first frame", () => {
  const model = models.getVideoGenModelById(
    models.VideoGenModelId.GROK_IMAGINE_VIDEO_1_5_LITE,
  );
  if (!model) {
    return expect(model).toBeDefined();
  }
  const firstFrame = {
    role: "first" as const,
    url: "https://example.test/frame.png",
  };
  const request = {
    model: model.id,
    duration: 10,
    frameReferences: [firstFrame],
  };
  expect(models.cheapestVideoResolution(model)).toBe("480p");
  // Provider credits: per-second rate at the resolution x seconds, plus
  // OpenRouter's 1-credit first-frame fee. The retail factor comes from the
  // catalog (markup, price ramp), so markup steps never stale this test.
  const quote = (perSecond: number, seconds: number): number =>
    listedCostToCredits((perSecond * seconds + 1) * CREDIT_VALUE_USD, model);
  expect(definition.POST.dynamicCredits?.({ request })).toBe(quote(2, 10));
  // 20 s is past Grok Lite's 15 s maximum and snaps to 15 s.
  expect(
    definition.POST.dynamicCredits?.({ request: { ...request, duration: 20 } }),
  ).toBe(quote(2, 15));
  expect(
    definition.POST.dynamicCredits?.({
      request: { ...request, duration: 15, resolution: "1080p" },
    }),
  ).toBe(quote(14, 15));
  expect(
    definition.POST.dynamicCredits?.({ request, response: { creditCost: 66 } }),
  ).toBe(66);
});

it.each([models.VideoGenModelId.SORA_2, models.VideoGenModelId.SORA_2_PRO])(
  "keeps a retired %s request out of the model picker and refuses it before billing",
  async (model) => {
    const user = {
      isPublic: true as const,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    };
    const platform = Platform.AI;
    const toolExecutionContext = rootlessToolExecutionContext();
    const { t } = scopedTranslation.scopedT("en-US");
    const balance = spyOn(media, "checkMediaBalance").mockResolvedValue(
      fail({
        message: t("post.errors.modelUnavailable"),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
      }),
    );

    expect(
      models.videoGenModelOptions.some((option) => option.id === model),
    ).toBe(false);
    expect(
      await VideoGenerationRepository.getRequestDefaults(
        { user, locale: "en-US", toolExecutionContext, platform },
        { model },
      ),
    ).toEqual({});
    expect(
      await VideoGenerationRepository.generateVideo(
        definition.POST.requestSchema.parse({
          prompt: "Retired model fixture",
          model,
        }),
        user,
        "en-US",
        createEndpointLogger(false, "en-US"),
        t,
        toolExecutionContext,
        platform,
      ),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
      // It names the model to choose instead.
      message: retiredModelMessage("en-US", {
        model: models.videoGenModelDefinitions[model].name,
        successor:
          models.getVideoModelRetirement(model)?.successor ?? "no successor",
      }),
    });
    expect(balance).not.toHaveBeenCalled();
  },
);

it("prices omitted Veo guide durations at eight seconds, snaps an AI four and rejects a typed four before billing", async () => {
  // OpenRouter's Veo route: the catalog drops it while OpenRouter refuses
  // Google models for this account (403 ToS), so the guide rule is exercised
  // on the same route shape the catalog re-adds.
  const aimlapi = models
    .getVideoGenRoutes(models.VideoGenModelId.VEO_3_1_FAST)
    .find((option) => option.apiProvider === ApiProvider.AIMLAPI);
  if (!aimlapi) return expect(aimlapi).toBeDefined();
  const model: typeof aimlapi = {
    ...aimlapi,
    apiProvider: ApiProvider.OPENROUTER,
    providerModel: "google/veo-3.1-fast",
  };
  spyOn(models, "getVideoGenModelById").mockReturnValue(model);
  // The provider's key belongs to the case, not to the machine it runs on.
  spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
    ...(await envAvailability.getEnvAvailability()),
    openRouter: true,
  });
  const { t } = scopedTranslation.scopedT("en-US");
  const balance = spyOn(media, "checkMediaBalance").mockResolvedValue(
    fail({
      message: t("post.errors.modelUnavailable"),
      errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
    }),
  );
  const generate = (
    role: "reference" | "first" | "last" | undefined,
    duration?: number,
    url = "https://example.test/frame.png",
    platform: Platform = Platform.AI,
  ): ReturnType<typeof VideoGenerationRepository.generateVideo> =>
    VideoGenerationRepository.generateVideo(
      definition.POST.requestSchema.parse({
        prompt: "Saved duration replay",
        model: model.id,
        duration,
        frameReferences: [{ role, url }],
      }),
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      "en-US",
      createEndpointLogger(false, "en-US"),
      t,
      rootlessToolExecutionContext(),
      platform,
    );
  // A person who picked 4 s corrects it before spending.
  expect(
    await generate("reference", 4, undefined, Platform.NEXT_API),
  ).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.BAD_REQUEST,
  });
  expect(balance).not.toHaveBeenCalled();
  // A model's 4 s snaps to the only supported length.
  await generate("reference", 4);
  expect(balance.mock.lastCall?.[1]).toBe(
    models.videoClipCredits(model, 8, undefined),
  );
  balance.mockClear();
  const clip =
    "/api/en-US/agent/chat/threads/files/eb3a8c4c-de39-4d30-baad-fa32f10d555e/aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee.mp4";
  for (const [role, url] of [
    ["first", clip],
    ["last", "data:audio/wav;base64,UklGRg=="],
  ] as const) {
    expect(await generate(role, undefined, url)).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.BAD_REQUEST,
      message: t("post.errors.inputMediaRequired"),
    });
  }
  expect(balance).not.toHaveBeenCalled();
  for (const role of ["reference", undefined, "first"] as const) {
    await generate(role);
    expect(balance.mock.lastCall?.[1]).toBe(
      models.videoClipCredits(model, role === "first" ? 4 : 8, undefined),
    );
  }
});
