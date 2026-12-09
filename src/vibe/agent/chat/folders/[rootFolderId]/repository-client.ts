/**
 * Folders Client Repository
 * Client-side operations for folders using localStorage
 * Mirrors server repository structure but runs in browser
 */

"use client";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import type { ChatFolder } from "../../db";
import type { FolderContentsItem } from "../../folder-contents/[rootFolderId]/definition";
import folderContentsDefinitions from "../../folder-contents/[rootFolderId]/definition";
import {
  createIncognitoFolder,
  getFoldersForRoot,
  getIncognitoFolder,
} from "../../incognito/storage";
import type {
  FolderCreateRequestOutput,
  FolderCreateResponseOutput,
} from "./create/definition";
import { scopedTranslation as createScopedTranslation } from "./create/i18n";
import type {
  FolderListResponseOutput,
  FolderListUrlVariablesOutput,
} from "./definition";
import foldersDefinitions from "./definition";
import { scopedTranslation } from "./i18n";

type FolderListItem = FolderListResponseOutput["folders"][number];

/**
 * Map a stored incognito folder to the folder-list row shape.
 * Incognito folders belong to this browser only: the viewer manages them all.
 */
function toFolderListItem(f: ChatFolder): FolderListItem {
  return {
    id: f.id,
    userId: null,
    rootFolderId: f.rootFolderId,
    name: f.name,
    icon: f.icon ?? null,
    color: f.color ?? null,
    parentId: f.parentId ?? null,
    expanded: f.expanded ?? false,
    sortOrder: f.sortOrder ?? 0,
    rolesView: null,
    rolesManage: null,
    rolesCreateThread: null,
    rolesPost: null,
    rolesModerate: null,
    rolesAdmin: null,
    canManage: true,
    canCreateThread: true,
    canModerate: false,
    canDelete: true,
    canManagePermissions: false,
    createdAt: new Date(f.createdAt),
    updatedAt: new Date(f.updatedAt),
  };
}

/**
 * Chat Folders Client Repository
 * Mirrors ChatFoldersRepository but uses localStorage for incognito
 */
export class ChatFoldersRepositoryClient {
  /**
   * Get folders list (mirrors server getFolders)
   */
  static async getFolders(
    urlPathParams: FolderListUrlVariablesOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<FolderListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const folders = await getFoldersForRoot(
        urlPathParams.rootFolderId,
        logger,
      );

      logger.debug("Client: incognito folders", { count: folders.length });

      return success({
        rootFolderPermissions: {
          canCreateThread: true,
          canCreateFolder: true,
        },
        folders: folders
          .toSorted((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0))
          .map(toFolderListItem),
      });
    } catch (error) {
      logger.error("Failed to load incognito folders", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Create folder (mirrors server createFolder).
   * Only the Incognito root lives in browser storage; nothing reaches the server.
   */
  static async createFolder(
    data: FolderCreateRequestOutput,
    rootFolderId: DefaultFolderId,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<FolderCreateResponseOutput>> {
    const { t } = createScopedTranslation.scopedT(locale);
    if (rootFolderId !== DefaultFolderId.INCOGNITO) {
      return fail({
        message: t("errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    try {
      const parentId = data.parentId ?? null;
      if (parentId !== null) {
        const parent = await getIncognitoFolder(parentId, logger);
        if (parent?.rootFolderId !== rootFolderId) {
          return fail({
            message: t("errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
      }

      const folder = await createIncognitoFolder(
        {
          id: crypto.randomUUID(),
          name: data.name,
          rootFolderId,
          parentId,
          icon: data.icon ?? null,
          color: data.color ?? null,
        },
        logger,
      );

      logger.debug("Client: created incognito folder", { folderId: folder.id });

      return success({
        folderId: folder.id,
        createdAt: folder.createdAt,
        updatedAt: folder.updatedAt,
      });
    } catch (error) {
      logger.error("Failed to create incognito folder", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Optimistically insert a newly created folder into the folder-contents cache.
   */
  static insertFolderIntoCache(
    newItem: FolderContentsItem,
    logger: EndpointLogger,
  ): void {
    apiClient.updateEndpointData(
      folderContentsDefinitions.GET,
      logger,
      (old) => {
        if (!old?.success) {
          return old;
        }
        if (old.data.items.some((it) => it.id === newItem.id)) {
          return old;
        }
        return success({
          ...old.data,
          items: [newItem, ...old.data.items],
        });
      },
      {
        urlPathParams: {
          rootFolderId: newItem.rootFolderId,
        },
        requestData: { subFolderId: newItem.parentId, threadIds: null },
      },
    );
    // The folder list feeds the "move to folder" menus. Server roots also
    // stream it over WS; Incognito has no server, so the cache is the source.
    if (newItem.rootFolderId !== DefaultFolderId.INCOGNITO) {
      return;
    }
    apiClient.updateEndpointData(
      foldersDefinitions.GET,
      logger,
      (old) => {
        if (!old?.success) {
          return old;
        }
        if (old.data.folders.some((f) => f.id === newItem.id)) {
          return old;
        }
        return success({
          ...old.data,
          folders: [
            ...old.data.folders,
            {
              id: newItem.id,
              userId: null,
              rootFolderId: newItem.rootFolderId,
              name: newItem.name ?? "",
              icon: newItem.icon ?? null,
              color: newItem.color ?? null,
              parentId: newItem.parentId ?? null,
              expanded: newItem.expanded ?? true,
              sortOrder: newItem.sortOrder,
              rolesView: null,
              rolesManage: null,
              rolesCreateThread: null,
              rolesPost: null,
              rolesModerate: null,
              rolesAdmin: null,
              canManage: true,
              canCreateThread: true,
              canModerate: false,
              canDelete: true,
              canManagePermissions: false,
              createdAt: newItem.createdAt,
              updatedAt: newItem.updatedAt,
            },
          ],
        });
      },
      { urlPathParams: { rootFolderId: newItem.rootFolderId } },
    );
  }
}
