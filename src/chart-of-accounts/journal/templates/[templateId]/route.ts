import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { JournalTemplatesRepository } from "../repository";
import definitions from "./definition";

export const { GET, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: async ({ data, urlPathParams, user, logger, locale }) =>
      JournalTemplatesRepository.get(
        data.companyId,
        urlPathParams.templateId,
        user.id,
        logger,
        locale,
      ),
  },
});
