import { expect, spyOn, test } from "bun:test";
import * as providers from "next-vibe/agent/availability/env-availability";
import { MediaHistoryRepository } from "next-vibe/agent/media/media-studio/history/repository";
import {
  getImageGenRoutes,
  ImageGenModelId,
  imageGenModelOptions,
} from "next-vibe/agent/media/image-generation/models";
import {
  ApiProvider,
  calculateCreditCost,
  isLegacyModel,
} from "next-vibe/agent/models/models";
import { resolveRequestedModel } from "next-vibe/agent/models/selection/requested-model";
import { ContentLevel } from "next-vibe/agent/skills/enum";
import { musicGenModelOptions } from "next-vibe/agent/media/music-generation/models";
import { availableSoundEffectModels } from "next-vibe/agent/media/sound-effects/models";
import { sttModelOptions } from "next-vibe/agent/media/speech-to-text/models";
import { ttsModelOptions } from "next-vibe/agent/media/text-to-speech/models";
import {
  videoGenModelDefinitions,
  VideoGenModelId,
  videoGenModelOptions,
} from "next-vibe/agent/media/video-generation/models";
import { success } from "next-vibe/core/route/response.schema";
import { AuthRepository } from "next-vibe/identity/auth/repository";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { listMediaFacts } from "next-vibe/agent/models/public-catalog/model-media-facts";
import { listUserMediaModels } from "@/v1/shared/media-models";

import type { CommercialUseRow } from "next-vibe/agent/media/media-studio/studio-types";
import { CommercialUseOverview } from "@/_pages/(ai)/media-studio/_shared/commercial-use-overview";
import { CreateAnswerSection } from "@/_pages/(ai)/media-studio/_shared/create-answer";
import { CREATE_KINDS } from "next-vibe/agent/media/media-studio/create-kinds";
import {
  studioData,
  studioHubModels,
} from "next-vibe/agent/media/media-studio/studio-data";

/** Ids flagged LEGACY in any media registry: never offered by a picker. */
const legacyMediaIds = new Set<string>(
  [
    ...imageGenModelOptions,
    ...videoGenModelOptions,
    ...musicGenModelOptions,
    ...ttsModelOptions,
    ...sttModelOptions,
  ]
    .filter(isLegacyModel)
    .map((option) => option.id),
);

const availability: providers.AgentEnvAvailability = {
  openRouter: true,
  claudeCode: false,
  voice: true,
  braveSearch: false,
  mojeekSearch: false,
  yepSearch: false,
  kagiSearch: false,
  anySearch: false,
  uncensoredAI: true,
  freedomGPT: false,
  gabAI: false,
  veniceAI: true,
  nanoGPT: true,
  scrappey: false,
  openAiImages: true,
  openAiStt: true,
  replicate: true,
  falAi: true,
  modelsLab: true,
  aimlApi: true,
  edenAiStt: true,
  deepgram: true,
  openAiTts: true,
  edenAiTts: true,
  elevenlabs: true,
  unbottledSystem: false,
  unbottledForce: false,
};

const videosWithoutPublicDetail = [
  VideoGenModelId.HAILUO_3,
  VideoGenModelId.HAILUO_3_MAX,
];

function modelLinks(html: string): string[] {
  return [...html.matchAll(/href="([^"]+\/models\/[^"]+)"/g)]
    .map((match) => match[1] ?? "")
    .toSorted();
}

test("studio hub and each tool link once per model to canonical public details", async () => {
  const locale = "de-DE";
  const user: JWTPublicPayloadType = {
    isPublic: true,
    leadId: "00000000-0000-4000-8000-000000000000",
    roles: [UserPermissionRole.PUBLIC],
  };
  const eligible = listUserMediaModels(user, availability);
  const details = listMediaFacts(availability);
  const availabilitySpy = spyOn(
    providers,
    "getEnvAvailability",
  ).mockResolvedValue(availability);
  const auth = spyOn(AuthRepository, "getAuthMinimalUser").mockResolvedValue(
    user,
  );
  const history = spyOn(MediaHistoryRepository, "list").mockResolvedValue(
    success({
      items: [],
      nextCursor: null,
      paginationInfo: { totalCount: 0, pageCount: 0 },
    }),
  );
  try {
    const { summaries, commercialUse } = await studioHubModels(user, locale);
    expect(summaries.map((summary) => summary.kind)).toEqual([...CREATE_KINDS]);
    const allRows: CommercialUseRow[] = [];
    for (const { kind, count, cheapest } of summaries) {
      // Sound effects run on their own route registry, outside the model catalog.
      const eligibleIds = new Set<string>(
        kind === "sound"
          ? availableSoundEffectModels(availability).map((model) => model.id)
          : eligible
              .filter(
                (entry) =>
                  entry.modality ===
                    (kind === "transcribe" ? "transcription" : kind) &&
                  !legacyMediaIds.has(entry.id),
              )
              .map((entry) => entry.id),
      );
      const { models, commercialUse: rows } = await studioData(locale, kind);
      expect(models.length).toBeGreaterThan(0);
      expect(new Set(models.map((model) => model.id))).toEqual(eligibleIds);
      expect(models).toHaveLength(eligibleIds.size);
      expect(count).toBe(eligibleIds.size);
      if (kind === "image") {
        expect(
          models.find((m) => m.id === ImageGenModelId.SEEDREAM_5_5_UNCENSORED),
        ).toMatchObject({
          content: ContentLevel.OPEN,
          requiresConsent: true,
        });
        expect(
          models.find((m) => m.id === ImageGenModelId.SEEDREAM_5_5)
            ?.requiresConsent,
        ).toBe(false);
      }
      expect(cheapest).toEqual(
        models.find(
          (model) => !model.requiresImage && !model.requiresConsent,
        ) ?? models[0],
      );

      const modelPaths = models.flatMap(({ id, detailPath }) => {
        const facts = details.find(({ modelId }) => modelId === id);
        const path = facts ? `/models/${facts.slug}` : null;
        expect(detailPath).toBe(path);
        return path ? [`/${locale}${path}`] : [];
      });
      // Catalog kinds link every model to its public page; sound routes have none.
      expect(modelPaths.length > 0).toBe(kind !== "sound");
      const rowLinks = rows.flatMap(({ id, href }) => {
        const facts = details.find(({ modelId }) => modelId === id);
        expect(href).toBe(facts ? `/${locale}/models/${facts.slug}` : null);
        return href ? [href] : [];
      });
      const usage = renderToStaticMarkup(
        createElement(CommercialUseOverview, { locale, rows }),
      );
      expect(modelLinks(usage)).toEqual(rowLinks.toSorted());
      const answer = renderToStaticMarkup(
        createElement(CreateAnswerSection, { locale, kind, models }),
      );
      expect(modelLinks(answer)).toEqual(
        kind === "image" || kind === "video" ? modelPaths.toSorted() : [],
      );

      if (kind === "video") {
        for (const id of videosWithoutPublicDetail) {
          expect(
            models.find((model) => model.id === id)?.detailPath,
          ).toBeNull();
          expect(rows.find((row) => row.id === id)?.href).toBeNull();
          const name = videoGenModelDefinitions[id].name;
          expect(answer).toContain(`>${name}</span>`);
          expect(usage).toContain(`>${name}</span>`);
        }
      }
      allRows.push(...rows);
    }

    expect(commercialUse).toEqual([
      ...new Map(allRows.map((row) => [row.id, row])).values(),
    ]);
    const hubUsage = renderToStaticMarkup(
      createElement(CommercialUseOverview, {
        locale,
        rows: commercialUse,
        showKind: true,
      }),
    );
    expect(modelLinks(hubUsage)).toEqual(
      commercialUse.flatMap(({ href }) => (href ? [href] : [])).toSorted(),
    );
    for (const id of videosWithoutPublicDetail) {
      expect(hubUsage).toContain(`>${videoGenModelDefinitions[id].name} · `);
    }
  } finally {
    history.mockRestore();
    auth.mockRestore();
    availabilitySpy.mockRestore();
  }
});

test("legacy Studio models retain their catalog names without opening a successor", async () => {
  const locale = "en-US";
  const user: JWTPublicPayloadType = {
    isPublic: true,
    leadId: "00000000-0000-4000-8000-000000000000",
    roles: [UserPermissionRole.PUBLIC],
  };
  // The registries do carry legacy media models that the API still serves
  expect(legacyMediaIds.has(ImageGenModelId.FLUX_2_MAX)).toBe(true);
  expect(
    listUserMediaModels(user, availability).some((entry) =>
      legacyMediaIds.has(entry.id),
    ),
  ).toBe(true);
  const availabilitySpy = spyOn(
    providers,
    "getEnvAvailability",
  ).mockResolvedValue(availability);
  const auth = spyOn(AuthRepository, "getAuthMinimalUser").mockResolvedValue(
    user,
  );
  const history = spyOn(MediaHistoryRepository, "list").mockResolvedValue(
    success({
      items: [],
      nextCursor: null,
      paginationInfo: { totalCount: 0, pageCount: 0 },
    }),
  );
  try {
    const { summaries, commercialUse } = await studioHubModels(user, locale);
    for (const { kind, cheapest } of summaries) {
      const {
        models,
        commercialUse: rows,
        modelRequests,
      } = await studioData(locale, kind);
      expect(models.filter((model) => legacyMediaIds.has(model.id))).toEqual(
        [],
      );
      expect(rows.filter((row) => legacyMediaIds.has(row.id))).toEqual([]);
      expect(cheapest && legacyMediaIds.has(cheapest.id)).toBeFalsy();
      if (kind === "speech") {
        // Every voice carries facets; a native German speaker is findable
        expect(models.every((model) => model.voice !== undefined)).toBe(true);
        for (const model of models) {
          const native = model.voice?.nativeLanguage;
          if (native) {
            expect(model.voice?.languages).toContain(native);
          }
        }
        const german = models.filter(
          (model) => model.voice?.nativeLanguage === "de",
        );
        expect(german.map((model) => model.voice?.family)).toContain(
          "Microsoft MAI-Voice",
        );
      } else {
        expect(models.some((model) => model.voice !== undefined)).toBe(false);
      }
      if (kind === "image") {
        expect(
          resolveRequestedModel(
            ImageGenModelId.GPT_5_IMAGE_MINI,
            models,
            modelRequests,
          ),
        ).toMatchObject({
          status: "unavailable",
          id: ImageGenModelId.GPT_5_IMAGE_MINI,
        });
      }
    }
    expect(commercialUse.filter((row) => legacyMediaIds.has(row.id))).toEqual(
      [],
    );
  } finally {
    history.mockRestore();
    auth.mockRestore();
    availabilitySpy.mockRestore();
  }
});

test("the Studio catalog quotes the available FLUX route without AI/ML API", () => {
  const user: JWTPublicPayloadType = {
    isPublic: true,
    leadId: "00000000-0000-4000-8000-000000000000",
    roles: [UserPermissionRole.PUBLIC],
  };
  const models = listUserMediaModels(user, { ...availability, aimlApi: false });
  for (const id of [
    ImageGenModelId.FLUX_PRO,
    ImageGenModelId.FLUX_PRO_1_1_ULTRA,
  ]) {
    const route = getImageGenRoutes(id).find(
      (option) => option.apiProvider === ApiProvider.MODELSLAB,
    );
    if (!route) {
      expect.unreachable("FLUX must have a ModelsLab route");
    }
    expect(
      models.find((entry) => entry.id === id)?.pricing.credits_per_image,
    ).toBe(calculateCreditCost(route, 0, 0));
  }
});

test("Studio retains a held model until the same route is available again", async () => {
  const user: JWTPublicPayloadType = {
    isPublic: true,
    leadId: "00000000-0000-4000-8000-000000000000",
    roles: [UserPermissionRole.PUBLIC],
  };
  const id = ImageGenModelId.CHROMA;
  const route = getImageGenRoutes(id)[0];
  if (!route?.providerModel) {
    expect.unreachable("Chroma must have a provider route");
  }
  const until = Date.now() + 60_000;
  const paused = {
    ...availability,
    heldRoutes: [
      {
        apiProvider: route.apiProvider,
        providerModel: route.providerModel,
        until,
        code: "provider_unavailable",
      },
    ],
  };
  const { studioModelLists, studioModelRequests } =
    await import("next-vibe/agent/media/media-studio/studio-models");
  const blocked =
    (await studioModelLists(user, ["image"], paused)).get("image") ?? [];
  const catalog = studioModelRequests("image", paused);
  expect(blocked.length).toBeGreaterThan(0);
  expect(resolveRequestedModel(id, blocked, catalog)).toEqual({
    status: "unavailable",
    id,
    request: { name: route.name, pausedUntil: until },
  });
  expect(resolveRequestedModel("constructor", blocked, catalog)).toEqual({
    status: "unknown",
    id: "constructor",
  });
  expect(resolveRequestedModel(undefined, blocked, catalog)).toEqual({
    status: "automatic",
  });
  const reopened =
    (await studioModelLists(user, ["image"], availability)).get("image") ?? [];
  expect(
    resolveRequestedModel(
      id,
      reopened,
      studioModelRequests("image", availability),
    ),
  ).toMatchObject({
    status: "ready",
    model: { id },
  });
});
