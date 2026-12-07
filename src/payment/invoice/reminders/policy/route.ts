import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { InvoiceReminderPolicyRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.GET]: {
    email: undefined,
    handler: ({ data, user, logger, locale }) =>
      InvoiceReminderPolicyRepository.getPolicy(user.id, data, logger, locale),
  },
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, logger, locale }) =>
      InvoiceReminderPolicyRepository.updatePolicy(
        user.id,
        data,
        logger,
        locale,
      ),
  },
});
