import "server-only";

import { and, eq, inArray, isNull, or } from "drizzle-orm";
import { db } from "next-vibe/database";

import { companyMembers } from "@/companies/db";

import { exchangeRates } from "../../../db";

export const exchangeRateFields = {
  id: exchangeRates.id,
  baseCurrency: exchangeRates.baseCurrency,
  quoteCurrency: exchangeRates.quoteCurrency,
  rate: exchangeRates.rate,
  rateDate: exchangeRates.rateDate,
  source: exchangeRates.source,
};

export function exchangeRateVisibility(userId: string): ReturnType<typeof or> {
  return or(
    isNull(exchangeRates.companyId),
    inArray(
      exchangeRates.companyId,
      db
        .select({ companyId: companyMembers.companyId })
        .from(companyMembers)
        .where(
          and(
            eq(companyMembers.userId, userId),
            eq(companyMembers.isActive, true),
          ),
        ),
    ),
  );
}
