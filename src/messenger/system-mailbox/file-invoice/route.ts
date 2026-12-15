/**
 * Platform Mailbox - File PDF attachment as supplier invoice route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { SystemMailboxFileInvoiceRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, user, platform, locale, logger, t }) =>
      SystemMailboxFileInvoiceRepository.fileInvoice(data, {
        userId: user.id,
        platform,
        locale,
        logger,
        t,
      }),
  },
});
