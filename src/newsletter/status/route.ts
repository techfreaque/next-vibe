/**
 * Newsletter Status API Route
 * The caller's own newsletter subscription
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import { NewsletterStatusRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    handler: ({ user, t, logger }) =>
      NewsletterStatusRepository.getStatus(user, t, logger),
  },
});
