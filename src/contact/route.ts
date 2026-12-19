/**
 * Contact API Route Handlers
 * Next.js API route handlers with validation and notifications
 */

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import contactEndpoints from "./definition";
import { ContactRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: contactEndpoints,
  [Methods.POST]: {
    handler: ({
      data,
      user,
      locale,
      logger,
      t,
      request,
      toolExecutionContext,
    }) =>
      ContactRepository.submitContactForm(
        data,
        user,
        locale,
        logger,
        t,
        request,
        toolExecutionContext,
      ),
    requestDefaults: (ctx, { requestData }) =>
      ContactRepository.getRequestDefaults(ctx, requestData),
  },
});
