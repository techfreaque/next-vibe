import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { StoryCanonRepository } from "./repository";

export const { GET, POST, PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      StoryCanonRepository.list(
        { folderId: urlPathParams.subFolderId, user, logger, locale },
        data.page,
      ),
  },
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      StoryCanonRepository.propose(
        { folderId: urlPathParams.subFolderId, user, logger, locale },
        data,
      ),
  },
  [Methods.PATCH]: {
    email: undefined,
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      StoryCanonRepository.review(
        { folderId: urlPathParams.subFolderId, user, logger, locale },
        data.decision,
      ),
  },
});
