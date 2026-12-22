import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";

import { cortexNodes } from "../db";
import { CortexNodeType, type CortexProtectionModeValue } from "../enum";
import {
  ensureParentDirs,
  getNode,
  isValidPath,
  isWritablePath,
  normalizePath,
  normalizeToCanonicalPath,
} from "../repository";
import { getAllTemplates } from "../seeds/templates";
import type { CortexProtectResponseOutput } from "./definition";
import type { CortexProtectT } from "./i18n";

export class CortexProtectRepository {
  static async setProtection({
    userId,
    locale,
    path: rawPath,
    protectionMode,
    platform,
    logger,
    t,
  }: {
    userId: string;
    locale: CountryLanguage;
    path: string;
    protectionMode: CortexProtectionModeValue;
    platform: Platform;
    logger: EndpointLogger;
    t: CortexProtectT;
  }): Promise<ResponseType<CortexProtectResponseOutput>> {
    // AI models must never modify protection settings themselves.
    if (platform === Platform.AI) {
      logger.warn("[CortexProtect] AI caller attempted to modify protection", {
        path: rawPath,
        protectionMode,
      });
      const refusal = withRouteFailureSource(
        fail({
          message: t("post.errors.aiForbidden"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        }),
        "handler-result",
        "cortex-protect-ai-forbidden",
      );
      markHttpRefusalReported(refusal);
      return refusal;
    }

    const path = normalizeToCanonicalPath(normalizePath(rawPath), locale);
    if (!isValidPath(path) || path === "/" || !isWritablePath(path, locale)) {
      return withRouteFailureSource(
        fail({
          message: t("post.errors.invalidPath"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        }),
        "handler-result",
        "cortex-protect-invalid-path",
      );
    }

    try {
      const existing = await getNode(userId, path);
      if (existing) {
        await db
          .update(cortexNodes)
          .set({
            protectionMode,
            updatedAt: new Date(),
          })
          .where(
            and(
              eq(cortexNodes.id, existing.id),
              eq(cortexNodes.userId, userId),
            ),
          );

        return success({
          responsePath: path,
          responseProtectionMode: protectionMode,
        });
      }

      // If this is a virtual template file or an existing scaffold directory
      // not yet materialized in cortex_nodes, materialize it so protection persists.
      await ensureParentDirs(userId, path);
      const templateContent =
        getAllTemplates(locale).find((item) => item.path === path)?.content ??
        null;
      const isFile = templateContent !== null || /\.[a-z0-9]+$/i.test(path);
      const now = new Date();

      await db
        .insert(cortexNodes)
        .values({
          userId,
          path,
          nodeType: isFile ? CortexNodeType.FILE : CortexNodeType.DIR,
          content: isFile ? (templateContent ?? "") : null,
          size: isFile ? Buffer.byteLength(templateContent ?? "", "utf8") : 0,
          protectionMode,
          isDeleted: false,
          createdAt: now,
          updatedAt: now,
        })
        .onConflictDoUpdate({
          target: [cortexNodes.userId, cortexNodes.path],
          set: {
            protectionMode,
            isDeleted: false,
            updatedAt: now,
          },
        });

      return success({
        responsePath: path,
        responseProtectionMode: protectionMode,
      });
    } catch (error) {
      logger.error(
        "Failed to update Cortex protection mode",
        parseError(error),
      );
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
