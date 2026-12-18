import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { ThreadVoteRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: ({ urlPathParams, user, t, logger, locale, request }) =>
      ThreadVoteRepository.accessVote(
        urlPathParams.threadId,
        user,
        t,
        logger,
        locale,
        request?.headers.get("referer") ?? null,
      ),
  },
  [Methods.POST]: {
    email: undefined,
    handler: ({ urlPathParams, data, user, t, logger, locale, request }) =>
      ThreadVoteRepository.accessVote(
        urlPathParams.threadId,
        user,
        t,
        logger,
        locale,
        request?.headers.get("referer") ?? null,
        data.vote,
      ),
  },
});
