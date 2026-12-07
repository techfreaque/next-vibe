/**
 * Vendor <-> contact partner sync
 * Every vendor is backed by a partner in the company's address book
 * (contact_partners, isVendor = true). Vendor writes upsert that partner;
 * partner edits mirror the shared fields back onto the vendor row.
 */

import "server-only";

import { and, eq, inArray, isNull, ne } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { type ContactPartner, contactPartners } from "@/contacts/db";
import { PartnerAddressType, PartnerKind } from "@/contacts/enum";

import { type PurchasingVendor, purchasingVendors } from "../db";

type Writer = Pick<typeof db, "select" | "insert" | "update">;

function partnerValuesFromVendor(vendor: PurchasingVendor): {
  name: string;
  email: string | null;
  phone: string | null;
  website: string | null;
  vatNumber: string | null;
  taxId: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  region: string | null;
  postalCode: string | null;
  country: string | null;
  defaultCurrency: string;
  vendorPaymentTermsDays: number | null;
  isVendor: true;
} {
  return {
    name: vendor.name,
    email: vendor.email,
    phone: vendor.phone,
    website: vendor.website,
    vatNumber: vendor.vatNumber,
    taxId: vendor.taxId,
    addressLine1: vendor.addressLine1,
    addressLine2: vendor.addressLine2,
    city: vendor.city,
    region: vendor.region,
    postalCode: vendor.postalCode,
    country: vendor.country,
    defaultCurrency: vendor.defaultCurrency,
    vendorPaymentTermsDays: vendor.defaultPaymentTermsDays,
    isVendor: true,
  };
}

/** Partner code only when no other partner of the company uses it. */
async function freeCode(
  tx: Writer,
  companyId: string,
  code: string | null,
  selfId: string | null,
): Promise<string | null> {
  if (!code) {
    return null;
  }
  const [taken] = await tx
    .select({ id: contactPartners.id })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.companyId, companyId),
        eq(contactPartners.code, code),
        selfId ? ne(contactPartners.id, selfId) : undefined,
      ),
    )
    .limit(1);
  return taken ? null : code;
}

/**
 * Create or refresh the partner behind a vendor and link it.
 * Without a link, an existing top-level partner of the same company with the
 * same VAT ID is reused (a customer that also supplies you). Idempotent.
 */
export async function upsertPartnerForVendor(
  tx: Writer,
  vendor: PurchasingVendor,
): Promise<string | null> {
  const values = partnerValuesFromVendor(vendor);
  if (vendor.partnerId) {
    const [linked] = await tx
      .update(contactPartners)
      .set({ ...values, updatedAt: new Date() })
      .where(
        and(
          eq(contactPartners.id, vendor.partnerId),
          eq(contactPartners.companyId, vendor.companyId),
        ),
      )
      .returning({ id: contactPartners.id });
    if (linked) {
      return linked.id;
    }
  }

  const [sameVat] = vendor.vatNumber
    ? await tx
        .select({ id: contactPartners.id })
        .from(contactPartners)
        .where(
          and(
            eq(contactPartners.companyId, vendor.companyId),
            eq(contactPartners.vatNumber, vendor.vatNumber),
            isNull(contactPartners.parentId),
          ),
        )
        .limit(1)
    : [];

  let partnerId: string;
  if (sameVat) {
    await tx
      .update(contactPartners)
      .set({ isVendor: true, updatedAt: new Date() })
      .where(eq(contactPartners.id, sameVat.id));
    partnerId = sameVat.id;
  } else {
    const [created] = await tx
      .insert(contactPartners)
      .values({
        ...values,
        companyId: vendor.companyId,
        kind: PartnerKind.COMPANY,
        addressType: PartnerAddressType.CONTACT,
        code: await freeCode(tx, vendor.companyId, vendor.code, null),
        notes: vendor.notes,
        isActive: vendor.isActive,
      })
      .returning({ id: contactPartners.id });
    if (!created) {
      return null;
    }
    partnerId = created.id;
  }
  await tx
    .update(purchasingVendors)
    .set({ partnerId })
    .where(eq(purchasingVendors.id, vendor.id));
  return partnerId;
}

/** Mirror a partner's shared fields onto the vendor rows linked to it. */
export async function syncVendorFromPartner(
  tx: Writer,
  partner: ContactPartner,
): Promise<void> {
  await tx
    .update(purchasingVendors)
    .set({
      name: partner.name,
      email: partner.email,
      phone: partner.phone,
      website: partner.website,
      vatNumber: partner.vatNumber,
      taxId: partner.taxId,
      addressLine1: partner.addressLine1,
      addressLine2: partner.addressLine2,
      city: partner.city,
      region: partner.region,
      postalCode: partner.postalCode,
      country: partner.country,
      ...(partner.defaultCurrency
        ? { defaultCurrency: partner.defaultCurrency }
        : {}),
      ...(partner.vendorPaymentTermsDays !== null
        ? { defaultPaymentTermsDays: partner.vendorPaymentTermsDays }
        : {}),
      isActive: partner.isActive,
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(purchasingVendors.partnerId, partner.id),
        eq(purchasingVendors.companyId, partner.companyId),
      ),
    );
}

/**
 * Link every vendor of the given companies that has no partner yet.
 * Safe to run on every vendor list: only unlinked rows are touched.
 */
export async function backfillVendorPartners(
  companyIds: readonly string[],
  logger: EndpointLogger,
): Promise<number> {
  if (companyIds.length === 0) {
    return 0;
  }
  const unlinked = await db
    .select()
    .from(purchasingVendors)
    .where(
      and(
        inArray(purchasingVendors.companyId, [...companyIds]),
        isNull(purchasingVendors.partnerId),
      ),
    );
  for (const vendor of unlinked) {
    await db.transaction(async (tx) => {
      // Re-read under lock so two concurrent lists never create twice.
      const [fresh] = await tx
        .select()
        .from(purchasingVendors)
        .where(eq(purchasingVendors.id, vendor.id))
        .for("update");
      if (fresh && !fresh.partnerId) {
        await upsertPartnerForVendor(tx, fresh);
      }
    });
  }
  if (unlinked.length > 0) {
    logger.info("Linked vendors to contact partners", {
      count: unlinked.length,
    });
  }
  return unlinked.length;
}
