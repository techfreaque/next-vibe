import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";
import { publishAccountCollectionChange } from "next-vibe/realtime/core/account-collection-publisher";

import { CORTEX_COLLECTION } from "../constants";

export function publishCortexListChange(
  userId: string,
  logger: EndpointLogger,
): void {
  publishAccountCollectionChange(userId, CORTEX_COLLECTION, logger);
}
