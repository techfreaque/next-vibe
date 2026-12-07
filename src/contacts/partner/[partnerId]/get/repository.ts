/**
 * Partner Get Repository
 */

import "server-only";

import { and, asc, count, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { paymentBills, paymentEstimates, paymentInvoices } from "@/payment/db";
import { termNameFor } from "@/payment/payment-terms/shared";
import { purchasingVendors } from "@/purchasing/db";
import { salesPricelists } from "@/sales/db";

import { contactPartners } from "../../../db";
import { scopedTranslation } from "../../../i18n";
import { requirePartnerAccess } from "../../shared";
import type { PartnerGetResponseOutput } from "./definition";

const writerRoles = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
  CompanyMemberRole.MEMBER,
];

export class PartnerGetRepository {
  static async getPartner(
    userId: string,
    partnerId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PartnerGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await requirePartnerAccess(
        userId,
        partnerId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
        db,
      );
      if (!access.success) {
        return access;
      }
      const { partner, member } = access.data;

      const [[company], [parent], children, [quotes], [invoices], [vendor]] =
        await Promise.all([
          db
            .select({ name: companies.name })
            .from(companies)
            .where(eq(companies.id, partner.companyId))
            .limit(1),
          partner.parentId
            ? db
                .select({ name: contactPartners.name })
                .from(contactPartners)
                .where(eq(contactPartners.id, partner.parentId))
                .limit(1)
            : Promise.resolve([]),
          db
            .select({
              id: contactPartners.id,
              kind: contactPartners.kind,
              addressType: contactPartners.addressType,
              name: contactPartners.name,
              jobTitle: contactPartners.jobTitle,
              email: contactPartners.email,
              phone: contactPartners.phone,
              addressLine1: contactPartners.addressLine1,
              postalCode: contactPartners.postalCode,
              city: contactPartners.city,
              country: contactPartners.country,
              isActive: contactPartners.isActive,
            })
            .from(contactPartners)
            .where(
              and(
                eq(contactPartners.parentId, partner.id),
                eq(contactPartners.companyId, partner.companyId),
              ),
            )
            .orderBy(
              asc(contactPartners.addressType),
              asc(contactPartners.name),
            ),
          db
            .select({ value: count() })
            .from(paymentEstimates)
            .where(
              and(
                eq(paymentEstimates.partnerId, partner.id),
                eq(paymentEstimates.companyId, partner.companyId),
              ),
            ),
          db
            .select({ value: count() })
            .from(paymentInvoices)
            .where(
              and(
                eq(paymentInvoices.partnerId, partner.id),
                eq(paymentInvoices.companyId, partner.companyId),
              ),
            ),
          db
            .select({ id: purchasingVendors.id })
            .from(purchasingVendors)
            .where(
              and(
                eq(purchasingVendors.partnerId, partner.id),
                eq(purchasingVendors.companyId, partner.companyId),
              ),
            )
            .limit(1),
        ]);

      const [bills] = vendor
        ? await db
            .select({ value: count() })
            .from(paymentBills)
            .where(
              and(
                eq(paymentBills.vendorId, vendor.id),
                eq(paymentBills.companyId, partner.companyId),
              ),
            )
        : [];

      const [pricelist] = partner.pricelistId
        ? await db
            .select({ name: salesPricelists.name })
            .from(salesPricelists)
            .where(
              and(
                eq(salesPricelists.id, partner.pricelistId),
                eq(salesPricelists.companyId, partner.companyId),
              ),
            )
        : [];
      const [customerTermsName, vendorTermsName] = await Promise.all([
        termNameFor(db, partner.customerPaymentTermsId, locale),
        termNameFor(db, partner.vendorPaymentTermsId, locale),
      ]);

      return success({
        ...partner,
        pricelistName: pricelist?.name ?? null,
        customerPaymentTermsName: customerTermsName,
        vendorPaymentTermsName: vendorTermsName,
        companyName: company?.name ?? null,
        parentName: parent?.name ?? null,
        children,
        quoteCount: quotes?.value ?? 0,
        invoiceCount: invoices?.value ?? 0,
        billCount: bills?.value ?? 0,
        vendorId: vendor?.id ?? null,
        canEdit: writerRoles.some((role) => role === member.role),
      });
    } catch (error) {
      logger.error("Failed to load contact partner", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
