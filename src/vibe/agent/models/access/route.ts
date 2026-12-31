import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { getApprovedModels, saveApprovedModels } from "./repository";

export const { GET, PATCH, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: { handler: () => getApprovedModels() },
  [Methods.PATCH]: {
    handler: ({ data, t }) => saveApprovedModels(data, t),
  },
});
