/**
 * Time Off Allocation Create Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { AllocationCreateRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, user, logger, locale }) =>
      AllocationCreateRepository.createAllocation(
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
