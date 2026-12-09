/**
 * Folder Update Client-Side Route Handler
 * Mirrors route.ts for Incognito folders (browser storage only)
 */

import { Methods } from "next-vibe/core/definition/enums";
import { clientEndpointsHandler } from "next-vibe/core/route/client-multi";

import { FolderRepositoryClient } from "../repository-client";
import definitions from "./definition";

export const { PATCH } = clientEndpointsHandler({
  endpoint: definitions,
  [Methods.PATCH]: {
    handler: ({ data, urlPathParams, logger, locale }) =>
      FolderRepositoryClient.updateFolder(
        { ...data, id: urlPathParams.subFolderId },
        logger,
        locale,
      ),
  },
});
