/**
 * Contacts partner shared server helpers
 * Company access, identifier validation and value normalisation used by
 * every partner endpoint and by the vendor master sync.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import type { CompanyMember } from "@/companies/db";
import { CompanyAuthRepository } from "@/companies/repository";
import { isLeitwegId, looksLikeLeitwegId } from "@/finance/e-invoice/leitweg";
import {
  isValidIban,
  normalizeIban,
} from "@/payment/bill/payment-batch/sepa-pain001";
import { paymentTerms } from "@/payment/payment-terms/db";
import { salesPricelists } from "@/sales/db";
import {
  checkEuVatId,
  isEuCountry,
  normalizeIdentifier,
  vatIdCountry,
} from "@/tax/compliance/identifiers";

import { type ContactPartner, contactPartners } from "../../db";
import {
  PartnerAddressType,
  type PartnerAddressTypeValue,
  PartnerKind,
} from "../../enum";
import { scopedTranslation } from "../../i18n";

type Reader = Pick<typeof db, "select">;

/** Empty strings clear a stored value; undefined keeps it. */
export function clean(value: string | null | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export function cleanOptional(
  value: string | null | undefined,
): string | null | undefined {
  return value === undefined ? undefined : clean(value);
}

export function normalizeVat(value: string | null | undefined): string | null {
  return normalizeIdentifier(clean(value));
}

export function normalizeIbanValue(
  value: string | null | undefined,
): string | null {
  const trimmed = clean(value);
  return trimmed ? normalizeIban(trimmed) : null;
}

/**
 * EU VAT IDs must match the format of their country (SK uses the VIES
 * mod 11 rule). Non-EU tax IDs (CHE..., GB...) are stored as entered.
 * IBANs must pass ISO 7064 mod 97-10.
 */
export function validatePartnerIdentifiers(
  input: {
    vatNumber?: string | null;
    iban?: string | null;
    email?: string | null;
    eInvoiceReference?: string | null;
  },
  locale: CountryLanguage,
): ResponseType<true> {
  const { t } = scopedTranslation.scopedT(locale);
  const email = clean(input.email);
  if (email && !z.email().safeParse(email).success) {
    return fail({
      message: t("errors.invalidEmail", { value: email }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  const vat = normalizeVat(input.vatNumber);
  if (vat) {
    const prefix = vatIdCountry(vat);
    // vatIdCountry maps the Greek EL prefix to GR.
    if (isEuCountry(prefix) && checkEuVatId(vat) !== "ok") {
      return fail({
        message: t("errors.invalidVat", { value: vat }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
  }
  // Order numbers pass as typed; only a mistyped Leitweg-ID is refused.
  const reference = clean(input.eInvoiceReference);
  if (reference && looksLikeLeitwegId(reference) && !isLeitwegId(reference)) {
    return fail({
      message: t("errors.invalidLeitweg", { value: reference }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  const iban = clean(input.iban);
  if (iban && !isValidIban(iban)) {
    return fail({
      message: t("errors.invalidIban", { value: iban }),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  return success(true);
}

/** Load a partner and verify the caller's company role. */
export async function requirePartnerAccess(
  userId: string,
  partnerId: string,
  minimumRole: CompanyMember["role"],
  logger: EndpointLogger,
  locale: CountryLanguage,
  reader: Reader,
): Promise<ResponseType<{ partner: ContactPartner; member: CompanyMember }>> {
  const { t } = scopedTranslation.scopedT(locale);
  const [partner] = await reader
    .select()
    .from(contactPartners)
    .where(eq(contactPartners.id, partnerId))
    .limit(1);
  if (!partner) {
    return fail({
      message: t("errors.notFound.title"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  const member = await CompanyAuthRepository.requireMember(
    userId,
    partner.companyId,
    null,
    logger,
    locale,
    reader,
  );
  if (!member.success) {
    // Hide other companies' contacts entirely.
    return fail({
      message: t("errors.notFound.title"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  const allowed = await CompanyAuthRepository.requireMember(
    userId,
    partner.companyId,
    minimumRole,
    logger,
    locale,
    reader,
  );
  if (!allowed.success) {
    return fail({
      message: t("errors.forbidden.title"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
  return success({ partner, member: allowed.data });
}

/**
 * A parent is a contact of the same company that has no parent itself. A
 * company takes people and addresses, a private person only addresses.
 */
export async function validateParent(
  reader: Reader,
  parentId: string | null | undefined,
  companyId: string,
  selfId: string | null,
  addressType: typeof PartnerAddressTypeValue,
  locale: CountryLanguage,
): Promise<ResponseType<true>> {
  if (!parentId) {
    return success(true);
  }
  const { t } = scopedTranslation.scopedT(locale);
  const [parent] = await reader
    .select({
      id: contactPartners.id,
      kind: contactPartners.kind,
      parentId: contactPartners.parentId,
    })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.id, parentId),
        eq(contactPartners.companyId, companyId),
      ),
    )
    .limit(1);
  // One level only: a partner with own contacts or addresses cannot
  // move under a parent.
  const [child] = selfId
    ? await reader
        .select({ id: contactPartners.id })
        .from(contactPartners)
        .where(eq(contactPartners.parentId, selfId))
        .limit(1)
    : [];
  if (!parent || child || parent.id === selfId || parent.parentId !== null) {
    return fail({
      message: t("errors.invalidParent"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  if (
    parent.kind !== PartnerKind.COMPANY &&
    addressType === PartnerAddressType.CONTACT
  ) {
    return fail({
      message: t("errors.personParent"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  return success(true);
}

/** Unique (company, code) violation from Postgres. */
export function isDuplicateCodeError(error: Error): boolean {
  const text = `${error.message} ${error.cause instanceof Error ? error.cause.message : ""}`;
  return text.includes("uq_contact_partners_company_code");
}

export function partnerConflict(
  code: string | null,
  locale: CountryLanguage,
): ResponseType<never> {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({
    message: t("errors.duplicateCode", { code: code ?? "" }),
    errorType: ErrorResponseTypes.CONFLICT,
  });
}

/**
 * The picked pricelist and payment terms belong to the contact's company and
 * are active. Undefined and null (clear) pass.
 */
export async function validatePricingReferences(
  client: Pick<typeof db, "select">,
  companyId: string,
  input: {
    pricelistId?: string | null;
    customerPaymentTermsId?: string | null;
    vendorPaymentTermsId?: string | null;
  },
  locale: CountryLanguage,
): Promise<ResponseType<true>> {
  const { t } = scopedTranslation.scopedT(locale);
  const invalid = fail({
    message: t("errors.invalidTermsReference"),
    errorType: ErrorResponseTypes.NOT_FOUND,
  });
  if (input.pricelistId) {
    const [pricelist] = await client
      .select({ id: salesPricelists.id })
      .from(salesPricelists)
      .where(
        and(
          eq(salesPricelists.id, input.pricelistId),
          eq(salesPricelists.companyId, companyId),
          eq(salesPricelists.isActive, true),
        ),
      )
      .limit(1);
    if (!pricelist) {
      return invalid;
    }
  }
  const termIds = [
    input.customerPaymentTermsId,
    input.vendorPaymentTermsId,
  ].filter((id): id is string => Boolean(id));
  for (const termId of termIds) {
    const [term] = await client
      .select({ id: paymentTerms.id })
      .from(paymentTerms)
      .where(
        and(
          eq(paymentTerms.id, termId),
          eq(paymentTerms.companyId, companyId),
          eq(paymentTerms.isActive, true),
        ),
      )
      .limit(1);
    if (!term) {
      return invalid;
    }
  }
  return success(true);
}
