import { and, eq, inArray, or } from "drizzle-orm";
import { ChatModelId } from "next-vibe/agent/ai-stream/models";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { useE2E } from "next-vibe/tooling/testing/e2e/harness";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { createTestUser, deleteTestUser } from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect } from "vitest";

import { creditTransactions, creditWallets } from "@/credits/db";
import { deletedAccountReference } from "@/credits/deleted-account-reference";
import { CreditTransactionType } from "@/credits/enum";
import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { readIncognitoUsage } from "@/credits/incognito-usage";
import { CreditRepository } from "@/credits/repository";
import { CreditUsageChannel } from "@/credits/usage-channel";
import {
  runWithChatCreditUsage,
  runWithCreditUsageChannel,
} from "@/credits/usage-channel-context";

import { USERS_VIEW_ALIAS } from "./constants";
import { scopedTranslation } from "./i18n";

describe("Incognito usage in the admin account view", () => {
  const e2e = useE2E("users/incognito-usage");
  e2e.it("bills the signed-in account and counts split debits once", async (fixtures) => {
    const { page, cleanup } = fixtures;
    const created = await createTestUser(fixtures.uniqueEmail("incognito-usage"));
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    const { user } = created.data;
    const walletIds: string[] = [];
    cleanup(async () => {
      await deleteTestUser(user.id);
      await db.delete(creditWallets).where(or(
        eq(creditWallets.deletedUserRef, deletedAccountReference(user.id)),
        inArray(creditWallets.id, walletIds),
      ));
    });

    const logger = createEndpointLogger(false, defaultLocale);
    const { t: creditsT } = creditsTranslation.scopedT(defaultLocale);
    const funded = await CreditRepository.addUserCredits(
      user.id, 500, "permanent", logger, creditsT,
    );
    expect(funded.success).toBe(true);
    const wallets = await db.select({
      id: creditWallets.id,
      leadId: creditWallets.leadId,
    }).from(creditWallets).where(or(
      eq(creditWallets.userId, user.id),
      eq(creditWallets.leadId, user.leadId),
    ));
    walletIds.push(...wallets.map(({ id }) => id));
    const guestWallet = wallets.find(({ leadId }) => leadId === user.leadId);
    expect(guestWallet).toBeDefined();
    if (!guestWallet) {
      return;
    }
    await db.update(creditWallets).set({ freeCreditsRemaining: 3 })
      .where(eq(creditWallets.id, guestWallet.id));

    const threadId = crypto.randomUUID();
    const model = ChatModelId.KIMI_K3_1_PRO;
    const charge = (folder: DefaultFolderId, id: string, cost: number) =>
      runWithChatCreditUsage(folder, id, user.leadId, { channel: CreditUsageChannel.WEB }, () =>
        CreditRepository.deductCreditsForModelUsage(user, cost, model, logger, creditsT, defaultLocale),
      );

    const result = await charge(DefaultFolderId.INCOGNITO, threadId, 200);
    expect(result.success && result.data.deducted).toBe(200);
    if (!result.success || !result.data.messageId) {
      return;
    }
    const debits = await db.select({
      userId: creditWallets.userId,
      leadId: creditWallets.leadId,
      metadata: creditTransactions.metadata,
    }).from(creditTransactions)
      .innerJoin(creditWallets, eq(creditWallets.id, creditTransactions.walletId))
      .where(eq(creditTransactions.messageId, result.data.messageId));
    expect(debits.some(({ userId }) => userId === user.id)).toBe(true);
    expect(debits.some(({ leadId }) => leadId === user.leadId)).toBe(true);
    for (const { metadata } of debits) {
      expect(metadata).toMatchObject({ channel: CreditUsageChannel.INCOGNITO, threadId });
    }

    expect((await charge(DefaultFolderId.INCOGNITO, threadId, 1)).success).toBe(true);
    expect((await charge(DefaultFolderId.INCOGNITO, crypto.randomUUID(), 1)).success).toBe(true);
    expect((await charge(DefaultFolderId.PRIVATE, crypto.randomUUID(), 1)).success).toBe(true);
    await runWithChatCreditUsage(DefaultFolderId.INCOGNITO, threadId, user.leadId, undefined, () =>
      runWithCreditUsageChannel({ channel: CreditUsageChannel.AI_TOOL, parentThreadId: threadId, toolCallId: "test" }, () =>
        CreditRepository.deductCreditsForFeature(user, 1, "test-tool", logger, creditsT, defaultLocale),
      ),
    );
    await db.insert(creditTransactions).values({
      walletId: guestWallet.id,
      amount: -1,
      balanceAfter: 0,
      type: CreditTransactionType.USAGE,
      modelId: model,
      messageId: crypto.randomUUID(),
      metadata: { cost: 1, channel: CreditUsageChannel.INCOGNITO, actorLeadId: user.leadId },
    });
    const usage = await readIncognitoUsage(user.id);
    expect(usage).toMatchObject({
      threads: 2,
      messages: 4,
      messagesWithoutThread: 1,
      messagesPerThread: 1.5,
      threadSizes: [{ messages: 2, threads: 1 }, { messages: 1, threads: 1 }],
      models: [{ modelId: model, messages: 4 }],
    });
    expect(usage.lastUsedAt).toBeInstanceOf(Date);
    expect((await readIncognitoUsage(user.id, new Date(Date.now() + 60_000))).messages).toBe(0);
    expect(await db.select({ id: creditTransactions.id }).from(creditTransactions).where(and(
      inArray(creditTransactions.walletId, walletIds),
      eq(creditTransactions.feature, "test-tool"),
    ))).toHaveLength(1);

    const { t } = scopedTranslation.scopedT(defaultLocale);
    await fixtures.loginAs(await resolveTestAdminUser());
    await fixtures.goto(
      `/tools/${USERS_VIEW_ALIAS}?arg.userId=${user.id}&arg.tab=activity`,
      defaultLocale,
    );
    const section = page.getByText(t("incognito.title"), { exact: true });
    if (!(await section.isVisible())) {
      const activity = page.getByRole("tab", { name: t("tabs.activity"), exact: true });
      await activity.click();
    }
    await section.waitFor();
    await page.getByText(t("incognito.messagesWithoutThread"), { exact: true }).waitFor();
    await page.getByText(t("incognito.lastUsed"), { exact: true }).scrollIntoViewIfNeeded();
    await page.screenshot({ path: ".tmp/incognito-usage-admin.png" });
  });
});
