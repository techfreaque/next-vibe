/**
 * CRM Activity Update Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { CrmActivityUpdateRepository } from "./repository";

export const { GET, PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      CrmActivityUpdateRepository.getActivity(
        urlPathParams.activityId,
        user.id,
        logger,
        locale,
      ),
  },
  [Methods.PATCH]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      CrmActivityUpdateRepository.updateActivity(
        urlPathParams.activityId,
        user.id,
        data,
        logger,
        locale,
      ),
  },
});
