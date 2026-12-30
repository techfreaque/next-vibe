import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PostingReviewRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    dbPool: "long-running",
    handler: ({ data, logger, user, locale }) =>
      PostingReviewRepository.openDashboard(data, logger, user, locale),
  },
});
