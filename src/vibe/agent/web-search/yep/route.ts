/**
 * Yep Search API Route Handler
 * Handles GET requests for web search
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import yepSearchDefinition from "./definition";
import { YepSearchRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: yepSearchDefinition,
  [Methods.GET]: {
    handler: ({ data, user, logger, t, toolExecutionContext }) =>
      YepSearchRepository.search(
        data.query,
        {
          maxResults: data.maxResults,
          freshness: data.freshness,
        },
        logger,
        t,
        user,
        toolExecutionContext,
      ),
  },
});
