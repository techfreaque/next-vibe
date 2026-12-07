/**
 * Department Archive Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { DepartmentArchiveRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      DepartmentArchiveRepository.archiveDepartment(
        urlPathParams.departmentId,
        user.id,
        logger,
        locale,
      ),
  },
});
