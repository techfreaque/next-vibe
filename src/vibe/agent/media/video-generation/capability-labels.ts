/**
 * Localized capability text for a video model, shared by the generate_video
 * widget and the Studio model picker. Built from the route config through
 * videoGenModelCapabilities, the same source as the AI tool schema.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { ContentLevel } from "../../skills/enum";
import { scopedTranslation } from "./i18n";
import {
  type VideoFrameNeeds,
  type VideoGenModelCapabilities,
  videoGenModelCapabilities,
  type VideoGenModelId,
} from "./models";

/** Short labels: input modes, max clip length, resolutions, filtering level. */
export function videoCapabilityLabels(
  caps: VideoGenModelCapabilities,
  locale: CountryLanguage,
  options: { content?: boolean } = {},
): string[] {
  const { t } = scopedTranslation.scopedT(locale);
  const labels: string[] = [];
  if (caps.requiresImage) {
    labels.push(t("post.capabilities.startFrameRequired"));
  } else if (caps.acceptsEndFrame) {
    labels.push(t("post.capabilities.startEndFrame"));
  } else if (caps.acceptsStartFrame) {
    labels.push(t("post.capabilities.startFrame"));
  } else if (!caps.editsVideo && !caps.acceptsAudio) {
    labels.push(t("post.capabilities.textOnly"));
  }
  if (caps.acceptsGuideImages) {
    labels.push(t("post.capabilities.guideImages"));
  }
  if (caps.editsVideo) {
    labels.push(t("post.capabilities.sourceVideo"));
  }
  if (caps.acceptsAudio) {
    labels.push(t("post.capabilities.audio"));
  }
  if (caps.maxSeconds !== null) {
    labels.push(
      t("post.capabilities.maxSeconds", { seconds: String(caps.maxSeconds) }),
    );
  }
  if (caps.resolutions.length > 0) {
    labels.push(caps.resolutions.join(" / "));
  }
  if (options.content) {
    labels.push(
      caps.content === ContentLevel.UNCENSORED
        ? t("post.capabilities.uncensored")
        : caps.content === ContentLevel.OPEN
          ? t("post.capabilities.open")
          : t("post.capabilities.mainstream"),
    );
  }
  return labels;
}

/** One line for a picker row, or undefined for an unknown model. */
export function videoCapabilityNote(
  modelId: VideoGenModelId,
  locale: CountryLanguage,
): string | undefined {
  const caps = videoGenModelCapabilities(modelId);
  return caps ? videoCapabilityLabels(caps, locale).join(" · ") : undefined;
}

/**
 * Why the attached frames cannot go to this model, or null when they can.
 * The generator rejects the same combination before any charge.
 */
export function videoFramesConflict(
  caps: VideoGenModelCapabilities,
  needs: VideoFrameNeeds,
  locale: CountryLanguage,
): string | null {
  const { t } = scopedTranslation.scopedT(locale);
  if (needs.image && !caps.acceptsStartFrame) {
    return t("post.capabilities.textOnlyWithImage", { model: caps.name });
  }
  if (needs.lastFrame && !caps.acceptsEndFrame) {
    return t("post.capabilities.noEndFrameWithImage", { model: caps.name });
  }
  return null;
}
