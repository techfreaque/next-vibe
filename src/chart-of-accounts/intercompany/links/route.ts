import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { IntercompanyRepository } from "../repository";
import definitions from "./definition";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: async ({ data, user, logger, locale }) =>
      IntercompanyRepository.links(data, user.id, logger, locale),
  },
  [Methods.POST]: {
    email: undefined,
    handler: async ({ data, user, logger, locale }) =>
      IntercompanyRepository.saveLink(data, user.id, logger, locale),
  },
});
