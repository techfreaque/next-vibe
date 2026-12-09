import "server-only";

import { and, eq } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { bankFeedMappings } from "./db";
import { bankPrivacySettings } from "./privacy/db";
import { BANK_WINDOW_DAYS, BANK_WINDOWS_PER_RUN } from "./window";

type Writer = Pick<typeof db, "select" | "insert">;

/**
 * Days of history one sync reaches: every window but the first re-reads seven days, so four
 * 92-day windows end today when the feed starts 346 days back (just under the year banks serve
 * right after authorization).
 */
const FIRST_IMPORT_DAYS =
  BANK_WINDOW_DAYS * BANK_WINDOWS_PER_RUN - 7 * (BANK_WINDOWS_PER_RUN - 1) - 1;

/** First booking day for a feed connected today: as far back as the first sync reaches. */
export function defaultFeedStartDay(now: Date): string {
  return new Date(now.getTime() - FIRST_IMPORT_DAYS * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

/**
 * Binds a consented bank account to a ledger bank account and stores the privacy mode the owner
 * already chose with the bank login type: a personal login is a mixed account (unknown movements
 * wait in the review inbox), a business login sends everything to accounting.
 * Returns false when the account or the ledger account is bound to something else already.
 */
export async function bindBankFeed(
  tx: Writer,
  input: {
    companyId: string;
    consentAccountId: string;
    actorId: string;
    accountId: string;
    startDay: string;
    personal: boolean;
  },
): Promise<boolean> {
  const [ledgerTaken] = await tx
    .select({ id: bankFeedMappings.id })
    .from(bankFeedMappings)
    .where(
      and(
        eq(bankFeedMappings.companyId, input.companyId),
        eq(bankFeedMappings.accountId, input.accountId),
      ),
    )
    .limit(1);
  if (ledgerTaken) {
    return false;
  }
  const [mapping] = await tx
    .insert(bankFeedMappings)
    .values({
      companyId: input.companyId,
      consentAccountId: input.consentAccountId,
      actorId: input.actorId,
      accountId: input.accountId,
      startDay: input.startDay,
    })
    .onConflictDoNothing()
    .returning({ id: bankFeedMappings.id });
  if (!mapping) {
    return false;
  }
  await ensureFeedPrivacy(tx, mapping.id, input.personal);
  return true;
}

/** Stores the default privacy policy for a feed that has none yet. */
export async function ensureFeedPrivacy(
  tx: Pick<typeof db, "insert">,
  mappingId: string,
  personal: boolean,
): Promise<void> {
  await tx
    .insert(bankPrivacySettings)
    .values({ mappingId, mode: personal ? "mixed" : "business" })
    .onConflictDoNothing();
}
