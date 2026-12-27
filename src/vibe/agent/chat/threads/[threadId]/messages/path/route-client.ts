/**
 * Message Path Client-Side Route Handler
 * Mirrors server route.ts structure but uses client repository (localStorage)
 * Handles GET (path traversal) requests for incognito threads
 */

import { Methods } from "next-vibe/core/definition/enums";
import { clientEndpointsHandler } from "next-vibe/core/route/client-multi";

import { initIncognitoAccount } from "../../../../incognito/account";
import definitions from "./definition";
import { MessagePathRepositoryClient } from "./repository-client";

/**
 * Client-side handlers - mirrors server route structure exactly
 */
export const { GET } = clientEndpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ data, urlPathParams, logger, locale, user }) => {
      initIncognitoAccount(user);
      return MessagePathRepositoryClient.getPath(
        urlPathParams.threadId,
        data,
        logger,
        locale,
      );
    },
  },
});
