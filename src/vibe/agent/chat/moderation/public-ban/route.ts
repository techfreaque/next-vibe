import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PublicBanRepository } from "./repository";

export const { GET, POST, PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ data, logger, t }) =>
      PublicBanRepository.history(data.accountId, logger, t),
  },
  [Methods.POST]: {
    handler: ({ data, user, platform, logger, t }) =>
      PublicBanRepository.ban(data, user, platform, logger, t),
  },
  [Methods.PATCH]: {
    handler: ({ data, user, platform, logger, t }) =>
      PublicBanRepository.lift(data.banId, user.id, platform, logger, t),
  },
});
