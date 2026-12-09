/**
 * Folder Client Repository
 * Mirrors FolderRepository (repository.ts) for Incognito folders, which live
 * in browser storage only and must never reach the server.
 */

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { ChatFolder } from "../../../db";
import {
  deleteFolder,
  getFoldersForRoot,
  getIncognitoFolder,
  updateIncognitoFolder,
} from "../../../incognito/storage";
import type { FolderDeleteResponseOutput } from "./definition";
import { scopedTranslation } from "./i18n";
import type {
  FolderUpdateRequestOutput,
  FolderUpdateResponseOutput,
} from "./update/definition";

/**
 * True when the folder exists in this browser's Incognito storage.
 * Drives `useClientRoute` of the folder update/rename/move/delete endpoints,
 * whose URLs carry only the folder id.
 */
export async function isIncognitoFolderId(
  folderId: string,
  logger: EndpointLogger,
): Promise<boolean> {
  return (await getIncognitoFolder(folderId, logger)) !== null;
}

export class FolderRepositoryClient {
  /**
   * Update folder (mirrors server updateFolder): name, icon, color, parent,
   * order, pin and expanded state. Role columns do not apply to a folder only
   * this browser can see.
   */
  static async updateFolder(
    data: FolderUpdateRequestOutput & { id: string },
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<FolderUpdateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const existing = await getIncognitoFolder(data.id, logger);
      if (!existing) {
        return fail({
          message: t("get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      if (data.parentId) {
        const siblings = await getFoldersForRoot(existing.rootFolderId, logger);
        const parent = siblings.find((f) => f.id === data.parentId);
        if (!parent) {
          return fail({
            message: t("get.errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        // A folder cannot move into itself or one of its own subfolders
        let cursor: string | null = parent.id;
        while (cursor !== null) {
          if (cursor === existing.id) {
            return fail({
              message: t("get.errors.forbidden.title"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }
          cursor = siblings.find((f) => f.id === cursor)?.parentId ?? null;
        }
      }

      const updates: Partial<ChatFolder> = {
        ...(data.name !== undefined && { name: data.name }),
        ...(data.icon !== undefined && { icon: data.icon }),
        ...(data.color !== undefined && { color: data.color }),
        ...(data.parentId !== undefined && { parentId: data.parentId }),
        ...(data.expanded !== undefined && { expanded: data.expanded }),
        ...(data.sortOrder !== undefined && { sortOrder: data.sortOrder }),
        ...(data.pinned !== undefined && { pinned: data.pinned }),
      };
      const updated = await updateIncognitoFolder(data.id, updates, logger);
      if (!updated) {
        return fail({
          message: t("get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      logger.debug("Client: updated incognito folder", { folderId: data.id });

      return success({
        folderId: updated.id,
        updatedAt: updated.updatedAt,
      });
    } catch (error) {
      logger.error("Failed to update incognito folder", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Delete folder (mirrors server deleteFolder): the folder, its nested
   * subfolders and every thread inside them.
   */
  static async deleteFolder(
    data: { id: string },
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<FolderDeleteResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const existing = await getIncognitoFolder(data.id, logger);
      if (!existing) {
        return fail({
          message: t("delete.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const deletedIds = await deleteFolder(data.id, logger);

      logger.debug("Client: deleted incognito folder", {
        folderId: data.id,
        deletedFolders: deletedIds.length,
      });

      return success({
        name: existing.name,
        updatedAt: new Date(),
      });
    } catch (error) {
      logger.error("Failed to delete incognito folder", parseError(error));
      return fail({
        message: t("delete.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
