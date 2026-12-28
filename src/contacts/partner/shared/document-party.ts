/**
 * Partner -> legal party snapshot
 * Used at invoice issue (tax/compliance/invoice-issue.ts) and by sales to
 * capture the customer exactly as the invoice shows it.
 */

import "server-only";

import { and, desc, eq } from "drizzle-orm";
import type { db } from "next-vibe/database";

import type { PartySnapshot } from "@/tax/compliance/legal-snapshot";

import { type ContactPartner, contactPartners } from "../../db";
import { PartnerAddressType } from "../../enum";

type Reader = Pick<typeof db, "select">;

async function loadPartner(
  reader: Reader,
  partnerId: string,
  companyId: string,
): Promise<ContactPartner | null> {
  const [row] = await reader
    .select()
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.id, partnerId),
        eq(contactPartners.companyId, companyId),
      ),
    )
    .limit(1);
  return row ?? null;
}

function hasAddress(partner: ContactPartner): boolean {
  return Boolean(partner.addressLine1 || partner.city || partner.postalCode);
}

/**
 * Legal customer party for a partner of `companyId`.
 * The commercial entity (the partner, or its parent company when a person or
 * address was picked) gives the legal name; its INVOICE address child, when
 * one exists, gives the billing address, email and any child-level tax IDs.
 * Returns null when the partner does not belong to the company.
 */
export async function loadPartnerParty(
  reader: Reader,
  partnerId: string,
  companyId: string,
): Promise<PartySnapshot | null> {
  const picked = await loadPartner(reader, partnerId, companyId);
  if (!picked) {
    return null;
  }
  const commercial = picked.parentId
    ? ((await loadPartner(reader, picked.parentId, companyId)) ?? picked)
    : picked;

  let billing: ContactPartner | null =
    picked.parentId && picked.addressType === PartnerAddressType.INVOICE
      ? picked
      : null;
  if (!billing) {
    const [invoiceChild] = await reader
      .select()
      .from(contactPartners)
      .where(
        and(
          eq(contactPartners.parentId, commercial.id),
          eq(contactPartners.companyId, companyId),
          eq(contactPartners.addressType, PartnerAddressType.INVOICE),
          eq(contactPartners.isActive, true),
        ),
      )
      .orderBy(desc(contactPartners.updatedAt))
      .limit(1);
    billing = invoiceChild ?? null;
  }

  const address = billing && hasAddress(billing) ? billing : commercial;
  return {
    name: commercial.name,
    addressLine1: address.addressLine1,
    addressLine2: address.addressLine2,
    city: address.city,
    postalCode: address.postalCode,
    country: address.country ?? commercial.country,
    registrationNumber:
      billing?.registrationNumber ?? commercial.registrationNumber,
    taxId: billing?.taxId ?? commercial.taxId,
    vatNumber: billing?.vatNumber ?? commercial.vatNumber,
    email: billing?.email ?? commercial.email,
    phone: billing?.phone ?? commercial.phone,
  };
}
