/**
 * Vendor Create Repository
 * Registers a new supplier vendor for a company
 */

import "server-only";

import { and, eq } from "drizzle-orm";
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
import {
  normalizeVat,
  validatePartnerIdentifiers,
} from "@/contacts/partner/shared";
import { taxRates } from "@/tax/db";

import { purchasingVendors } from "../../db";
import { scopedTranslation } from "../../i18n";
import { upsertPartnerForVendor } from "../partner-sync";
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

      const vendor = await db.transaction(async (tx) => {
        const [inserted] = await tx
          .insert(purchasingVendors)
          .values({
            companyId: data.companyId,
            partnerId: source?.id ?? null,
            name,
            code: data.code ?? null,
            email: data.email ?? source?.email ?? null,
            phone: data.phone ?? source?.phone ?? null,
            website: data.website ?? source?.website ?? null,
            vatNumber,
            taxId: data.taxId ?? source?.taxId ?? null,
            addressLine1: data.addressLine1 ?? source?.addressLine1 ?? null,
            addressLine2: data.addressLine2 ?? source?.addressLine2 ?? null,
            city: data.city ?? source?.city ?? null,
            region: data.region ?? source?.region ?? null,
            postalCode: data.postalCode ?? source?.postalCode ?? null,
            country: data.country ?? source?.country ?? null,
            defaultCurrency:
              data.defaultCurrency ?? source?.defaultCurrency ?? "EUR",
            defaultPaymentTermsDays:
              data.defaultPaymentTermsDays ??
              source?.vendorPaymentTermsDays ??
              30,
            defaultTaxRateId: data.defaultTaxRateId ?? null,
            bankCounterpartyNames: [
              ...new Set(data.bankCounterpartyNames ?? []),
            ],
            notes: data.notes ?? null,
          })
          .returning();
        if (!inserted) {
          return undefined;
        }
        // Keep the shared contact master in step (isVendor, same details).
        const partnerId = await upsertPartnerForVendor(tx, inserted);
        return { ...inserted, partnerId };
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
        partnerId: vendor.partnerId,
      });

      return success({
        id: vendor.id,
        nameResponse: vendor.name,
        codeResponse: vendor.code,
        emailResponse: vendor.email,
        isActive: vendor.isActive,
        partnerIdResponse: vendor.partnerId,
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
