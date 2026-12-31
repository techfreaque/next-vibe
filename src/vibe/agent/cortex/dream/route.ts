import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CortexDreamRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({ user }) => CortexDreamRepository.last(user),
  },
  [Methods.POST]: {
    email: undefined,
    handler: (params) => CortexDreamRepository.run(params),
  },
});
