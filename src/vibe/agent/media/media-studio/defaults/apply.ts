/**
 * Saved Studio defaults: what they hold, and how they fit one model.
 *
 * A default is a preference, never a requirement: whatever the chosen model
 * does not support (ratio, size, quality, length, resolution) is left out so
 * the model's own default applies, and nothing fails because of it.
 *
 * Client-safe: no server-only imports.
 */

import { z } from "zod";

import {
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
} from "../../../skills/enum";
import {
  ASPECT_RATIO_AUTO,
  IMAGE_ASPECT_RATIO_CHOICES,
  type ImageAspectRatio,
} from "../../image-generation/aspect-ratio";
import {
  ImageQuality,
  type ImageQualityValue,
  ImageSize,
  type ImageSizeValue,
} from "../../image-generation/enum";
import {
  getImageGenModelById,
  type ImageGenManualModelSelection,
  ImageGenModelId,
} from "../../image-generation/models";
import {
  VIDEO_ASPECT_RATIO_CHOICES,
  type VideoAspectRatio,
} from "../../video-generation/aspect-ratio";
import {
  getVideoGenModelById,
  resolveVideoGenRouteForFrames,
  VideoGenModelId,
  type VideoGenModelSelection,
} from "../../video-generation/models";
import type { StudioSettings } from "../settings";

/** Studio tools that keep saved defaults. */
export const STUDIO_DEFAULT_KINDS = ["image", "video"] as const;
export type StudioDefaultKind = (typeof STUDIO_DEFAULT_KINDS)[number];

export const studioImageDefaultsSchema = z.object({
  model: z.enum(ImageGenModelId).optional(),
  aspectRatio: z.enum(IMAGE_ASPECT_RATIO_CHOICES).optional(),
  size: z.enum(ImageSize).optional(),
  quality: z.enum(ImageQuality).optional(),
});
export type StudioImageDefaults = z.infer<typeof studioImageDefaultsSchema>;

export const studioVideoDefaultsSchema = z.object({
  model: z.enum(VideoGenModelId).optional(),
  aspectRatio: z.enum(VIDEO_ASPECT_RATIO_CHOICES).optional(),
  duration: z.number().int().min(1).max(120).optional(),
  resolution: z.string().min(1).max(32).optional(),
});
export type StudioVideoDefaults = z.infer<typeof studioVideoDefaultsSchema>;

export interface StudioDefaults {
  image: StudioImageDefaults;
  video: StudioVideoDefaults;
}

export const EMPTY_STUDIO_DEFAULTS: StudioDefaults = { image: {}, video: {} };

/**
 * Field by field, so one stale value (a model retired from the catalog)
 * drops alone instead of the whole saved set.
 */
function pickValid(
  shape: Record<string, z.ZodType>,
  raw: StudioSettings | null | undefined,
): StudioSettings {
  const valid: StudioSettings = {};
  if (!raw) {
    return valid;
  }
  for (const [key, field] of Object.entries(shape)) {
    const value = Object.hasOwn(raw, key) ? raw[key] : undefined;
    if (
      value !== undefined &&
      value !== null &&
      field.safeParse(value).success
    ) {
      valid[key] = value;
    }
  }
  return valid;
}

/** Stored values to defaults: unknown or retired values are dropped. */
export function parseStudioImageDefaults(
  raw: StudioSettings | null | undefined,
): StudioImageDefaults {
  const parsed = studioImageDefaultsSchema.safeParse(
    pickValid(studioImageDefaultsSchema.shape, raw),
  );
  const defaults = parsed.success ? parsed.data : {};
  // "auto" is the same as no saved ratio.
  return defaults.aspectRatio === ASPECT_RATIO_AUTO
    ? { ...defaults, aspectRatio: undefined }
    : defaults;
}

export function parseStudioVideoDefaults(
  raw: StudioSettings | null | undefined,
): StudioVideoDefaults {
  const parsed = studioVideoDefaultsSchema.safeParse(
    pickValid(studioVideoDefaultsSchema.shape, raw),
  );
  const defaults = parsed.success ? parsed.data : {};
  return defaults.aspectRatio === ASPECT_RATIO_AUTO
    ? { ...defaults, aspectRatio: undefined }
    : defaults;
}

/** What an image route can take; every list empty or missing = anything. */
export interface ImageRouteSupport {
  supportedAspectRatios?: readonly string[];
  supportedSizes?: readonly string[];
  supportedQualities?: readonly string[];
  /** Edit models that keep the source image's shape never get a ratio. */
  editKeepsReferenceAspectRatio?: boolean;
}

/** What a video route can take; every list empty or missing = anything. */
export interface VideoRouteSupport {
  supportedAspectRatios?: readonly string[];
  supportedDurations?: readonly string[];
  supportedResolutions?: readonly string[];
}

/**
 * Limits of an image model. Only fixed-price routes declare them; token-priced
 * models (chat models that draw) take any ratio as a prompt hint.
 */
export function imageRouteSupport(
  model: ImageGenModelId | undefined,
): ImageRouteSupport | undefined {
  const route = model ? getImageGenModelById(model) : undefined;
  return route?.creditCostPerImage !== undefined ? route : undefined;
}

/**
 * Limits of a video model; a first frame moves it to a route of the same
 * model that takes one (never to another model).
 */
export function videoRouteSupport(
  model: VideoGenModelId | undefined,
  hasFirstFrame: boolean,
): VideoRouteSupport | undefined {
  const route = model ? getVideoGenModelById(model) : undefined;
  return route && hasFirstFrame
    ? (resolveVideoGenRouteForFrames(route, {
        image: true,
        lastFrame: false,
      }) ?? undefined)
    : route;
}

function fits(
  value: string,
  supported: readonly string[] | undefined,
): boolean {
  return !supported || supported.length === 0 || supported.includes(value);
}

/** The saved image format that this route supports; the rest is left out. */
export function fitImageDefaults(
  defaults: StudioImageDefaults,
  route: ImageRouteSupport | undefined,
  hasReference: boolean,
): {
  aspectRatio?: ImageAspectRatio;
  size?: typeof ImageSizeValue;
  quality?: typeof ImageQualityValue;
} {
  const ratio =
    defaults.aspectRatio === ASPECT_RATIO_AUTO
      ? undefined
      : defaults.aspectRatio;
  const keepsShape = hasReference && route?.editKeepsReferenceAspectRatio;
  return {
    aspectRatio:
      ratio && !keepsShape && fits(ratio, route?.supportedAspectRatios)
        ? ratio
        : undefined,
    // Size and quality only reach models that list them; others ignore or
    // reject both.
    size:
      defaults.size && route?.supportedSizes?.includes(defaults.size)
        ? defaults.size
        : undefined,
    quality:
      defaults.quality && route?.supportedQualities?.includes(defaults.quality)
        ? defaults.quality
        : undefined,
  };
}

/** The saved video format that this route supports; the rest is left out. */
export function fitVideoDefaults(
  defaults: StudioVideoDefaults,
  route: VideoRouteSupport | undefined,
): { aspectRatio?: VideoAspectRatio; duration?: number; resolution?: string } {
  const ratio =
    defaults.aspectRatio === ASPECT_RATIO_AUTO
      ? undefined
      : defaults.aspectRatio;
  const resolutions = route?.supportedResolutions ?? [];
  return {
    aspectRatio:
      ratio && fits(ratio, route?.supportedAspectRatios) ? ratio : undefined,
    duration:
      defaults.duration !== undefined &&
      fits(String(defaults.duration), route?.supportedDurations)
        ? defaults.duration
        : undefined,
    // A route without a resolution list takes none: never send one.
    resolution:
      defaults.resolution && resolutions.includes(defaults.resolution)
        ? defaults.resolution
        : undefined,
  };
}

/** A saved default model as a model selection (falls back by quality, then price). */
export function studioImageModelSelection(
  model: StudioImageDefaults["model"],
): ImageGenManualModelSelection | undefined {
  return model
    ? {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: model,
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
        sortBy2: ModelSortField.PRICE,
        sortDirection2: ModelSortDirection.ASC,
      }
    : undefined;
}

export function studioVideoModelSelection(
  model: StudioVideoDefaults["model"],
): VideoGenModelSelection | undefined {
  return model
    ? {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: model,
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
        sortBy2: ModelSortField.PRICE,
        sortDirection2: ModelSortDirection.ASC,
      }
    : undefined;
}

/** Where the model of a media slot comes from, closest to the use first. */
export type MediaModelSource =
  | "favorite"
  | "ownSkill"
  | "studio"
  | "skill"
  | "system";

/**
 * The model a favorite without its own pick inherits. What the account chose
 * itself beats what others chose: the pick in its own skill, then its saved
 * Studio default, then the pick of a built-in or shared skill, then ours.
 * One order for the server and for the forms that show the inherited model.
 */
export function inheritedMediaModel<T>(picks: {
  skill: T | null | undefined;
  /** The active skill belongs to this account. */
  skillIsOwn: boolean;
  studio?: T | undefined;
  system: T;
}): { selection: T; source: Exclude<MediaModelSource, "favorite"> } {
  if (picks.skill && picks.skillIsOwn) {
    return { selection: picks.skill, source: "ownSkill" };
  }
  if (picks.studio) {
    return { selection: picks.studio, source: "studio" };
  }
  if (picks.skill) {
    return { selection: picks.skill, source: "skill" };
  }
  return { selection: picks.system, source: "system" };
}
