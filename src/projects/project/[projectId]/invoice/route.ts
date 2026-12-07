/**
 * Project Invoice Route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { ProjectInvoiceRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      ProjectInvoiceRepository.invoiceProject(
        urlPathParams.projectId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
