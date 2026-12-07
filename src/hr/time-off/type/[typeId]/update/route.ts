/**
 * Time Off Type Update Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { TimeOffTypeUpdateRepository } from "./repository";

export const { PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.PATCH]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      TimeOffTypeUpdateRepository.updateType(
        urlPathParams.typeId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
