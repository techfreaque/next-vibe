/**
 * Partner Bulk Update Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { PartnerBulkUpdateRepository } from "./repository";

export const { PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.PATCH]: {
    email: undefined,
    handler: ({ user, data, logger, locale }) =>
      PartnerBulkUpdateRepository.bulkUpdate(user.id, data, logger, locale),
  },
});
