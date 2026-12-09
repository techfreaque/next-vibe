/**
 * Folder Client-Side Route Handler
 * Mirrors route.ts DELETE for Incognito folders (browser storage only)
 */

import { Methods } from "next-vibe/core/definition/enums";
import { clientEndpointsHandler } from "next-vibe/core/route/client-multi";

import definitions from "./definition";
import { FolderRepositoryClient } from "./repository-client";

export const { DELETE } = clientEndpointsHandler({
  endpoint: { DELETE: definitions.DELETE },
  [Methods.DELETE]: {
    handler: ({ urlPathParams, logger, locale }) =>
      FolderRepositoryClient.deleteFolder(
        { id: urlPathParams.subFolderId },
        logger,
        locale,
      ),
  },
});
