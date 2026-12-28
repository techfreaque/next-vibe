/**
 * Thread Export Client-Side Route Handler
 * Exports incognito threads from the browser's incognito store.
 */

import { Methods } from "next-vibe/core/definition/enums";
import { clientEndpointsHandler } from "next-vibe/core/route/client-multi";

import { initIncognitoAccount } from "../../../incognito/account";
import definitions from "./definition";
import { ThreadExportRepositoryClient } from "./repository-client";

export const { GET } = clientEndpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ data, urlPathParams, logger, locale, user }) => {
      initIncognitoAccount(user);
      return ThreadExportRepositoryClient.exportThread(
        urlPathParams.threadId,
        logger,
        locale,
        data.format,
      );
    },
  },
});
