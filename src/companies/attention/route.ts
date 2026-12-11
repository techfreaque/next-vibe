import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { WorkspaceAttentionRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: async ({ data, user, platform, t, logger, locale }) =>
      WorkspaceAttentionRepository.getAttention(
        data,
        user,
        platform,
        t,
        logger,
        locale,
      ),
  },
});
