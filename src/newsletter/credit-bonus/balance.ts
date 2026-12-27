import "server-only";

import { sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation } from "@/credits/i18n";
import { userPoolLeadIdsSql } from "@/credits/pool-members";
import { CreditRepository } from "@/credits/repository";

/** Read the same settled allowance and spendable balance that the wallet shows. */
export async function readNewsletterCreditBalance(
  user: JwtPrivatePayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
  publishUpdate = false,
): Promise<{ applied: boolean; total: number } | null> {
  const { t } = scopedTranslation.scopedT(locale);
  const balance = await CreditRepository.getCreditBalanceForUser(
    user,
    locale,
    logger,
    t,
  );
  if (!balance.success) {
    return null;
  }
  if (publishUpdate) {
    CreditRepository.publishBalanceUpdate(user, balance.data, logger);
  }
  return {
    applied: balance.data.newsletterBonusApplied === true,
    total: balance.data.total,
  };
}

/** A link can confirm an address without opening the account's wallet. */
export async function ownsNewsletterSubscription(
  userId: string,
  subscription: { userId: string | null; leadId: string | null },
): Promise<boolean> {
  if (subscription.userId !== null) {
    return subscription.userId === userId;
  }
  if (subscription.leadId === null) {
    return false;
  }
  const { rows } = await db.execute<{ owned: boolean }>(sql`
    SELECT EXISTS (
      SELECT 1 FROM (${userPoolLeadIdsSql(userId)}) AS members
      WHERE members.lead_id = ${subscription.leadId}::uuid
    ) AS owned
  `);
  return rows[0]?.owned === true;
}
