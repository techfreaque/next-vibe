import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { CortexRevisionsRepository } from "../repository";
import definitions from "./definition";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({ data, user, locale, logger, t }) =>
      CortexRevisionsRepository.view({
        user,
        locale,
        revisionId: data.revisionId,
        logger,
        t,
      }),
  },
});
