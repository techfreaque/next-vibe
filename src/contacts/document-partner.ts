/**
 * Customer partner on sales documents (quotes, invoices)
 * Checks the picked partner belongs to the document's company and returns
 * the values a draft prefills: name, email, payment terms, pricelist,
 * currency.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { contactPartners } from "./db";

type Writer = Pick<typeof db, "select" | "update">;

export interface DocumentCustomer {
  id: string;
  name: string;
  email: string | null;
  customerPaymentTermsDays: number | null;
  /** Payment terms with instalments; wins over the days field. */
  customerPaymentTermsId: string | null;
  pricelistId: string | null;
  defaultCurrency: string | null;
}

/**
 * Null when the partner is not in the company (callers answer NOT_FOUND).
 * Using a partner on a sales document marks it as a customer (Odoo does the
 * same with its customer rank), so it shows under the customer filter.
 */
export async function resolveDocumentCustomer(
  tx: Writer,
  partnerId: string,
  companyId: string,
): Promise<DocumentCustomer | null> {
  const [partner] = await tx
    .select({
      id: contactPartners.id,
      name: contactPartners.name,
      email: contactPartners.email,
      isCustomer: contactPartners.isCustomer,
      customerPaymentTermsDays: contactPartners.customerPaymentTermsDays,
      customerPaymentTermsId: contactPartners.customerPaymentTermsId,
      pricelistId: contactPartners.pricelistId,
      defaultCurrency: contactPartners.defaultCurrency,
    })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.id, partnerId),
        eq(contactPartners.companyId, companyId),
        // Archived partners take no new quotes or invoices.
        eq(contactPartners.isActive, true),
      ),
    )
    .limit(1);
  if (!partner) {
    return null;
  }
  if (!partner.isCustomer) {
    await tx
      .update(contactPartners)
      .set({ isCustomer: true, updatedAt: new Date() })
      .where(eq(contactPartners.id, partner.id));
  }
  return {
    id: partner.id,
    name: partner.name,
    email: partner.email,
    customerPaymentTermsDays: partner.customerPaymentTermsDays,
    customerPaymentTermsId: partner.customerPaymentTermsId,
    pricelistId: partner.pricelistId,
    defaultCurrency: partner.defaultCurrency,
  };
}

/** Due date from the partner's customer payment terms, counted from `from`. */
export function dueDateFromTerms(
  from: Date,
  termsDays: number | null,
): Date | null {
  if (termsDays === null) {
    return null;
  }
  const due = new Date(from);
  due.setUTCHours(0, 0, 0, 0);
  due.setUTCDate(due.getUTCDate() + termsDays);
  return due;
}
