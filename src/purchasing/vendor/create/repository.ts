/**
 * Vendor Create Repository
 * Registers a new supplier vendor for a company
 */

import "server-only";

import { and, eq, isNull } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { PartnerAddressType, PartnerKind } from "@/contacts/enum";
import {
  normalizeVat,
  validatePartnerIdentifiers,
} from "@/contacts/partner/shared/checks";
import { taxRates } from "@/tax/db";

import { scopedTranslation } from "../../i18n";
import type {
  VendorCreateRequestOutput,
  VendorCreateResponseOutput,
} from "./definition";

export class VendorCreateRepository {
  static async createVendor(
    userId: string,
    data: VendorCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<VendorCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }

      // Created from an existing contact: its master data fills the gaps.
      const [source] = data.partnerId
        ? await db
            .select()
            .from(contactPartners)
            .where(
              and(
                eq(contactPartners.id, data.partnerId),
                eq(contactPartners.companyId, data.companyId),
              ),
            )
            .limit(1)
        : [];
      if (data.partnerId && !source) {
        return fail({
          message: t("vendorCreate.post.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const name = data.name ?? source?.name;
      if (!name) {
        return fail({
          message: t("vendorCreate.partnerId.nameRequired"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      // Same VAT ID rules and spelling as the address book, so the
      // supplier is matched to an existing partner instead of duplicated.
      const vatNumber = normalizeVat(data.vatNumber ?? source?.vatNumber);
      const identifiers = validatePartnerIdentifiers({ vatNumber }, locale);
      if (!identifiers.success) {
        return identifiers;
      }

      if (data.defaultTaxRateId) {
        const [rate] = await db
          .select({ id: taxRates.id })
          .from(taxRates)
          .where(
            and(
              eq(taxRates.id, data.defaultTaxRateId),
              eq(taxRates.companyId, data.companyId),
            ),
          )
          .limit(1);
        if (!rate) {
          return fail({
            message: t("vendorCreate.post.errors.validation.title"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
      }

      // A vendor is a contact partner with isVendor. An existing contact
      // (picked, or a top-level one with the same VAT ID) becomes the
      // supplier instead of a second record for the same company.
      const vendor = await db.transaction(async (tx) => {
        const [sameVat] =
          !source && vatNumber
            ? await tx
                .select()
                .from(contactPartners)
                .where(
                  and(
                    eq(contactPartners.companyId, data.companyId),
                    eq(contactPartners.vatNumber, vatNumber),
                    isNull(contactPartners.parentId),
                  ),
                )
                .limit(1)
            : [];
        const existing = source ?? sameVat;
        const values = {
          name,
          email: data.email ?? existing?.email ?? null,
          phone: data.phone ?? existing?.phone ?? null,
          website: data.website ?? existing?.website ?? null,
          vatNumber,
          taxId: data.taxId ?? existing?.taxId ?? null,
          addressLine1: data.addressLine1 ?? existing?.addressLine1 ?? null,
          addressLine2: data.addressLine2 ?? existing?.addressLine2 ?? null,
          city: data.city ?? existing?.city ?? null,
          region: data.region ?? existing?.region ?? null,
          postalCode: data.postalCode ?? existing?.postalCode ?? null,
          country: data.country ?? existing?.country ?? null,
          defaultCurrency:
            data.defaultCurrency ?? existing?.defaultCurrency ?? "EUR",
          vendorPaymentTermsDays:
            data.defaultPaymentTermsDays ??
            existing?.vendorPaymentTermsDays ??
            30,
          defaultTaxRateId:
            data.defaultTaxRateId ?? existing?.defaultTaxRateId ?? null,
          bankCounterpartyNames: [
            ...new Set([
              ...(existing?.bankCounterpartyNames ?? []),
              ...(data.bankCounterpartyNames ?? []),
            ]),
          ],
          isVendor: true,
          isActive: true,
        };
        if (existing) {
          const [updated] = await tx
            .update(contactPartners)
            .set({
              ...values,
              code: existing.code ?? data.code ?? null,
              notes: existing.notes ?? data.notes ?? null,
              updatedAt: new Date(),
            })
            .where(eq(contactPartners.id, existing.id))
            .returning();
          return updated;
        }
        const [inserted] = await tx
          .insert(contactPartners)
          .values({
            ...values,
            companyId: data.companyId,
            kind: PartnerKind.COMPANY,
            addressType: PartnerAddressType.CONTACT,
            code: data.code ?? null,
            notes: data.notes ?? null,
          })
          .returning();
        return inserted;
      });

      if (!vendor) {
        return fail({
          message: t("vendorCreate.post.errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      logger.info("Vendor created", {
        vendorId: vendor.id,
        companyId: data.companyId,
      });

      return success({
        id: vendor.id,
        nameResponse: vendor.name,
        codeResponse: vendor.code,
        emailResponse: vendor.email,
        isActive: vendor.isActive,
        partnerIdResponse: vendor.id,
        createdAt: vendor.createdAt,
      });
    } catch (error) {
      logger.error("Failed to create vendor", parseError(error));
      return fail({
        message: t("vendorCreate.post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
