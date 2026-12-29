import type { WidgetData } from "next-vibe/core/utils/json";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { z } from "zod";

import type { AgentEnvAvailability } from "../../availability/env-availability";
import { isModelOptionImageBased } from "../../models/models";
import {
  ContentLevel,
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
} from "../../skills/enum";
import definition, {
  type ImageGenerationPostRequestOutput,
} from "./definition";
import { ImageQuality, ImageSize } from "./enum";
import {
  filterImageGenModels,
  getImageGenModelById,
  ImageGenModelId,
} from "./models";
import { getImagePromptLimit } from "./prompt-limits";

export const imageRefusalResultSchema = z.object({
  modelUsed: z.enum(ImageGenModelId).optional(),
  refusal: z.object({
    kind: z.enum(["contentPolicy", "reference"]),
    message: z.string(),
  }),
});

export type ImageRefusalResult = z.output<typeof imageRefusalResultSchema>;

export function getImageRefusalRetry(
  args: WidgetData | undefined,
  result: ImageRefusalResult,
  user: JwtPayloadType,
  availability: AgentEnvAvailability,
): ImageGenerationPostRequestOutput | undefined {
  const request = definition.POST.requestSchema.safeParse(args);
  if (!request.success || result.refusal.kind !== "contentPolicy") {
    return undefined;
  }
  const originalModel = result.modelUsed ?? request.data.model;
  if (
    !originalModel ||
    getImageGenModelById(originalModel)?.content === ContentLevel.UNCENSORED
  ) {
    return undefined;
  }

  const { prompt, inputMediaUrl, size, quality, aspectRatio } = request.data;
  const hasReference = Boolean(inputMediaUrl);
  const model = filterImageGenModels(
    {
      selectionType: ModelSelectionType.FILTERS,
      contentRange: {
        min: ContentLevel.UNCENSORED,
        max: ContentLevel.UNCENSORED,
      },
      sortBy: ModelSortField.INTELLIGENCE,
      sortDirection: ModelSortDirection.DESC,
      sortBy2: ModelSortField.PRICE,
      sortDirection2: ModelSortDirection.ASC,
    },
    user,
    availability,
  ).find(
    (candidate) =>
      (!hasReference || candidate.inputs.includes("image")) &&
      prompt.length <= getImagePromptLimit(candidate.id, hasReference),
  );
  if (!model) {
    return undefined;
  }

  const sizes = isModelOptionImageBased(model)
    ? model.supportedSizes
    : undefined;
  const qualities = isModelOptionImageBased(model)
    ? model.supportedQualities
    : undefined;

  return {
    prompt,
    model: model.id,
    inputMediaUrl,
    aspectRatio,
    size: sizes?.includes(size)
      ? size
      : (Object.values(ImageSize).find((option) => sizes?.includes(option)) ??
        size),
    quality: qualities?.includes(quality)
      ? quality
      : (Object.values(ImageQuality).find((option) =>
          qualities?.includes(option),
        ) ?? quality),
  };
}
