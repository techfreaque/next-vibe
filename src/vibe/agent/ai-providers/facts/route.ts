import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { saveProviderFacts } from "./repository";

export const { PATCH, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.PATCH]: { handler: ({ data, t }) => saveProviderFacts(data, t) },
});
