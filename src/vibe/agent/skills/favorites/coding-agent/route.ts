import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { CodingAgentFavoriteRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    handler: ({ user }) => CodingAgentFavoriteRepository.read(user),
  },
  [Methods.POST]: {
    handler: (params) => CodingAgentFavoriteRepository.save(params),
  },
});
