import { afterAll, spyOn } from "bun:test";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import * as cortexIndex from "../../../../cortex/embeddings/auto-embed";
import * as messageIndex from "../../../../cortex/embeddings/message-embed";
import { pinBalance } from "../../../stream/tests/helpers/balance";

export function isolateNativeIndexing(): void {
  // Native turn recordings exclude the separate search-indexing requests.
  const node = spyOn(cortexIndex, "queueEmbedding").mockImplementation(
    () => undefined,
  );
  const message = spyOn(messageIndex, "embedMessageContent").mockResolvedValue(
    null,
  );
  const assistant = spyOn(
    messageIndex,
    "embedAssistantMessageRow",
  ).mockResolvedValue(undefined);
  afterAll(() => {
    node.mockRestore();
    message.mockRestore();
    assistant.mockRestore();
  });
}

export async function createNativeTestAdmin(
  cleanups: Array<() => Promise<void>>,
): Promise<JwtPrivatePayloadType> {
  const created = await createTestUser(
    `native-session-${crypto.randomUUID()}@example.com`,
  );
  if (!created.success) {
    return Promise.reject(new Error(created.message));
  }
  const user = {
    ...created.data.user,
    roles: [...created.data.user.roles, UserPermissionRole.ADMIN],
  };
  cleanups.push(() => deleteTestUser(user.id));
  await db
    .insert(userRoles)
    .values({ userId: user.id, role: UserPermissionRole.ADMIN });
  await pinBalance(user, 100);
  return user;
}
