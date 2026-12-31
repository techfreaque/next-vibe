/**
 * Users Create API Route Handler
 * Handles POST requests for creating new users
 */

import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { userCreateOpsEmailTemplate } from "@/leads/growth/conversion-mail/email";

import { userCreateWelcomeEmailTemplate } from "../../user/public/signup/email";
import definitions from "./definition";
import { userInviteEmailTemplate } from "./email";
import { UserCreateRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: [
      {
        template: userInviteEmailTemplate,
        ignoreErrors: false,
      },
      {
        template: userCreateWelcomeEmailTemplate,
        ignoreErrors: false,
      },
      {
        template: userCreateOpsEmailTemplate,
        ignoreErrors: true,
      },
    ],
    handler: async ({ data, user, locale, logger, t }) =>
      UserCreateRepository.createUser(data, user, locale, logger, t),
  },
});
