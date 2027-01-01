import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import signupEndpoints from "./definition";
import { signupWelcomeEmailTemplate } from "./email";
import { SignupRepository } from "./repository";

const signupCompletionEmails = [
  { template: signupWelcomeEmailTemplate, ignoreErrors: true },
];

export const { POST, PATCH, tools } = endpointsHandler({
  endpoint: signupEndpoints,
  [Methods.POST]: {
    email: signupCompletionEmails,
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
    email: signupCompletionEmails,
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
