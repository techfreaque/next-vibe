/**
 * Remove a planned job Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PlanDeleteRepository } from "./repository";

export const { DELETE, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.DELETE]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      PlanDeleteRepository.remove(
        urlPathParams.assignmentId,
        user.id,
        logger,
        locale,
      ),
  },
});
