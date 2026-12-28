import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { z } from "zod";

import { formatMediaRefusalCredits } from "../models/media-refusal";
import {
  deduplicateCheapestPerModel,
  getModelPrice,
  isLegacyModel,
  isModelOptionImageBased,
} from "../models/models";
import { ImageQuality, ImageSize } from "./enum";
import type { ImageGenerationT } from "./i18n";
import { ImageGenModelId, type ImageGenModelOption } from "./models";
import { priceImageGeneration } from "./pricing";

export function imageReferenceRefusal(
  model: string,
  models: readonly ImageGenModelOption[],
  locale: CountryLanguage,
  t: ImageGenerationT,
): ReturnType<ImageGenerationT> {
  const refusedId = z.enum(ImageGenModelId).safeParse(model).data;
  // The admin catalog lists every supplier, but the edit call picks a model
  // ID. Quote its first available route, which is the one the call uses.
  const editors = deduplicateCheapestPerModel([...models], false).filter(
    (option) =>
      option.id !== refusedId &&
      option.inputs.includes("image") &&
      !isLegacyModel(option),
  );
  if (editors.length === 0) {
    return t("post.errors.noImageReferenceModel", { model });
  }

  return t("post.errors.modelNoReferenceImage", {
    model,
    models: editors
      .map((option) => {
        const credits = isModelOptionImageBased(option)
          ? priceImageGeneration(
              option,
              option.supportedSizes?.includes(ImageSize.SQUARE_1024)
                ? ImageSize.SQUARE_1024
                : (option.supportedSizes?.[0] ?? ImageSize.SQUARE_1024),
              option.supportedQualities?.includes(ImageQuality.STANDARD)
                ? ImageQuality.STANDARD
                : (option.supportedQualities?.[0] ?? ImageQuality.STANDARD),
              true,
            ).creditCost
          : getModelPrice(option);
        const price = isModelOptionImageBased(option)
          ? t("post.errors.referenceEditPrice", {
              credits: formatMediaRefusalCredits(credits, locale),
            })
          : t("post.errors.referenceEditEstimate", {
              credits: formatMediaRefusalCredits(credits, locale),
            });
        return `${option.name} (${option.id}, ${price})`;
      })
      .join(" · "),
  });
}
