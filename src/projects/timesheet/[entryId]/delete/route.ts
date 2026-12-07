/**
 * Timesheet Entry Delete Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { TimesheetDeleteRepository } from "./repository";

export const { DELETE, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.DELETE]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      TimesheetDeleteRepository.deleteEntry(
        urlPathParams.entryId,
        user.id,
        logger,
        locale,
      ),
  },
});
