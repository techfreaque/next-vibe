import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { TaxAuditRepository } from "../repository";
import definitions from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    dbPool: "long-running",
    handler: ({ data, user, logger, locale }) =>
      TaxAuditRepository.exportYear(data, user.id, logger, locale),
  },
});
