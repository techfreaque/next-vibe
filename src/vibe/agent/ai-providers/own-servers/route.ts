import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { getOwnServers, removeOwnServer, saveOwnServer } from "./repository";

export const { GET, POST, DELETE, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: { handler: () => getOwnServers() },
  [Methods.POST]: { handler: ({ data, t }) => saveOwnServer(data, t) },
  [Methods.DELETE]: { handler: ({ data, t }) => removeOwnServer(data, t) },
});
