import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { InternalVoucherRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: async ({ data, user, logger, locale }) =>
      InternalVoucherRepository.list(data, user.id, logger, locale),
  },
  [Methods.POST]: {
    email: undefined,
    handler: async ({ data, user, logger, locale }) =>
      InternalVoucherRepository.create(data, user.id, logger, locale),
  },
});
