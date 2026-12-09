/**
 * Create Folder Client-Side Route Handler
 * Mirrors route.ts: Incognito folders are created in browser storage only
 */

import { Methods } from "next-vibe/core/definition/enums";
import { clientEndpointsHandler } from "next-vibe/core/route/client-multi";

import { ChatFoldersRepositoryClient } from "../repository-client";
import createFolderDefinition from "./definition";

export const { POST } = clientEndpointsHandler({
  endpoint: createFolderDefinition,
  [Methods.POST]: {
    handler: ({ data, urlPathParams, logger, locale }) =>
      ChatFoldersRepositoryClient.createFolder(
        data,
        urlPathParams.rootFolderId,
        logger,
        locale,
      ),
  },
});
