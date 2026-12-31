import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { shareImage } from "./repository";

export const { GET, HEAD, tools } = endpointsHandler({
  headFromGet: true,
  endpoint: definition,
  [Methods.GET]: {
    email: undefined,
    handler: ({ data, logger }) => shareImage(data, logger),
  },
});
