/**
 * What a returning reader used most, for mail personalization. Billing
 * metadata only: credit ledger usage rows (model id), never chat content.
 */

import "server-only";

import { and, desc, eq, isNotNull, sql } from "drizzle-orm";
import {
  ChatModelId,
  getChatModelById,
} from "next-vibe/agent/ai-stream/models";
import { db } from "next-vibe/database";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";

/**
 * Display name of the chat model this account paid for most often (by number
 * of usage rows), or null when there is no usage or the model no longer
 * resolves. Callers must treat null as "no personalization".
 */
export async function loadMostUsedChatModelName(
  userId: string,
): Promise<string | null> {
  const rows = await db
    .select({
      modelId: creditTransactions.modelId,
      uses: sql<number>`count(*)`.mapWith(Number),
    })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditWallets.id, creditTransactions.walletId))
    .where(
      and(
        eq(creditWallets.userId, userId),
        eq(creditTransactions.type, CreditTransactionType.USAGE),
        isNotNull(creditTransactions.modelId),
      ),
    )
    .groupBy(creditTransactions.modelId)
    .orderBy(desc(sql`count(*)`));
  for (const row of rows) {
    // Rows of other model kinds (image, voice) match no chat id and are skipped.
    for (const id of Object.values(ChatModelId)) {
      if (id === row.modelId) {
        const option = getChatModelById(id);
        return option.id === id ? option.name : null;
      }
    }
  }
  return null;
}
