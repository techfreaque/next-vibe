/**
 * Customer partner on sales documents (quotes, invoices, orders, deals)
 * Checks the picked partner belongs to the document's company and returns
 * the values a draft prefills: name, email, payment terms, pricelist,
 * currency. A picked platform account (Contacts lists users from the users
 * table) resolves to the one contact record linked to that user, so the
 * customer stays the user and is never copied into a second customer list.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";

import { contactPartners } from "../../db";
import { PartnerKind } from "../../enum";
import { platformSellerCompanyIds } from "./platform-users";

type Writer = Pick<
  typeof db,
  "select" | "selectDistinct" | "insert" | "update"
>;

/**
 * Partner id for a picked customer: the partner itself, or for a platform
 * account the contact record linked to it (created on first use, at most one
 * per company and account). Only a company that sells the platform reaches
 * user accounts. Null when the id is neither.
 */
export async function customerPartnerIdFor(
  tx: Writer,
  companyId: string,
  pickedId: string,
): Promise<string | null> {
  const [partner] = await tx
    .select({ id: contactPartners.id })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.id, pickedId),
        eq(contactPartners.companyId, companyId),
      ),
    )
    .limit(1);
  if (partner) {
    return partner.id;
  }
  const [sellerId] = await platformSellerCompanyIds(tx, [companyId]);
  if (!sellerId) {
    return null;
  }
  const [user] = await tx
    .select({
      id: users.id,
      email: users.email,
      privateName: users.privateName,
      publicName: users.publicName,
    })
    .from(users)
    .where(eq(users.id, pickedId))
    .limit(1);
  if (!user) {
    return null;
  }
  const name = user.privateName.trim() || user.publicName.trim() || user.email;
  await tx
    .insert(contactPartners)
    .values({
      companyId,
      kind: PartnerKind.PERSON,
      name,
      email: user.email,
      userId: user.id,
      isCustomer: true,
    })
    .onConflictDoNothing();
  const [linked] = await tx
    .select({ id: contactPartners.id })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.companyId, companyId),
        eq(contactPartners.userId, user.id),
      ),
    )
    .limit(1);
  return linked?.id ?? null;
}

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
  pickedId: string,
  companyId: string,
): Promise<DocumentCustomer | null> {
  const partnerId = await customerPartnerIdFor(tx, companyId, pickedId);
  if (!partnerId) {
    return null;
  }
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

/**
 * Ordering from or booking a bill of a contact makes it a supplier, the same
 * way a quote makes it a customer. Unknown or archived contacts stay as they
 * are; the caller's own check refuses them.
 */
export async function markPartnerAsSupplier(
  tx: Writer,
  companyId: string,
  partnerId: string,
): Promise<void> {
  await tx
    .update(contactPartners)
    .set({ isVendor: true, updatedAt: new Date() })
    .where(
      and(
        eq(contactPartners.id, partnerId),
        eq(contactPartners.companyId, companyId),
        eq(contactPartners.isActive, true),
        eq(contactPartners.isVendor, false),
      ),
    );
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
