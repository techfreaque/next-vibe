import { Methods } from "next-vibe/core/definition/enums";
import { clientEndpointsHandler } from "next-vibe/core/route/client-multi";

import { initIncognitoAccount } from "../../incognito/account";
import definitions from "./definition";
import { scopedTranslation } from "./i18n";
import { ThreadMediaRepositoryClient } from "./repository-client";

export const { GET } = clientEndpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ data, logger, locale, user }) => {
      initIncognitoAccount(user);
      return ThreadMediaRepositoryClient.list(
        data,
        logger,
        scopedTranslation.scopedT(locale).t,
      );
    },
  },
});
