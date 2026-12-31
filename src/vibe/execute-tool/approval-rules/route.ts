import "server-only";

import { Methods } from "../../core/definition/enums";
import { endpointsHandler } from "../../core/route/multi";
import endpoints from "./definition";
import { getApprovalRules, saveApprovalRule } from "./repository";

export const { GET, PATCH, tools } = endpointsHandler({
  endpoint: endpoints,
  [Methods.GET]: { handler: ({ locale }) => getApprovalRules(locale) },
  [Methods.PATCH]: {
    handler: ({ data, locale, t }) => saveApprovalRule(data, locale, t),
  },
});
