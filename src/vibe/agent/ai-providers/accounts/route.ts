import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoints from "./definition";
import {
  deleteClaudeAccount,
  getClaudeAccounts,
  signInClaudeAccount,
} from "./repository";

export const { GET, POST, DELETE, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: {
    handler: async ({ data, locale, toolExecutionContext }) =>
      await getClaudeAccounts(
        data.refresh ? toolExecutionContext.abortSignal : undefined,
        locale,
      ),
  },
  [Methods.POST]: {
    handler: async ({ data, locale, toolExecutionContext }) =>
      await signInClaudeAccount(data, toolExecutionContext.abortSignal, locale),
  },
  [Methods.DELETE]: {
    handler: async ({ data, locale }) =>
      await deleteClaudeAccount(data, locale),
  },
});
