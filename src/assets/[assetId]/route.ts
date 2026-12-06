import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { AssetRepository } from "../repository";
import definitions from "./definition";

export const { GET, PATCH, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.GET]: {
    email: undefined,
    handler: async ({ data, urlPathParams, user, logger, locale }) =>
      AssetRepository.detail(data.companyId, urlPathParams.assetId, {
        userId: user.id,
        logger,
        locale,
      }),
  },
  [Methods.PATCH]: {
    email: undefined,
    handler: async ({ data, urlPathParams, user, logger, locale }) =>
      AssetRepository.change(
        urlPathParams.assetId,
        { kind: "edit", input: data },
        { userId: user.id, logger, locale },
      ),
  },
});
