/**
 * Task-to-model recommendations for the public /[locale]/models/guide page.
 *
 * Pure + static: every model name, tier, credit price and link comes from the
 * live model catalog (listModelFacts / listMediaFacts), never hardcoded names
 * or prices. Legacy models are excluded.
 */

import type { AgentEnvAvailability } from "next-vibe/agent/availability/env-availability";
import {
  createHref,
  IMAGE_MODE_PARAM,
} from "next-vibe/agent/media/media-studio/create-kinds";
import { ModelUtility } from "next-vibe/agent/models/enum";
import { scopedTranslation as modelsScopedTranslation } from "next-vibe/agent/models/public-catalog/i18n";
import {
  listModelFacts,
  type ModelFacts,
} from "next-vibe/agent/models/public-catalog/model-facts";
import {
  chatHref,
  mediaUnitText,
  modelHref,
  priceText,
} from "next-vibe/agent/models/public-catalog/model-format";
import {
  listMediaFacts,
  type MediaModelFacts,
} from "next-vibe/agent/models/public-catalog/model-media-facts";
import {
  ContentLevel,
  type ContentLevelValue,
  IntelligenceLevel,
  type IntelligenceLevelValue,
} from "next-vibe/agent/skills/enum";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";

import { formatCreditPrice } from "@/products/credit-money";

export const MODEL_GUIDE_PATH = "/models/guide";

export type TaskGuideId =
  | "animatePhoto"
  | "editImage"
  | "uncensoredWriting"
  | "roleplay"
  | "coding"
  | "everydayResearch"
  | "musicVoice";

export type PickRole = "budget" | "flagship" | "uncensored" | "open" | "voice";

export interface TaskModelPick {
  id: string;
  role: PickRole;
  name: string;
  labName: string;
  icon: IconKey;
  content: typeof ContentLevelValue;
  priceLabel: string;
  modelPageHref: string;
  tryHref: string;
}

export interface TaskGuideSection {
  id: TaskGuideId;
  actionHref: string;
  picks: TaskModelPick[];
}

export interface ModelGuidePageData {
  locale: CountryLanguage;
  sections: TaskGuideSection[];
  totalCatalogModels: number;
}

const INTELLIGENCE_RANK: Record<typeof IntelligenceLevelValue, number> = {
  [IntelligenceLevel.QUICK]: 1,
  [IntelligenceLevel.SMART]: 2,
  [IntelligenceLevel.BRILLIANT]: 3,
};

function sortByPriceAsc<T>(
  items: readonly T[],
  priceOf: (item: T) => number,
): T[] {
  return items.toSorted((a, b) => priceOf(a) - priceOf(b));
}

function sortFlagship<T>(
  items: readonly T[],
  intelligenceOf: (item: T) => typeof IntelligenceLevelValue,
  priceOf: (item: T) => number,
): T[] {
  return items.toSorted((a, b) => {
    const rankDiff =
      INTELLIGENCE_RANK[intelligenceOf(b)] -
      INTELLIGENCE_RANK[intelligenceOf(a)];
    if (rankDiff !== 0) {
      return rankDiff;
    }
    return priceOf(a) - priceOf(b);
  });
}

function pickUnique<T>(
  candidates: readonly { role: PickRole; item: T | undefined }[],
  keyOf: (item: T) => string,
): { role: PickRole; item: T }[] {
  const seen = new Set<string>();
  const picked: { role: PickRole; item: T }[] = [];
  for (const candidate of candidates) {
    if (!candidate.item) {
      continue;
    }
    const key = keyOf(candidate.item);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    picked.push({ role: candidate.role, item: candidate.item });
  }
  return picked;
}

function mediaPriceLabel(
  model: MediaModelFacts,
  locale: CountryLanguage,
): string {
  const { t } = modelsScopedTranslation.scopedT(locale);
  if (model.price === null) {
    return t("facts.notListed");
  }
  return t("media.priceValue", {
    credits: formatCreditPrice(model.price.credits, locale),
    unit: mediaUnitText(model.price, t),
  });
}

function chatPriceLabel(model: ModelFacts, locale: CountryLanguage): string {
  const { t } = modelsScopedTranslation.scopedT(locale);
  return priceText(model, locale, t);
}

function toMediaPick(
  role: PickRole,
  model: MediaModelFacts,
  locale: CountryLanguage,
  tryHref: string,
): TaskModelPick {
  return {
    id: `${model.type}:${model.modelId}`,
    role,
    name: model.name,
    labName: model.labName,
    icon: model.icon,
    content: model.content,
    priceLabel: mediaPriceLabel(model, locale),
    modelPageHref: modelHref(locale, model.slug),
    tryHref,
  };
}

function toChatPick(
  role: PickRole,
  model: ModelFacts,
  locale: CountryLanguage,
): TaskModelPick {
  return {
    id: `text:${model.id}`,
    role,
    name: model.name,
    labName: model.labName,
    icon: model.icon,
    content: model.content,
    priceLabel: chatPriceLabel(model, locale),
    modelPageHref: modelHref(locale, model.slug),
    tryHref: chatHref(locale, model),
  };
}

function editImageHref(locale: CountryLanguage, modelId?: string): string {
  const base = `/${locale}/media-studio/image?${IMAGE_MODE_PARAM}=edit`;
  return modelId ? `${base}&model=${encodeURIComponent(modelId)}` : base;
}

export function buildModelGuideData(
  locale: CountryLanguage,
  availability: AgentEnvAvailability,
): ModelGuidePageData {
  const chatModels = listModelFacts(availability).filter((m) => !m.isLegacy);
  const mediaModels = listMediaFacts(availability).filter((m) => !m.isLegacy);

  const pricedVideoI2V = sortByPriceAsc(
    mediaModels.filter(
      (m) =>
        m.type === "video" &&
        m.inputs.includes("image") &&
        m.price !== null &&
        m.price.credits > 0,
    ),
    (m) => m.price?.credits ?? Number.MAX_SAFE_INTEGER,
  );
  const animatePicks = pickUnique(
    [
      {
        role: "budget",
        item:
          pricedVideoI2V.find((m) => m.content !== ContentLevel.UNCENSORED) ??
          pricedVideoI2V[0],
      },
      {
        role: "flagship",
        item: sortFlagship(
          pricedVideoI2V.filter((m) => m.content !== ContentLevel.UNCENSORED),
          (m) => m.intelligence,
          (m) => m.price?.credits ?? Number.MAX_SAFE_INTEGER,
        ).find((m) => m.modelId !== pricedVideoI2V[0]?.modelId),
      },
      {
        role: "uncensored",
        item: pricedVideoI2V.find((m) => m.content === ContentLevel.UNCENSORED),
      },
    ],
    (m) => m.modelId,
  ).map(({ role, item }) =>
    toMediaPick(role, item, locale, createHref(locale, "video", item.modelId)),
  );

  const pricedImageEdit = sortByPriceAsc(
    mediaModels.filter(
      (m) =>
        m.type === "image" &&
        m.inputs.includes("image") &&
        m.price !== null &&
        m.price.credits > 0,
    ),
    (m) => m.price?.credits ?? Number.MAX_SAFE_INTEGER,
  );
  const pricedImageUncensored = sortByPriceAsc(
    mediaModels.filter(
      (m) =>
        m.type === "image" &&
        m.content === ContentLevel.UNCENSORED &&
        m.price !== null &&
        m.price.credits > 0,
    ),
    (m) => m.price?.credits ?? Number.MAX_SAFE_INTEGER,
  );
  const imageEditPicks = pickUnique(
    [
      {
        role: "budget",
        item:
          pricedImageEdit.find((m) => m.content !== ContentLevel.UNCENSORED) ??
          pricedImageEdit[0],
      },
      {
        role: "flagship",
        item: sortFlagship(
          pricedImageEdit.filter((m) => m.content !== ContentLevel.UNCENSORED),
          (m) => m.intelligence,
          (m) => m.price?.credits ?? Number.MAX_SAFE_INTEGER,
        ).find((m) => m.modelId !== pricedImageEdit[0]?.modelId),
      },
      {
        role: "uncensored",
        item:
          pricedImageEdit.find((m) => m.content === ContentLevel.UNCENSORED) ??
          pricedImageUncensored[0],
      },
    ],
    (m) => m.modelId,
  ).map(({ role, item }) =>
    toMediaPick(role, item, locale, editImageHref(locale, item.modelId)),
  );

  const uncensoredChat = sortByPriceAsc(
    chatModels.filter((m) => m.content === ContentLevel.UNCENSORED),
    (m) => m.creditsPerMessage,
  );
  const uncensoredCreative = uncensoredChat.filter(
    (m) =>
      m.strengths.includes(ModelUtility.CREATIVE) ||
      m.strengths.includes(ModelUtility.ROLEPLAY),
  );
  const uncensoredPool =
    uncensoredCreative.length > 0 ? uncensoredCreative : uncensoredChat;
  const uncensoredWritingPicks = pickUnique(
    [
      { role: "budget", item: uncensoredPool[0] },
      {
        role: "flagship",
        item: sortFlagship(
          uncensoredPool,
          (m) => m.intelligence,
          (m) => m.creditsPerMessage,
        ).find((m) => m.id !== uncensoredPool[0]?.id),
      },
      {
        role: "uncensored",
        item: uncensoredChat.find(
          (m) =>
            m.id !== uncensoredPool[0]?.id &&
            m.id !==
              sortFlagship(
                uncensoredPool,
                (x) => x.intelligence,
                (x) => x.creditsPerMessage,
              )[0]?.id,
        ),
      },
    ],
    (m) => m.id,
  ).map(({ role, item }) => toChatPick(role, item, locale));

  const roleplayPool = sortByPriceAsc(
    chatModels.filter((m) => m.strengths.includes(ModelUtility.ROLEPLAY)),
    (m) => m.creditsPerMessage,
  );
  const roleplayPicks = pickUnique(
    [
      {
        role: "uncensored",
        item: roleplayPool.find((m) => m.content === ContentLevel.UNCENSORED),
      },
      {
        role: "budget",
        item: roleplayPool.find((m) => m.content !== ContentLevel.UNCENSORED),
      },
      {
        role: "flagship",
        item: sortFlagship(
          roleplayPool,
          (m) => m.intelligence,
          (m) => m.creditsPerMessage,
        )[0],
      },
    ],
    (m) => m.id,
  ).map(({ role, item }) => toChatPick(role, item, locale));

  const codingPool = sortByPriceAsc(
    chatModels.filter((m) => m.strengths.includes(ModelUtility.CODING)),
    (m) => m.creditsPerMessage,
  );
  const codingPicks = pickUnique(
    [
      { role: "budget", item: codingPool[0] },
      {
        role: "flagship",
        item: sortFlagship(
          codingPool,
          (m) => m.intelligence,
          (m) => m.creditsPerMessage,
        )[0],
      },
      {
        role: "open",
        item: codingPool.find((m) => m.content === ContentLevel.OPEN),
      },
    ],
    (m) => m.id,
  ).map(({ role, item }) => toChatPick(role, item, locale));

  const researchPool = sortByPriceAsc(
    chatModels.filter(
      (m) =>
        m.strengths.includes(ModelUtility.REASONING) ||
        m.strengths.includes(ModelUtility.ANALYSIS),
    ),
    (m) => m.creditsPerMessage,
  );
  const researchPicks = pickUnique(
    [
      { role: "budget", item: researchPool[0] },
      {
        role: "flagship",
        item: sortFlagship(
          researchPool,
          (m) => m.intelligence,
          (m) => m.creditsPerMessage,
        )[0],
      },
      {
        role: "uncensored",
        item: researchPool.find((m) => m.content === ContentLevel.UNCENSORED),
      },
    ],
    (m) => m.id,
  ).map(({ role, item }) => toChatPick(role, item, locale));

  const musicPool = sortByPriceAsc(
    mediaModels.filter(
      (m) => m.type === "audio" && m.price !== null && m.price.credits > 0,
    ),
    (m) => m.price?.credits ?? Number.MAX_SAFE_INTEGER,
  );
  const ttsPool = sortByPriceAsc(
    mediaModels.filter(
      (m) => m.type === "tts" && m.price !== null && m.price.credits > 0,
    ),
    (m) => m.price?.credits ?? Number.MAX_SAFE_INTEGER,
  );
  const audioVoicePicks = pickUnique(
    [
      { role: "budget", item: musicPool[0] },
      {
        role: "flagship",
        item: sortFlagship(
          musicPool,
          (m) => m.intelligence,
          (m) => m.price?.credits ?? Number.MAX_SAFE_INTEGER,
        ).find((m) => m.modelId !== musicPool[0]?.modelId),
      },
      { role: "voice", item: ttsPool[0] },
    ],
    (m) => `${m.type}:${m.modelId}`,
  ).map(({ role, item }) =>
    toMediaPick(
      role,
      item,
      locale,
      createHref(
        locale,
        item.type === "tts" ? "speech" : "music",
        item.modelId,
      ),
    ),
  );

  const rawSections: TaskGuideSection[] = [
    {
      id: "animatePhoto",
      actionHref: createHref(locale, "video"),
      picks: animatePicks,
    },
    {
      id: "editImage",
      actionHref: editImageHref(locale),
      picks: imageEditPicks,
    },
    {
      id: "uncensoredWriting",
      actionHref: `/${locale}/skills`,
      picks: uncensoredWritingPicks,
    },
    {
      id: "roleplay",
      actionHref: `/${locale}/skills`,
      picks: roleplayPicks,
    },
    {
      id: "coding",
      actionHref: `/${locale}/models`,
      picks: codingPicks,
    },
    {
      id: "everydayResearch",
      actionHref: `/${locale}/models`,
      picks: researchPicks,
    },
    {
      id: "musicVoice",
      actionHref: createHref(locale, musicPool.length > 0 ? "music" : "speech"),
      picks: audioVoicePicks,
    },
  ];
  const sections = rawSections.filter((section) => section.picks.length > 0);

  return {
    locale,
    sections,
    totalCatalogModels: chatModels.length + mediaModels.length,
  };
}
