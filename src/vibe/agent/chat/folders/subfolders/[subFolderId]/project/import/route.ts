import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { ProjectStoryImportRepository } from "./repository";

export const { GET, POST, PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: async ({ data, urlPathParams, user, logger, locale }) =>
      await ProjectStoryImportRepository.read(
        data,
        urlPathParams,
        user,
        logger,
        locale,
      ),
  },
  [Methods.POST]: {
    email: undefined,
    handler: async ({
      data,
      urlPathParams,
      user,
      logger,
      locale,
      toolExecutionContext,
      platform,
    }) =>
      await ProjectStoryImportRepository.create(
        data,
        urlPathParams,
        user,
        logger,
        locale,
        toolExecutionContext,
        platform,
      ),
  },
  [Methods.PATCH]: {
    email: undefined,
    handler: async ({ data, urlPathParams, user, logger, locale }) =>
      await ProjectStoryImportRepository.advance(
        data,
        urlPathParams,
        user,
        logger,
        locale,
      ),
  },
});
