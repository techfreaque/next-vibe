/**
 * Which other models Thea can offer beside the set one before she spends
 * credits. All of it comes from the catalog.
 */

import { type ImageGenModelOption } from "../../../media/image-generation/models";
import type { MusicGenModelOption } from "../../../media/music-generation/models";
import {
  clipSizes,
  isRetiredVideoModel,
  longestClip,
  type VideoGenModelOption,
  videoGenModelRequiresImage,
} from "../../../media/video-generation/models";
import {
  getModelPrice,
  isLegacyModel,
  type ModelOptionBase,
} from "../../../models/models";
import { IntelligenceLevelDB } from "../../../skills/enum";

export type MediaWish =
  | "cheaper"
  | "better"
  | "fromText"
  | "withSound"
  | "longer";

export interface MediaChoice<TModel> {
  model: TModel;
  wishes: MediaWish[];
}

/**
 * At most one model per wish. "better" and the special wishes keep the content
 * level of the set model where one exists, so that an uncensored wish does not
 * land on a model that refuses it.
 */
function choices<TModel extends ModelOptionBase>(
  set: TModel,
  usable: readonly TModel[],
  priceOf: (model: TModel) => number,
  special: [MediaWish, (model: TModel) => boolean][],
): MediaChoice<TModel>[] {
  const others = usable
    .filter(
      (model) =>
        model.id !== set.id &&
        model.adminOnly !== true &&
        !isLegacyModel(model),
    )
    .toSorted((a, b) => priceOf(a) - priceOf(b));
  const sameContent = others.filter((model) => model.content === set.content);
  const rank = (model: TModel): number =>
    IntelligenceLevelDB.indexOf(model.intelligence);
  const better = (pool: TModel[]): TModel | undefined =>
    pool
      .filter((model) => rank(model) > rank(set))
      .toSorted((a, b) => rank(b) - rank(a) || priceOf(a) - priceOf(b))[0];
  const byWish: [MediaWish, TModel | undefined][] = [
    ...special.map(([wish, fits]): [MediaWish, TModel | undefined] => [
      wish,
      sameContent.find(fits),
    ]),
    ["cheaper", others.find((model) => priceOf(model) < priceOf(set))],
    ["better", better(sameContent) ?? better(others)],
  ];
  const result: MediaChoice<TModel>[] = [];
  for (const [wish, model] of byWish) {
    const known = result.find((entry) => entry.model.id === model?.id);
    if (known) {
      known.wishes.push(wish);
    } else if (model) {
      result.push({ model, wishes: [wish] });
    }
  }
  return result;
}

export function imageChoices(
  set: ImageGenModelOption,
  available: readonly ImageGenModelOption[],
): MediaChoice<ImageGenModelOption>[] {
  return choices(
    set,
    available.filter((model) => model.inputs.includes("text")),
    getModelPrice,
    [],
  );
}

export function musicChoices(
  set: MusicGenModelOption,
  available: readonly MusicGenModelOption[],
): MediaChoice<MusicGenModelOption>[] {
  return choices(
    set,
    available.filter((model) => model.inputs.includes("text")),
    getModelPrice,
    [],
  );
}

export function videoChoices(
  set: VideoGenModelOption,
  available: readonly VideoGenModelOption[],
): MediaChoice<VideoGenModelOption>[] {
  const special: [MediaWish, (model: VideoGenModelOption) => boolean][] = [];
  if (videoGenModelRequiresImage(set.id)) {
    special.push(["fromText", (): boolean => true]);
  }
  if (set.generateAudio !== true) {
    special.push([
      "withSound",
      (model): boolean => model.generateAudio === true,
    ]);
  }
  special.push([
    "longer",
    (model): boolean => longestClip(model) > longestClip(set),
  ]);
  return choices(
    set,
    available.filter(
      (model) =>
        !isRetiredVideoModel(model.id) &&
        !videoGenModelRequiresImage(model.id) &&
        // These change a finished video: a text alone gives them nothing to do.
        !model.inputs.includes("video") &&
        !model.inputs.includes("audio"),
    ),
    (model) => clipSizes(model)[0]?.credits ?? 0,
    special,
  );
}
