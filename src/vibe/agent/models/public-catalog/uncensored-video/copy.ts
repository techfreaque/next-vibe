/**
 * Facts and sentences about our uncensored video models, for every public page
 * that names them. Names, clip lengths, resolutions, prices, what each model
 * allows and which refusals are billed are read from the video model catalog
 * (src/vibe/agent/media/video-generation/models.ts), so adding, renaming or retiring
 * a model rewrites the copy on all pages at once.
 *
 * Spread `videoCopyParams` into a page's interpolation values and wrap its `t`
 * with `modelCopy`: a sentence about a model this instance does not serve
 * drops out.
 */

import { DEFAULT_VIDEO_DURATION_SECONDS } from "next-vibe/agent/media/video-generation/constants";
import {
  getVideoGenModelById,
  resolveVideoClipSeconds,
  videoGenModelCapabilities,
  videoGenModelDefinitions,
  VideoGenModelId,
  type VideoGenModelOption,
  videoGenModelRequiresImage,
} from "next-vibe/agent/media/video-generation/models";
import { ModelUtility } from "next-vibe/agent/models/enum";
import {
  apiProviderDisplayNames,
  isLegacyModel,
  routeRetailCredits,
} from "next-vibe/agent/models/models";
import {
  modelFact,
  modelListFact,
  modelSentences,
  UNAVAILABLE_MODEL,
} from "next-vibe/agent/models/public-catalog/model-copy";
import { formatMoney } from "next-vibe/agent/models/public-catalog/model-format";
import type { MediaModelFacts } from "next-vibe/agent/models/public-catalog/model-media-facts";
import { isUncensoredContent } from "next-vibe/agent/models/uncensored-consent/constants";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { scopedTranslation } from "./i18n";

/** The two Wan builds without the mainstream filter, named by the Wan pages. */
const WAN_UNCENSORED_IDS: readonly VideoGenModelId[] = [
  VideoGenModelId.WAN_3_0_UNCENSORED,
  VideoGenModelId.WAN_2_2_ENHANCED_UNCENSORED,
];

function allowsExplicit(id: VideoGenModelId): boolean {
  return videoGenModelDefinitions[id].utilities.includes(
    ModelUtility.ADULT_EXPLICIT,
  );
}

/**
 * Current uncensored video models in the catalog, the ones that allow explicit
 * scenes first.
 */
export function listUncensoredVideoIds(): VideoGenModelId[] {
  return Object.values(VideoGenModelId)
    .filter((id) => {
      const option = getVideoGenModelById(id);
      return (
        option !== undefined &&
        !isLegacyModel(option) &&
        isUncensoredContent(option.content)
      );
    })
    .toSorted((a, b) => Number(allowsExplicit(b)) - Number(allowsExplicit(a)));
}

/** Ids of the current video models in an instance's media facts. */
export function liveVideoIds(facts: readonly MediaModelFacts[]): string[] {
  return facts.flatMap((fact) =>
    fact.type === "video" && !fact.isLegacy ? [fact.modelId] : [],
  );
}

/** Lowest charged rate per second across the model's resolutions. */
function lowestRate(option: VideoGenModelOption): number {
  const rates = Object.values(option.pricingByResolution ?? {}).filter(
    (rate) => rate !== undefined,
  );
  return routeRetailCredits(
    option,
    rates.length > 0 ? Math.min(...rates) : option.creditCostPerSecond,
  );
}

/**
 * Joins the sentences that still name a live model. An empty block becomes one
 * marked sentence, so `modelSentences` cuts it and keeps the text around it.
 */
function block(sentences: readonly string[]): string {
  const kept = sentences.map(modelSentences).filter((text) => text.length > 0);
  return kept.length > 0 ? kept.join(" ") : `${UNAVAILABLE_MODEL}.`;
}

/**
 * Interpolation values for copy about uncensored video.
 * @param live Model ids this instance serves; omit for the whole catalog
 *   (static copy such as page titles and search snippets).
 */
export function videoCopyParams(
  locale: CountryLanguage,
  live?: readonly string[],
): Record<string, string | number> {
  const { t } = scopedTranslation.scopedT(locale);
  const option = (id: VideoGenModelId): VideoGenModelOption | undefined =>
    live === undefined || live.includes(id)
      ? getVideoGenModelById(id)
      : undefined;
  const list = (ids: readonly VideoGenModelId[]): string =>
    modelListFact(ids.map(option), locale);

  const uncensored = listUncensoredVideoIds();
  const uncensoredVideos = list(uncensored);
  const explicitVideos = list(uncensored.filter(allowsExplicit));
  const softenedVideos = list(uncensored.filter((id) => !allowsExplicit(id)));
  const explicitVideosLine = block([t("explicit", { names: explicitVideos })]);

  const refusals = Object.values(VideoGenModelId).flatMap((id) => {
    const model = option(id);
    const refusal = videoGenModelCapabilities(id)?.billedRefusal;
    return model && !isLegacyModel(model) && refusal
      ? [{ id, provider: refusal.provider }]
      : [];
  });

  const name = (id: VideoGenModelId): string | number =>
    modelFact(option(id), (model) => model.name);
  const wan30Uncensored = name(VideoGenModelId.WAN_3_0_UNCENSORED);
  const wan30 = videoGenModelDefinitions[VideoGenModelId.WAN_3_0].name;
  const wanSpecs = WAN_UNCENSORED_IDS.map((id) => {
    const model = option(id);
    return model === undefined
      ? UNAVAILABLE_MODEL
      : t("spec", {
          name: model.name,
          seconds: resolveVideoClipSeconds(model, Number.MAX_SAFE_INTEGER),
          resolution: model.supportedResolutions?.at(-1) ?? UNAVAILABLE_MODEL,
          price: formatMoney(lowestRate(model), locale),
        });
  });

  return {
    kling: name(VideoGenModelId.KLING_3_0_T2V),
    seedance25: name(VideoGenModelId.SEEDANCE_2_5),
    veo: name(VideoGenModelId.VEO_3_1),
    uncensoredVideos,
    explicitVideos,
    softenedVideos,
    explicitVideosLine,
    videoTiers: block([
      explicitVideosLine,
      t("softened", { names: softenedVideos }),
      ...(uncensoredVideos === UNAVAILABLE_MODEL ? [] : [t("consent")]),
    ]),
    videoRefusals: block([
      t("refusals", {
        names: list(refusals.map(({ id }) => id)),
        provider: refusals[0]?.provider ?? UNAVAILABLE_MODEL,
      }),
    ]),
    wan30,
    wan30Uncensored,
    wanProvider: modelFact(
      option(VideoGenModelId.WAN_3_0_UNCENSORED),
      (model) => apiProviderDisplayNames[model.apiProvider],
    ),
    wanAnswer: block([t("wanAnswer", { wan30, wan30Uncensored })]),
    wanSpecs: block([
      ...wanSpecs,
      t("startImage", {
        names: list(WAN_UNCENSORED_IDS.filter(videoGenModelRequiresImage)),
      }),
    ]),
    chatSettings: t("chatSettings"),
    chatLength: t("chatLength", { seconds: DEFAULT_VIDEO_DURATION_SECONDS }),
  };
}

/** Label of a link that opens the video generator with `name` selected. */
export function createVideoLabel(
  name: string,
  locale: CountryLanguage,
): string {
  return scopedTranslation.scopedT(locale).t("create", { name });
}
