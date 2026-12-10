/**
 * Vendor mail senders route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { VendorMailBindingRepository } from "./repository";

export const { GET, POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      VendorMailBindingRepository.list(
        urlPathParams.vendorId,
        user.id,
        logger,
        locale,
      ),
  },
  [Methods.POST]: {
    email: undefined,
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      VendorMailBindingRepository.add(
        urlPathParams.vendorId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
});
