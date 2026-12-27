import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { InstallationModulesRepository } from "./repository";

export const { GET, PATCH, POST, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    handler: () => InstallationModulesRepository.getSettings(),
  },
  [Methods.POST]: {
    handler: ({ data, t }) => InstallationModulesRepository.saveSetup(data, t),
  },
  [Methods.PATCH]: {
    handler: ({ data, t }) => InstallationModulesRepository.change(data, t),
  },
});
