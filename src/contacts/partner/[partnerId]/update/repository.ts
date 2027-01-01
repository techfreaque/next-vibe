/**
 * Partner Update Repository
 */

import "server-only";

import { eq } from "drizzle-orm";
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

import { CompanyMemberRole } from "@/companies/enum";
import { moveBillsToAccount } from "@/payment/bill/shared/supplier";

import { type ContactPartner, contactPartners } from "../../../db";
import { scopedTranslation } from "../../../i18n";
import {
  isDuplicateCodeError,
  partnerConflict,
  requirePartnerAccess,
  validateParent,
  validatePartnerIdentifiers,
  validatePricingReferences,
} from "../../shared/checks";
import { saveInvoiceAddress } from "../../shared/invoice-address";
import { partnerPatch, partnerSummary } from "../../shared/write";
import type {
  PartnerUpdateRequestOutput,
  PartnerUpdateResponseOutput,
} from "./definition";

function addressLine(row: ContactPartner): string | null {
  return (
    [
      row.addressLine1,
      row.addressLine2,
      [row.postalCode, row.city].filter(Boolean).join(" "),
    ]
      .filter(Boolean)
      .join(", ") || null
  );
}

export class PartnerUpdateRepository {
  static async updatePartner(
    userId: string,
    partnerId: string,
    data: PartnerUpdateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PartnerUpdateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await requirePartnerAccess(
        userId,
        partnerId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
        db,
      );
      if (!access.success) {
        return access;
      }
      const { partner } = access.data;
      const identifiers = validatePartnerIdentifiers(data, locale);
      if (!identifiers.success) {
        return identifiers;
      }
      const parent = await validateParent(
        db,
        data.parentId,
        partner.companyId,
        partner.id,
        data.addressType ?? partner.addressType,
        locale,
      );
      if (!parent.success) {
        return parent;
      }
      const pricing = await validatePricingReferences(
        db,
        partner.companyId,
        data,
        locale,
      );
      if (!pricing.success) {
        return pricing;
      }

      return await db.transaction(async (tx) => {
        const [row] = await tx
          .update(contactPartners)
          .set(partnerPatch(data))
          .where(eq(contactPartners.id, partner.id))
          .returning();
        if (!row) {
          return fail({
            message: t("errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        if (row.iban && row.iban !== partner.iban) {
          await moveBillsToAccount(tx, row, { iban: row.iban, bic: row.bic });
        }
        const invoiceAddress = await saveInvoiceAddress(
          tx,
          row,
          data,
          partner.name,
        );
        logger.info("Contact partner updated", { partnerId: row.id });
        return success({
          partner: partnerSummary(row),
          savedPhone: row.phone,
          savedAddress: addressLine(row),
          savedInvoiceAddress: invoiceAddress
            ? [
                invoiceAddress.name === row.name ? null : invoiceAddress.name,
                addressLine(invoiceAddress),
                invoiceAddress.email,
              ]
                .filter(Boolean)
                .join(" · ")
            : null,
        });
      });
    } catch (error) {
      const parsed = parseError(error);
      if (isDuplicateCodeError(parsed)) {
        return partnerConflict(data.code ?? null, locale);
      }
      logger.error("Failed to update contact partner", parsed);
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
