import "server-only";

import { and, desc, eq } from "drizzle-orm";
import type { db } from "next-vibe/database";

import { type ContactPartner, contactPartners } from "../../db";
import { PartnerAddressType } from "../../enum";
import { partnerPatch } from "./write";

/** The invoice address that counts: the newest active one of the contact. */
export async function loadInvoiceAddress(
  reader: Pick<typeof db, "select">,
  contact: Pick<ContactPartner, "id" | "companyId">,
): Promise<ContactPartner | null> {
  const [row] = await reader
    .select()
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.parentId, contact.id),
        eq(contactPartners.companyId, contact.companyId),
        eq(contactPartners.addressType, PartnerAddressType.INVOICE),
        eq(contactPartners.isActive, true),
      ),
    )
    .orderBy(desc(contactPartners.updatedAt))
    .limit(1);
  return row ?? null;
}

/** As declared in fields.ts: undefined keeps a value, empty clears it. */
interface InvoiceAddressInput {
  invoiceName?: string;
  invoiceEmail?: string;
  invoiceAddressLine1?: string;
  invoiceAddressLine2?: string;
  invoicePostalCode?: string;
  invoiceCity?: string;
  invoiceCountry?: string;
}

/**
 * Saves the separate invoice address with its contact and returns it. Emptied,
 * the address is archived and invoices use the main address again.
 */
export async function saveInvoiceAddress(
  tx: Pick<typeof db, "select" | "insert" | "update">,
  contact: ContactPartner,
  input: InvoiceAddressInput,
  previousName = contact.name,
): Promise<ContactPartner | null> {
  // An address or a person of a company has no invoice address of its own.
  if (contact.parentId) {
    return null;
  }
  const current = await loadInvoiceAddress(tx, contact);
  const recipient = input.invoiceName?.trim();
  const patch = partnerPatch({
    // Without an own recipient the invoice goes to the contact itself.
    name:
      recipient ||
      (input.invoiceName !== undefined || current?.name === previousName
        ? contact.name
        : undefined),
    email: input.invoiceEmail,
    addressLine1: input.invoiceAddressLine1,
    addressLine2: input.invoiceAddressLine2,
    postalCode: input.invoicePostalCode,
    city: input.invoiceCity,
    country: input.invoiceCountry,
  });
  const unchanged = Object.entries(patch).every(
    ([key, value]) =>
      key === "updatedAt" ||
      value === undefined ||
      (key === "name" && value === current?.name) ||
      (!current && key === "name" && !recipient),
  );
  if (unchanged) {
    return current;
  }
  const next = { ...current, ...patch };
  // The country alone is only the suggestion of the form.
  const filled = Boolean(
    (recipient && recipient !== contact.name) ||
    next.email ||
    next.addressLine1 ||
    next.addressLine2 ||
    next.postalCode ||
    next.city,
  );
  if (current) {
    const [saved] = await tx
      .update(contactPartners)
      .set(filled ? patch : { ...patch, isActive: false })
      .where(eq(contactPartners.id, current.id))
      .returning();
    return filled ? (saved ?? null) : null;
  }
  if (!filled) {
    return null;
  }
  const [created] = await tx
    .insert(contactPartners)
    .values({
      ...patch,
      companyId: contact.companyId,
      parentId: contact.id,
      name: patch.name ?? contact.name,
      kind: contact.kind,
      addressType: PartnerAddressType.INVOICE,
      country: patch.country ?? contact.country,
      isCustomer: false,
      isVendor: false,
    })
    .returning();
  return created ?? null;
}
