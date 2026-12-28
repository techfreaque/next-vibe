import { afterAll, spyOn } from "bun:test";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles } from "next-vibe/identity/user/db";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { MAIN_CLAUDE_ACCOUNT } from "../../../../coding-agent/providers/claude-code/accounts";
import * as quotaReaders from "../../../../coding-agent/usage/repository";
import { QuotaProvider } from "../../../../coding-agent/usage/schema";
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

async function quietQuota(
  provider: Parameters<typeof quotaReaders.readSavedQuota>[0],
): ReturnType<typeof quotaReaders.readSavedQuota> {
  const nowMs = Date.now();
  return {
    provider,
    capturedAt: new Date(nowMs).toISOString(),
    snapshotAgeHours: 0,
    stale: false,
    weekly: {
      usedPercent: 0,
      resetsAt: new Date(nowMs + 6 * 24 * 3_600_000).toISOString(),
      targetPercent: 14.29,
    },
    fiveHour: null,
    probeError: null,
  };
}

/**
 * Native admission reads the host's subscription quota (claude-code, codex,
 * agy) and paces autonomous runs against it. Tests must not depend on this
 * machine's live quota: 2026-12-19 the native turns failed with
 * payment_required because the local Claude week stood at 70% used against a
 * 22% pace target. Every quota read answers with an empty, current window.
 */
export function isolateNativeQuota(): void {
  const saved = spyOn(quotaReaders, "readSavedQuota").mockImplementation(
    quietQuota,
  );
  const current = spyOn(quotaReaders, "readCurrentQuota").mockImplementation(
    (provider) => quietQuota(provider),
  );
  const accounts = spyOn(quotaReaders, "readClaudeAccounts").mockImplementation(
    async () => [
      {
        account: {
          id: MAIN_CLAUDE_ACCOUNT,
          configDir: undefined,
          email: null,
          subscription: null,
          signedIn: true,
        },
        entry: await quietQuota(QuotaProvider.CLAUDE_CODE),
      },
    ],
  );
  afterAll(() => {
    saved.mockRestore();
    current.mockRestore();
    accounts.mockRestore();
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
