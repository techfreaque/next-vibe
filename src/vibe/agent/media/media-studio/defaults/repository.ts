/**
 * Saved Studio defaults: read, save, and the lookup the generation endpoints
 * use to fill fields a call leaves out.
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import {
  IMAGE_ASPECT_RATIO_CHOICES,
  ImageGenModelId,
} from "../../image-generation/models";
import { ASPECT_RATIO_AUTO } from "../../shared/aspect-ratio-presets";
import { VIDEO_ASPECT_RATIO_CHOICES } from "../../video-generation/aspect-ratio";
import { VideoGenModelId } from "../../video-generation/models";
import { type StudioSettings, toStudioSettings } from "../settings";
import {
  EMPTY_STUDIO_DEFAULTS,
  parseStudioImageDefaults,
  parseStudioVideoDefaults,
  type StudioDefaults,
} from "./apply";
import { studioDefaults } from "./db";
import type { StudioDefaultsSaveRequestOutput } from "./definition";
import type { StudioDefaultsT } from "./i18n";

function accountId(user: JwtPayloadType): string | undefined {
  return !user.isPublic && user.id ? user.id : undefined;
}

function toDefaults(
  row:
    | { image: StudioSettings | null; video: StudioSettings | null }
    | undefined,
): StudioDefaults {
  return row
    ? {
        image: parseStudioImageDefaults(row.image),
        video: parseStudioVideoDefaults(row.video),
      }
    : EMPTY_STUDIO_DEFAULTS;
}

/** The request fields that belong to the other tool. */
const FOREIGN_FIELDS = {
  image: ["duration", "resolution"],
  video: ["size", "quality"],
} as const;

export class StudioDefaultsRepository {
  /** Saved defaults of an account; empty for guests or when none are saved. */
  static async load(
    userId: string,
    logger: EndpointLogger,
  ): Promise<StudioDefaults> {
    try {
      const [row] = await db
        .select({ image: studioDefaults.image, video: studioDefaults.video })
        .from(studioDefaults)
        .where(eq(studioDefaults.userId, userId))
        .limit(1);
      return toDefaults(row);
    } catch (error) {
      // A failed lookup must never block a generation: run without defaults.
      logger.error("[StudioDefaults] Could not load saved defaults", {
        error: parseError(error).message,
      });
      return EMPTY_STUDIO_DEFAULTS;
    }
  }

  /** Defaults for a generation request (no endpoint logger at that stage). */
  static forUser(
    user: JwtPayloadType,
    locale: CountryLanguage,
  ): Promise<StudioDefaults> {
    const userId = accountId(user);
    return userId
      ? StudioDefaultsRepository.load(
          userId,
          createEndpointLogger(false, locale),
        )
      : Promise.resolve(EMPTY_STUDIO_DEFAULTS);
  }

  static async get(
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: StudioDefaultsT,
  ): Promise<ResponseType<StudioDefaults>> {
    const userId = accountId(user);
    if (!userId) {
      return fail({
        message: t("errors.unauthorized.description"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    return success(await StudioDefaultsRepository.load(userId, logger));
  }

  /** Replaces one tool's saved set; a field left out has no default. */
  static async save(
    data: StudioDefaultsSaveRequestOutput,
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: StudioDefaultsT,
  ): Promise<ResponseType<StudioDefaults>> {
    const userId = accountId(user);
    if (!userId) {
      return fail({
        message: t("errors.unauthorized.description"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const foreign = FOREIGN_FIELDS[data.kind].find(
      (field) => data[field] !== undefined,
    );
    if (foreign) {
      return fail({
        message: t("post.errors.wrongKind", {
          field: foreign,
          kind: data.kind,
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const modelKnown =
      data.model === undefined ||
      (data.kind === "image"
        ? z.enum(ImageGenModelId).safeParse(data.model).success
        : z.enum(VideoGenModelId).safeParse(data.model).success);
    if (!modelKnown) {
      return fail({
        message: t("post.errors.unknownModel", {
          model: data.model ?? "",
          kind: data.kind,
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const ratios =
      data.kind === "image"
        ? IMAGE_ASPECT_RATIO_CHOICES
        : VIDEO_ASPECT_RATIO_CHOICES;
    if (
      data.aspectRatio !== undefined &&
      !ratios.some((ratio) => ratio === data.aspectRatio)
    ) {
      return fail({
        message: t("post.errors.wrongKind", {
          field: data.aspectRatio,
          kind: data.kind,
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const aspectRatio =
      data.aspectRatio === ASPECT_RATIO_AUTO ? undefined : data.aspectRatio;
    const value = toStudioSettings(
      data.kind === "image"
        ? {
            model: data.model,
            aspectRatio,
            size: data.size,
            quality: data.quality,
          }
        : {
            model: data.model,
            aspectRatio,
            duration: data.duration,
            resolution: data.resolution,
          },
    );
    const stored = Object.keys(value).length > 0 ? value : null;
    try {
      const now = new Date();
      const [row] = await db
        .insert(studioDefaults)
        .values(
          data.kind === "image"
            ? { userId, image: stored }
            : { userId, video: stored },
        )
        .onConflictDoUpdate({
          target: studioDefaults.userId,
          set:
            data.kind === "image"
              ? { image: stored, updatedAt: now }
              : { video: stored, updatedAt: now },
        })
        .returning({
          image: studioDefaults.image,
          video: studioDefaults.video,
        });
      logger.debug("[StudioDefaults] Saved", {
        kind: data.kind,
        fields: Object.keys(value),
      });
      return success(toDefaults(row));
    } catch (error) {
      logger.error("[StudioDefaults] Could not save defaults", {
        kind: data.kind,
        error: parseError(error).message,
      });
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
