/**
 * Subscription Create API Route Handler
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { SubscriptionRepository } from "../repository";
import definitions from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: async ({ data, user, locale, logger, request }) =>
      SubscriptionRepository.createSubscription(
        data,
        user,
        locale,
        logger,
        request,
      ),
  },
});
