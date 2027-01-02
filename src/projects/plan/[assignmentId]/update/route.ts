/**
 * Change a planned job Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PlanUpdateRepository } from "./repository";

export const { PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.PATCH]: {
    handler: ({ urlPathParams, data, user, logger, locale }) =>
      PlanUpdateRepository.update(
        urlPathParams.assignmentId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
