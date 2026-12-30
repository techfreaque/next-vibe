import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import endpoint from "./definition";
import { openOperationsDashboard } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint,
  [Methods.GET]: {
    email: undefined,
    handler: ({ data, user, locale, logger, t }) =>
      openOperationsDashboard(data, { user, locale }, logger, t("title")),
  },
});
