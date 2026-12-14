import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import {
  getUserSourceGrants,
  removeUserSourceGrant,
  setUserSourceGrant,
} from "./repository";

export const { GET, PUT, DELETE, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    handler: async ({ data, locale }) =>
      await getUserSourceGrants(data, locale),
  },
  [Methods.PUT]: {
    handler: async ({ data, locale }) => await setUserSourceGrant(data, locale),
  },
  [Methods.DELETE]: {
    handler: async ({ data, locale }) =>
      await removeUserSourceGrant(data, locale),
  },
});
