/**
 * Mojeek Search API Route Handler
 * Handles GET requests for web search
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import mojeekSearchDefinition from "./definition";
import { MojeekSearchRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: mojeekSearchDefinition,
  [Methods.GET]: {
    handler: ({ data, user, logger, t, toolExecutionContext }) =>
      MojeekSearchRepository.search(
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
