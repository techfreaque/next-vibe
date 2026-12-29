import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";
import { publishAccountCollectionChange } from "next-vibe/realtime/core/account-collection-publisher";

import { publishAccountToolsChange } from "../../../help-tool/list-invalidation";
import { publishCortexListChange } from "../../cortex/list/list-invalidation";
import { FAVORITES_COLLECTION } from "./constants";

export function publishFavoritesListChange(
  userId: string,
  logger: EndpointLogger,
): void {
  publishAccountCollectionChange(userId, FAVORITES_COLLECTION, logger);
  publishCortexListChange(userId, logger);
  publishAccountToolsChange(userId, logger);
}
