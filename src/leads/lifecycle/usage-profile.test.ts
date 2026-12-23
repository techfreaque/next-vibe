import { eq } from "drizzle-orm";
import { ChatModelId, getChatModelById } from "next-vibe/agent/ai-stream/models";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { afterAll, describe, expect, it } from "vitest";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";

import { loadMostUsedChatModelName } from "./usage-profile";

const userIds: string[] = [];

async function makeUser(label: string): Promise<string> {
  const [u] = await db
    .insert(users)
    .values({
      email: `usage-profile-${label}-${Date.now()}@example.invalid`,
      password: "x",
      privateName: "Test",
      publicName: "Test",
      locale: defaultLocale,
      emailVerified: true,
    })
    .returning({ id: users.id });
  userIds.push(u.id);
  return u.id;
}

async function addUsage(
  userId: string,
  rows: Array<ChatModelId | null>,
): Promise<void> {
  const [wallet] = await db
    .insert(creditWallets)
    .values({ userId, balance: 0, freeCreditsRemaining: 0 })
    .returning({ id: creditWallets.id });
  for (const modelId of rows) {
    await db.insert(creditTransactions).values({
      walletId: wallet.id,
      amount: -1,
      balanceAfter: 0,
      type: CreditTransactionType.USAGE,
      modelId,
    });
  }
}

afterAll(async () => {
  for (const id of userIds) {
    await db.delete(creditWallets).where(eq(creditWallets.userId, id));
    await db.delete(users).where(eq(users.id, id));
  }
});

describe("loadMostUsedChatModelName", () => {
  it("returns the display name of the model with the most usage rows", async () => {
    const userId = await makeUser("most");
    await addUsage(userId, [
      ChatModelId.UNCENSORED_LM_V1_2,
      ChatModelId.GPT_5_MINI,
      ChatModelId.GPT_5_MINI,
      null,
    ]);
    expect(await loadMostUsedChatModelName(userId)).toBe(
      getChatModelById(ChatModelId.GPT_5_MINI).name,
    );
  });

  it("is null without usage rows, so the mail stays generic", async () => {
    const userId = await makeUser("none");
    await addUsage(userId, [null]);
    expect(await loadMostUsedChatModelName(userId)).toBeNull();
    expect(await loadMostUsedChatModelName(await makeUser("nowallet"))).toBeNull();
  });
});
