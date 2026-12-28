import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definition from "./definition";
import { readDocument } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definition,
  [Methods.GET]: {
    handler: ({ data, logger, t }) =>
      readDocument(
        {
          locale: data.locale,
          type: "type" in data ? data.type : undefined,
        },
        logger,
        t("notFound"),
      ),
  },
});
