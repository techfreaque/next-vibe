import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { SupplierInvoiceUploadRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, user, platform, locale, logger }) =>
      SupplierInvoiceUploadRepository.upload(data, {
        userId: user.id,
        platform,
        locale,
        logger,
      }),
  },
});
