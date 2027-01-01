import "server-only";

import { and, eq, inArray, isNull, or, type SQL, sql } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { contactPartners } from "@/contacts/db";
import { PartnerKind } from "@/contacts/enum";
import { paymentBills } from "@/payment/db";

import { UNPAID_BILL } from "./overdue";

type Writer = Pick<typeof db, "select" | "insert" | "update">;

const plainName = (name: typeof contactPartners.name | string): SQL =>
  sql`lower(regexp_replace(btrim(${name}), '\\s+', ' ', 'g'))`;

/** The one active contact with this name; null when there is none or several. */
export async function findSupplierByName(
  tx: Writer,
  companyId: string,
  name: string,
): Promise<string | null> {
  const found = await tx
    .select({ id: contactPartners.id })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.companyId, companyId),
        eq(contactPartners.isActive, true),
        isNull(contactPartners.parentId),
        sql`${plainName(contactPartners.name)} = ${plainName(name)}`,
      ),
    )
    .limit(2);
  return found.length === 1 ? (found[0]?.id ?? null) : null;
}

const unlinkedBillsOf = (companyId: string, name: string): SQL | undefined =>
  and(
    eq(paymentBills.companyId, companyId),
    isNull(paymentBills.vendorId),
    sql`lower(regexp_replace(btrim(${paymentBills.supplierName}), '\\s+', ' ', 'g')) = ${plainName(name)}`,
  );

/** Bills that only carry the supplier's name belong to its contact from now on. */
export async function linkSupplierBills(
  tx: Writer,
  supplier: { id: string; companyId: string; name: string },
): Promise<void> {
  await tx
    .update(paymentBills)
    .set({
      vendorId: supplier.id,
      metadata: sql`coalesce(${paymentBills.metadata}, '{}'::jsonb) || ${JSON.stringify({ vendorId: supplier.id })}::jsonb`,
      updatedAt: new Date(),
    })
    .where(unlinkedBillsOf(supplier.companyId, supplier.name));
}

/** The contact of a bill's supplier, found by name or made from the bill. */
export async function supplierOfBill(
  tx: Writer,
  bill: Pick<
    typeof paymentBills.$inferSelect,
    "companyId" | "vendorId" | "supplierName" | "supplierVatNumber"
  >,
): Promise<string | null> {
  if (bill.vendorId) {
    return bill.vendorId;
  }
  const name = bill.supplierName.trim();
  const known = await findSupplierByName(tx, bill.companyId, name);
  const [created] = known
    ? [{ id: known }]
    : await tx
        .insert(contactPartners)
        .values({
          companyId: bill.companyId,
          kind: PartnerKind.COMPANY,
          name,
          vatNumber: bill.supplierVatNumber,
          isVendor: true,
          isCustomer: false,
        })
        .returning({ id: contactPartners.id });
  if (!created) {
    return null;
  }
  await linkSupplierBills(tx, {
    id: created.id,
    companyId: bill.companyId,
    name,
  });
  return created.id;
}

/**
 * The supplier's account on its unpaid bills. An account on a bill wins over
 * the contact's, so bills that carry their own move with the contact.
 */
export async function moveBillsToAccount(
  tx: Writer,
  supplier: { id: string; companyId: string },
  account: { iban: string; bic: string | null },
): Promise<void> {
  await tx
    .update(paymentBills)
    .set({
      metadata: sql`${paymentBills.metadata} || ${JSON.stringify({ creditorIban: account.iban, creditorBic: account.bic ?? "" })}::jsonb`,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(paymentBills.companyId, supplier.companyId),
        eq(paymentBills.vendorId, supplier.id),
        inArray(paymentBills.status, UNPAID_BILL),
        or(
          ...["creditorIban", "supplierIban", "iban"].map(
            (key) =>
              sql`coalesce(${paymentBills.metadata} ->> ${key}, '') <> ''`,
          ),
        ),
      ),
    );
}
