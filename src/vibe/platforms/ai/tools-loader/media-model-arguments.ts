import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import { z } from "zod";

import { getEnvAvailability } from "../../../agent/availability/env-availability";
import { IMAGE_GEN_ALIAS } from "../../../agent/media/image-generation/constants";
import { scopedTranslation as imageGenTranslation } from "../../../agent/media/image-generation/i18n";
import {
  filterImageGenModels,
  getBestImageGenModel,
  getImageGenModelById,
  getImageGenRoutes,
  IMAGE_ASPECT_RATIO_CHOICES,
  imageGenModelDefinitions,
  ImageGenModelId,
  imageGenModelsAcceptingReference,
} from "../../../agent/media/image-generation/models";
import { getImagePromptLimit } from "../../../agent/media/image-generation/prompt-limits";
import { imageReferenceRefusal } from "../../../agent/media/image-generation/reference-refusal";
import { MUSIC_GEN_ALIAS } from "../../../agent/media/music-generation/constants";
import { musicGenModelDefinitions } from "../../../agent/media/music-generation/models";
import { TEXT_TO_SPEECH_ALIAS } from "../../../agent/media/text-to-speech/constants";
import { ttsModelDefinitions } from "../../../agent/media/text-to-speech/models";
import { VIDEO_GEN_ALIAS } from "../../../agent/media/video-generation/constants";
import { scopedTranslation as videoGenTranslation } from "../../../agent/media/video-generation/i18n";
import {
  getVideoGenModelById,
  getVideoGenRoutes,
  isRetiredVideoModel,
  videoFrameNeeds,
  videoGenModelDefinitions,
  VideoGenModelId,
  videoGenModelRequiresImage,
} from "../../../agent/media/video-generation/models";
import {
  formatPromptChars,
  shorterPromptHint,
} from "../../../agent/models/limits/prompt-limits";
import {
  isModelOptionImageBased,
  type ModelDefinition,
} from "../../../agent/models/models";
import { ModelSelectionType } from "../../../agent/skills/enum";
import { defaultLocale } from "../../../core/i18n/core/config";
import type { ServerDefaultContext } from "../../../core/route/server-default";
import type { WidgetData } from "../../../core/utils/json";
import { closestNames } from "../../../execute-tool/repository/closest-names";

export function explicitImageModelId(
  requestedModel: WidgetData,
  context?: ToolExecutionContext,
): ImageGenModelId | undefined {
  const selection = context?.resolvedMediaSelections?.imageGenModelSelection;
  const manualModel =
    selection?.selectionType === ModelSelectionType.MANUAL
      ? selection.manualModelId
      : undefined;
  return z.enum(ImageGenModelId).safeParse(requestedModel ?? manualModel).data;
}

const MODEL_FIELDS: Readonly<
  Record<
    string,
    {
      field: "model" | "voiceId";
      models: Readonly<
        Record<string, Pick<ModelDefinition, "name" | "providers">>
      >;
    }
  >
> = {
  [IMAGE_GEN_ALIAS]: { field: "model", models: imageGenModelDefinitions },
  [VIDEO_GEN_ALIAS]: { field: "model", models: videoGenModelDefinitions },
  [MUSIC_GEN_ALIAS]: { field: "model", models: musicGenModelDefinitions },
  [TEXT_TO_SPEECH_ALIAS]: { field: "voiceId", models: ttsModelDefinitions },
};

/**
 * A model named as people or its provider write it ("Qwen Edit Uncensored")
 * becomes its id, when exactly one model of the catalog has that name (prod
 * PrQTqw83). It stays the requested model: every later check sees the id.
 */
export function withMediaModelId(
  toolName: string,
  input: WidgetData,
): WidgetData {
  const target = Object.hasOwn(MODEL_FIELDS, toolName)
    ? MODEL_FIELDS[toolName]
    : undefined;
  if (
    !target ||
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    input instanceof Date ||
    !Object.hasOwn(input, target.field)
  ) {
    return input;
  }
  const { field, models } = target;
  const model = input[field];
  if (typeof model !== "string" || Object.hasOwn(models, model)) {
    return input;
  }
  const wanted = model.trim().toLowerCase();
  const matches = Object.entries(models).filter(
    ([id, { name, providers }]) =>
      id.toLowerCase() === wanted ||
      name.toLowerCase() === wanted ||
      providers.some((route) => route.providerModel.toLowerCase() === wanted),
  );
  const id = matches.length === 1 ? matches[0]?.[0] : undefined;
  return id ? { ...input, [field]: id } : input;
}

const modelNameParts = (text: string): string[] =>
  text.toLowerCase().match(/[a-z]+|\d+/g) ?? [];

/**
 * An invented model id with every part the catalog does not know replaced by
 * "?" ("wan-3-?"): shows which real model it comes from, without its free text.
 */
function knownModelIdParts(value: string): string {
  const known = new Set(
    Object.values(MODEL_FIELDS).flatMap(({ models }) =>
      Object.entries(models).flatMap(([id, { name }]) => [
        ...modelNameParts(id),
        ...modelNameParts(name),
      ]),
    ),
  );
  return modelNameParts(value)
    .slice(0, 10)
    .map((part) => (known.has(part) ? part : "?"))
    .join("-");
}

/** Classify rejected model values without retaining model-authored text. */
export function describeMediaModelArgument(
  toolName: string,
  input: WidgetData,
): string | undefined {
  const target = Object.hasOwn(MODEL_FIELDS, toolName)
    ? MODEL_FIELDS[toolName]
    : undefined;
  if (
    !target ||
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    input instanceof Date
  ) {
    return undefined;
  }
  const { field, models } = target;
  const value = Object.hasOwn(input, field) ? input[field] : undefined;
  if (value === undefined) {
    return "omitted";
  }
  if (typeof value !== "string") {
    return "non-string";
  }
  if (Object.hasOwn(models, value)) {
    return `${toolName === IMAGE_GEN_ALIAS && textOnlyImageModel(value) ? "text-only-id" : "catalog-id"}:${value}`;
  }
  const normalized = value.trim().toLowerCase();
  if (Object.hasOwn(models, normalized)) {
    return "catalog-id-case-or-space";
  }
  const definitions = Object.values(models);
  if (definitions.some((model) => model.name.toLowerCase() === normalized)) {
    return "display-name";
  }
  if (
    definitions.some((model) =>
      model.providers.some(
        (route) => route.providerModel.toLowerCase() === normalized,
      ),
    )
  ) {
    return "provider-id";
  }
  const otherTool = Object.entries(MODEL_FIELDS).find(([, other]) =>
    Object.hasOwn(other.models, normalized),
  )?.[0];
  return otherTool
    ? `id-of-${otherTool}:${normalized}`
    : `unknown-id:${knownModelIdParts(normalized)}`;
}

/**
 * Image models that refuse a reference, named up front: on prod 2026-12-20 to
 * 12-26 five chat models picked chroma, z-image-base or lustify-v8 for an edit
 * and learned the limit from the refusal (7WBoqfJX, pX4qwO0C, doF60WGK).
 */
export function textOnlyImageModelIds(
  unavailableModelIds: ReadonlySet<string>,
): string[] {
  return Object.values(ImageGenModelId).filter(
    (id) =>
      !unavailableModelIds.has(id) && textOnlyImageModel(id) !== undefined,
  );
}

/** Video models that cannot start from text alone (prod e-pqvneV, 42 calls). */
export function imageOnlyVideoModelIds(
  unavailableModelIds: ReadonlySet<string>,
): string[] {
  return Object.values(VideoGenModelId).filter(
    (id) =>
      !unavailableModelIds.has(id) &&
      !isRetiredVideoModel(id) &&
      videoGenModelRequiresImage(id),
  );
}

/** A known image model whose routes only take a text prompt. */
export function textOnlyImageModel(
  requestedModel: WidgetData,
  context?: ToolExecutionContext,
): ImageGenModelId | undefined {
  const model = explicitImageModelId(requestedModel, context);
  if (!model) {
    return undefined;
  }
  const routes = getImageGenRoutes(model);
  // A viable alternate or a model handled by the headless runner keeps its
  // existing route-specific validation.
  if (
    routes.length === 0 ||
    routes.some(
      (route) =>
        !isModelOptionImageBased(route) || route.inputs.includes("image"),
    )
  ) {
    return undefined;
  }
  return model;
}

/** Check the same configured or explicit image model in both tool forms. */
export async function imageModelIssues(
  input: WidgetData,
  context?: Pick<
    ServerDefaultContext,
    "locale" | "toolExecutionContext" | "user"
  >,
): Promise<
  Array<{ field: "model" | "prompt" | "aspectRatio"; message: string }>
> {
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    input instanceof Date
  ) {
    return [];
  }
  const explicit = explicitImageModelId(
    input["model"],
    context?.toolExecutionContext,
  );
  const locale = context?.locale ?? defaultLocale;
  const { t } = imageGenTranslation.scopedT(locale);
  if (typeof input["model"] === "string" && !explicit) {
    const usable = context
      ? filterImageGenModels(null, context.user, await getEnvAvailability())
      : imageGenModelsAcceptingReference();
    const closest = closestNames(
      input["model"],
      usable
        .map(({ id }) => id)
        .filter((id) => !input["inputMediaUrl"] || !textOnlyImageModel(id)),
    );
    return [
      {
        field: "model",
        message: [
          t("post.errors.unknownModelId"),
          closest.length > 0 &&
            t("post.errors.closestModelIds", { ids: closest.join(", ") }),
        ]
          .filter(Boolean)
          .join(" "),
      },
    ];
  }
  const selection =
    context?.toolExecutionContext.resolvedMediaSelections
      ?.imageGenModelSelection;
  const id =
    explicit ??
    (context && selection?.selectionType === ModelSelectionType.FILTERS
      ? getBestImageGenModel(
          selection,
          context.user,
          await getEnvAvailability(),
        )?.id
      : undefined);
  const model = id ? getImageGenModelById(id) : undefined;
  if (!model) {
    return [];
  }
  const reference =
    typeof input["inputMediaUrl"] === "string" &&
    Boolean(input["inputMediaUrl"]);
  const issues: Array<{
    field: "model" | "prompt" | "aspectRatio";
    message: string;
  }> = [];
  const ratio = input["aspectRatio"];
  if (
    reference &&
    isModelOptionImageBased(model) &&
    model.editKeepsReferenceAspectRatio === true &&
    typeof ratio === "string" &&
    !IMAGE_ASPECT_RATIO_CHOICES.some((choice) => choice === ratio)
  ) {
    issues.push({
      field: "aspectRatio",
      message: t("post.aspectRatio.description"),
    });
  }
  if (reference && textOnlyImageModel(model.id)) {
    issues.push({
      field: "model",
      message: imageReferenceRefusal(
        model.id,
        context
          ? filterImageGenModels(null, context.user, await getEnvAvailability())
          : imageGenModelsAcceptingReference(),
        locale,
        t,
      ),
    });
  }
  const prompt = input["prompt"];
  const limit = getImagePromptLimit(model.id, reference);
  if (typeof prompt === "string" && prompt.length > limit) {
    issues.push({
      field: "prompt",
      message: [
        t("post.errors.promptTooLong", {
          model: model.name,
          limit: formatPromptChars(limit, locale),
          length: formatPromptChars(prompt.length, locale),
        }),
        shorterPromptHint(prompt, limit),
      ]
        .filter(Boolean)
        .join(" "),
    });
  }
  return issues;
}

export function explicitVideoModelId(
  model: WidgetData,
  context: ToolExecutionContext | undefined,
): VideoGenModelId | undefined {
  const selection = context?.resolvedMediaSelections?.videoGenModelSelection;
  const manual =
    selection?.selectionType === ModelSelectionType.MANUAL
      ? selection.manualModelId
      : undefined;
  return z.enum(VideoGenModelId).safeParse(model ?? manual).data;
}

export const VIDEO_MODEL_CHOICE_HINT =
  'Omit model unless the user requested a specific video model or the note on the media models set now names one for the wish. For a requested model, call models with modelType "video" and copy its exact id.';

export function videoModelIssues(
  input: WidgetData,
  context?: Pick<ServerDefaultContext, "locale" | "toolExecutionContext">,
): Array<{
  field: "frameReferences" | "model" | "resolution" | "resolutions";
  message: string;
}> {
  const issues: Array<{
    field: "frameReferences" | "resolution" | "resolutions";
    message: string;
  }> = [];
  if (
    !input ||
    typeof input !== "object" ||
    Array.isArray(input) ||
    input instanceof Date
  ) {
    return issues;
  }
  const requestedModel = input["model"];
  const modelId = explicitVideoModelId(
    requestedModel,
    context?.toolExecutionContext,
  );
  if (requestedModel !== undefined && (requestedModel === null || !modelId)) {
    // Models that get no id here end the turn in a text without the video
    // (uncensored-lm, prod 2026-12-31 cRlKLAMv).
    const closest =
      typeof requestedModel === "string"
        ? closestNames(
            requestedModel,
            Object.values(VideoGenModelId).filter(
              (id) => !isRetiredVideoModel(id),
            ),
          )
        : [];
    return [
      {
        field: "model",
        message: [
          VIDEO_MODEL_CHOICE_HINT,
          closest.length > 0 && `Closest ids: ${closest.join(", ")}.`,
        ]
          .filter(Boolean)
          .join(" "),
      },
    ];
  }
  const { t } = videoGenTranslation.scopedT(context?.locale ?? defaultLocale);
  if (modelId && isRetiredVideoModel(modelId)) {
    return [
      {
        field: "model",
        message: t("post.errors.modelDiscontinued", {
          model: videoGenModelDefinitions[modelId].name,
        }),
      },
    ];
  }
  if (Object.hasOwn(input, "resolutions")) {
    issues.push({
      field: "resolutions",
      message:
        "Remove resolutions. Video settings supply the default. If the user requests one specific output size, send it as a single string in resolution.",
    });
  }
  const model = modelId ? getVideoGenModelById(modelId) : undefined;
  if (!modelId || !model) {
    return issues;
  }
  const frames = input["frameReferences"];
  if (videoGenModelRequiresImage(modelId)) {
    const parsedFrames = z
      .array(
        z.object({
          url: z.string(),
          role: z.enum(["first", "last", "reference"]).optional(),
        }),
      )
      .safeParse(frames);
    // A final frame or an audio/video reference cannot seed an image-only
    // route. Let the input schema report malformed frame objects separately.
    if (
      frames === undefined ||
      (parsedFrames.success &&
        !videoFrameNeeds(
          parsedFrames.data.filter((frame) => frame.role !== "last"),
        ).image)
    ) {
      issues.push({
        field: "frameReferences",
        message:
          `${t("post.errors.imageRequiredForModel", { model: model.name })} ` +
          'Use the exact URL of a supplied image in frameReferences, with role "first". Without a picture, follow the note on the media models set now.',
      });
    }
  }
  const resolution = input["resolution"];
  if (typeof resolution === "string" && resolution.length > 0) {
    const routes = getVideoGenRoutes(modelId);
    // Let the repository check the chosen route when capabilities vary.
    // Reject only a resolution explicitly unsupported across the model.
    if (
      routes.length > 0 &&
      routes.every(
        ({ supportedResolutions }) =>
          supportedResolutions?.length &&
          !supportedResolutions.includes(resolution),
      )
    ) {
      const supported = [
        ...new Set(
          routes.flatMap(
            ({ supportedResolutions }) => supportedResolutions ?? [],
          ),
        ),
      ];
      issues.push({
        field: "resolution",
        message:
          `${t("post.errors.unsupportedResolution", {
            model: model.name,
            resolution,
            supported: supported.join(", "),
          })} ` +
          "Keep the requested model and frame references. If the user required this resolution, explain the model limit and ask before changing it. Otherwise omit resolution to use the model default.",
      });
    }
  }
  return issues;
}
