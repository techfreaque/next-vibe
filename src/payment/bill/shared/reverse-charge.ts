import "server-only";

import { and, eq } from "drizzle-orm";
import type { db } from "next-vibe/database";
import { z } from "zod";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";
import { contactPartners } from "@/contacts/db";
import { isEuCountry } from "@/tax/compliance/identifiers";

import type { paymentBills } from "../../db";

const billVendor = z.object({ vendorId: z.uuid() });

export async function getBillReverseChargeSupplier(
  tx: typeof db | LedgerTransaction,
  bill: typeof paymentBills.$inferSelect,
): Promise<{ automatic: boolean; scope: "eu" | "thirdCountry" | null }> {
  const vendorId = billVendor.safeParse(bill.metadata).data?.vendorId;
  if (!vendorId) {
    return { automatic: false, scope: null };
  }
  const [vendor] = await tx
    .select({
      country: contactPartners.country,
      automatic: contactPartners.reverseChargeServices,
    })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.companyId, bill.companyId),
        eq(contactPartners.isVendor, true),
        eq(contactPartners.id, vendorId),
      ),
    );
  const country = vendor?.country?.trim().toUpperCase();
  return {
    automatic: vendor?.automatic ?? false,
    scope:
      country && /^[A-Z]{2}$/u.test(country) && country !== "DE"
        ? isEuCountry(country)
          ? "eu"
          : "thirdCountry"
        : null,
  };
}
