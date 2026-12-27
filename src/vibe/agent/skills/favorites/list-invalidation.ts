import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";
import { publishAccountCollectionChange } from "next-vibe/realtime/core/account-collection-publisher";

import { FAVORITES_COLLECTION } from "./constants";

export function publishFavoritesListChange(
  userId: string,
  logger: EndpointLogger,
): void {
  publishAccountCollectionChange(userId, FAVORITES_COLLECTION, logger);
}
