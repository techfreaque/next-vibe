import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { InvoiceRemindersRunRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, platform, logger, locale }) =>
      InvoiceRemindersRunRepository.runDue({
        userId: user.id,
        userRoles: user.roles,
        platform,
        data,
        logger,
        locale,
      }),
  },
});
