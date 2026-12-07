/**
 * CRM Activity Done Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CrmActivityDoneRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ urlPathParams, user, logger, locale }) =>
      CrmActivityDoneRepository.markDone(
        urlPathParams.activityId,
        user.id,
        logger,
        locale,
      ),
  },
});
