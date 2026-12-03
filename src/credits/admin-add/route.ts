/**
 * Admin Add Credits Route Handler
 * Adds credit packs to a user account (admin only)
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { buildCreditGrantActor } from "./grant-audit";
import { CreditGrantReviewRepository } from "./review.repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ data, user, logger, locale }) =>
      CreditGrantReviewRepository.evaluate(data, user.id, logger, locale),
  },
  [Methods.POST]: {
    email: undefined,
    handler: async ({
      data,
      logger,
      locale,
      user,
      platform,
      request,
      toolExecutionContext,
    }) => {
      const actor = await buildCreditGrantActor({ user, platform, request, toolExecutionContext, logger });
      return CreditGrantReviewRepository.execute(data, actor, logger, locale);
    },
  },
});
