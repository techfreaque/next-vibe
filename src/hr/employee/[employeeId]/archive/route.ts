/**
 * Employee Archive Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { EmployeeArchiveRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      EmployeeArchiveRepository.archiveEmployee(
        urlPathParams.employeeId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
