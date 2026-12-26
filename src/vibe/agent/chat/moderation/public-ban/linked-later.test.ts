import { expect, it } from "bun:test";
import { eq, inArray } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { freePoolClaims } from "@/credits/anti-farming/db";

import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  promotePublicChatTestAdmin,
} from "../../testing/e2e-seed";
import { chatPublicBans } from "./db";
import moderation from "./definition";
import { PublicBanReason } from "./enum";
import { scopedTranslation } from "./i18n";
import { PublicBanRepository } from "./repository";

it("a ban with linked accounts covers accounts that link to the subject later", async () => {
  const stamp = crypto.randomUUID().replaceAll("-", "");
  const accounts: E2EAccount[] = [];
  const poolKeys: string[] = [];
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const createAccount = async (email: string): Promise<E2EAccount> => {
    const account = await createE2EUser(email);
    accounts.push(account);
    return account;
  };
  const reasonFor = async (
    account: E2EAccount,
  ): Promise<string | null | undefined> => {
    const result = await PublicBanRepository.activeReason(
      account.user.id,
      logger,
      t,
    );
    expect(result.success, JSON.stringify(result)).toBe(true);
    return result.success ? result.data : undefined;
  };
  const joinPool = async (
    account: E2EAccount,
    anchor: string,
    period: string,
  ): Promise<void> => {
    const poolKey = `user:${account.user.id}`;
    poolKeys.push(poolKey);
    await db.insert(freePoolClaims).values({
      kind: "related",
      period,
      poolKey,
      subnet: anchor,
      granted: true,
    });
  };
  const now = new Date();
  const period = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  try {
    const moderator = await createAccount(`ban-later-mod-${stamp}@example.invalid`);
    const admin = await promotePublicChatTestAdmin(moderator);
    const banned = await createAccount(`ban.later.${stamp}@gmail.com`);
    const single = await createAccount(`ban.single.${stamp}@gmail.com`);
    for (const [target, includeLinkedAccounts] of [
      [banned, true],
      [single, false],
    ] as const) {
      const applied = await sendTestRequest({
        endpoint: moderation.POST,
        user: admin,
        data: {
          accountId: target.user.id,
          reason: PublicBanReason.SPAM,
          note: "Disposable moderation test",
          includeLinkedAccounts,
        },
        toolExecutionContext: undefined,
      });
      expect(applied.success, JSON.stringify(applied)).toBe(true);
    }

    // Everything below signs up after the ban.
    const sameInbox = await createAccount(`banlater${stamp}+new@googlemail.com`);
    const samePool = await createAccount(`ban-later-pool-${stamp}@example.invalid`);
    const sameHost = await createAccount(`ban-later-host-${stamp}@example.invalid`);
    const unrelated = await createAccount(`ban-later-other-${stamp}@example.invalid`);
    const singleAlias = await createAccount(`bansingle${stamp}+new@googlemail.com`);
    const anchor = `user:${banned.user.id}`;
    await joinPool(banned, anchor, period);
    await joinPool(samePool, anchor, period);
    await joinPool(moderator, anchor, period);
    await joinPool(sameHost, "asn:64496", period);

    expect(await reasonFor(sameInbox)).toBe(PublicBanReason.SPAM);
    expect(await reasonFor(samePool)).toBe(PublicBanReason.SPAM);
    expect(await reasonFor(moderator)).toBeNull();
    expect(await reasonFor(sameHost)).toBeNull();
    expect(await reasonFor(unrelated)).toBeNull();
    expect(await reasonFor(single)).toBe(PublicBanReason.SPAM);
    expect(await reasonFor(singleAlias)).toBeNull();

    const history = await sendTestRequest({
      endpoint: moderation.GET,
      user: admin,
      data: { accountId: samePool.user.id },
      toolExecutionContext: undefined,
    });
    expect(history).toMatchObject({
      success: true,
      data: { bans: [{ subjectId: banned.user.id, active: true }] },
    });

    await db
      .update(chatPublicBans)
      .set({ liftedAt: new Date() })
      .where(eq(chatPublicBans.subjectId, banned.user.id));
    expect(await reasonFor(sameInbox)).toBeNull();
    expect(await reasonFor(samePool)).toBeNull();
  } finally {
    if (accounts.length > 0) {
      await db.delete(chatPublicBans).where(
        inArray(
          chatPublicBans.subjectId,
          accounts.map(({ user }) => user.id),
        ),
      );
    }
    if (poolKeys.length > 0) {
      await db
        .delete(freePoolClaims)
        .where(inArray(freePoolClaims.poolKey, poolKeys));
    }
    for (const account of accounts.toReversed()) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);
