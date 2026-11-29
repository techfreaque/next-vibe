import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import {
  signupOpsCopyEmailTemplate,
  signupOpsEmailTemplate,
} from "@/leads/growth/conversion-mail/email";

import signupEndpoints from "./definition";
import { signupWelcomeEmailTemplate } from "./email";
import { SignupRepository } from "./repository";

export const { POST, PATCH, tools } = endpointsHandler({
  endpoint: signupEndpoints,
  [Methods.POST]: {
    handler: ({ data, user, locale, logger, platform, t, request }) =>
      SignupRepository.registerUser(
        data,
        user,
        locale,
        logger,
        platform,
        t,
        request,
      ),
  },
  [Methods.PATCH]: {
    email: [
      { template: signupWelcomeEmailTemplate, ignoreErrors: true },
      // Ops mail with source, landing page and signup flow (hi@ + thea@)
      { template: signupOpsEmailTemplate, ignoreErrors: true },
      { template: signupOpsCopyEmailTemplate, ignoreErrors: true },
    ],
    handler: ({ data, user, locale, logger, platform, t, request }) =>
      SignupRepository.confirmation(
        data,
        user,
        locale,
        logger,
        platform,
        t,
        request,
      ),
  },
});
