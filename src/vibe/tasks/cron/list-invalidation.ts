import "server-only";

import { publishCortexListChange } from "../../agent/cortex/list/list-invalidation";
import { defaultLocale } from "../../core/i18n/core/config";
import { createEndpointLogger } from "../../logger/server";
import type { EndpointLogger } from "../../logger/types";
import { SharedCollection } from "../../realtime/core/account-collection";
import {
  publishAccountCollectionChange,
  publishSharedCollectionChange,
} from "../../realtime/core/account-collection-publisher";
import { TASKS_COLLECTION } from "../constants";

export function publishTaskListChanges(
  tasks: readonly { userId: string | null | undefined }[],
  logger?: EndpointLogger,
): void {
  if (tasks.length === 0) {
    return;
  }
  const activeLogger = logger ?? createEndpointLogger(false, defaultLocale);
  for (const userId of new Set(tasks.map((task) => task.userId))) {
    if (userId) {
      publishAccountCollectionChange(userId, TASKS_COLLECTION, activeLogger);
      publishCortexListChange(userId, activeLogger);
    }
  }
  publishSharedCollectionChange(SharedCollection.ADMIN_TASKS, activeLogger);
}
