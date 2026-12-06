import { Methods } from "next-vibe/core/definition/enums";
import { endpointsHandler } from "next-vibe/core/route/multi";

import { AssetRepository } from "../../repository";
import definitions from "./definition";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    email: undefined,
    handler: async ({ data, urlPathParams, user, logger, locale }) =>
      AssetRepository.change(
        urlPathParams.assetId,
        { kind: "commission", input: data },
        { userId: user.id, logger, locale },
      ),
  },
});
