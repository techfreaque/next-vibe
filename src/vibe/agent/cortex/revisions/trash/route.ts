import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CortexTrashRepository } from "./repository";

export const { GET, DELETE, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({ data, user }) =>
      CortexTrashRepository.list({ user, limit: data.limit }),
  },
  [Methods.DELETE]: {
    email: undefined,
    handler: ({ data, user, locale, t, toolExecutionContext, platform }) =>
      CortexTrashRepository.empty({
        user,
        locale,
        revisionId: data.revisionId,
        everything: data.everything === true,
        t,
        toolExecutionContext,
        platform,
      }),
  },
});
