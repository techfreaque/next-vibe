import "server-only";

import { eq } from "drizzle-orm";
import { db } from "next-vibe/database";
import { userLeadLinks } from "next-vibe/identity/lead/db";

import { creditWallets } from "./db";

/**
 * Wallets an account spends from: its own and those of its linked leads.
 * Filter the ledger by these ids. An OR over the joined wallets cannot use the
 * wallet index and reads every usage row.
 */
export async function accountWalletIds(userId: string): Promise<string[]> {
  const [own, leadWallets] = await Promise.all([
    db
      .select({ id: creditWallets.id })
      .from(creditWallets)
      .where(eq(creditWallets.userId, userId)),
    db
      .select({ id: creditWallets.id })
      .from(userLeadLinks)
      .innerJoin(creditWallets, eq(creditWallets.leadId, userLeadLinks.leadId))
      .where(eq(userLeadLinks.userId, userId)),
  ]);
  return [...new Set([...own, ...leadWallets].map((wallet) => wallet.id))];
}
