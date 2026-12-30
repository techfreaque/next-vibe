import "server-only";

import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import definitions from "./definition";
import { BankFiguresRepository } from "./repository";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    dbPool: "long-running",
    handler: ({ data, user, locale, logger }) =>
      BankFiguresRepository.read(data, user.id, locale, logger),
  },
});
