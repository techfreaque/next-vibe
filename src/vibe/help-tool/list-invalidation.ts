import "server-only";

import { defaultLocale } from "../core/i18n/core/config";
import { createEndpointLogger } from "../logger/server";
import type { EndpointLogger } from "../logger/types";
import { SharedCollection } from "../realtime/core/account-collection";
import {
  publishAccountCollectionChange,
  publishSharedCollectionChange,
} from "../realtime/core/account-collection-publisher";
import { TOOLS_COLLECTION } from "./constants";

export function publishAccountToolsChange(
  userId: string,
  logger: EndpointLogger,
): void {
  publishAccountCollectionChange(userId, TOOLS_COLLECTION, logger);
}

export function publishInstallationToolsChange(): void {
  publishSharedCollectionChange(
    SharedCollection.TOOLS,
    createEndpointLogger(false, defaultLocale),
  );
}
