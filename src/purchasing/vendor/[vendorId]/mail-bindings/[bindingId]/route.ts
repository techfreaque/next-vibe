/**
 * Vendor mail sender route
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { VendorMailBindingRepository } from "../repository";
import definitions from "./definition";

export const { PATCH, DELETE, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.PATCH]: {
    email: undefined,
    handler: ({ data, urlPathParams, user, logger, locale }) =>
      VendorMailBindingRepository.update(
        urlPathParams.vendorId,
        urlPathParams.bindingId,
        data,
        user.id,
        logger,
        locale,
      ),
  },
  [Methods.DELETE]: {
    handler: ({ urlPathParams, user, logger, locale }) =>
      VendorMailBindingRepository.remove(
        urlPathParams.vendorId,
        urlPathParams.bindingId,
        user.id,
        logger,
        locale,
      ),
  },
});
