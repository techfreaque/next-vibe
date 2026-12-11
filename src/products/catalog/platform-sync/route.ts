/**
 * Platform catalog sync - Route (daily task: plans and packs into the catalog)
 * Server-only.
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PlatformCatalogSyncRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ logger, t }) => PlatformCatalogSyncRepository.sync(logger, t),
  },
});
