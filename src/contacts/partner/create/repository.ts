/**
 * Partner Create Repository
 */

import "server-only";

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
import { CompanyAuthRepository } from "@/companies/repository";
import { linkSupplierBills } from "@/payment/bill/shared/supplier";

import { contactPartners } from "../../db";
import { PartnerAddressType, PartnerKind } from "../../enum";
import { scopedTranslation } from "../../i18n";
import {
  isDuplicateCodeError,
  partnerConflict,
  validateParent,
  validatePartnerIdentifiers,
  validatePricingReferences,
} from "../shared/checks";
import { saveInvoiceAddress } from "../shared/invoice-address";
import { partnerPatch, partnerSummary } from "../shared/write";
import type {
  PartnerCreateRequestOutput,
  PartnerCreateResponseOutput,
} from "./definition";

export class PartnerCreateRepository {
  static async createPartner(
    userId: string,
    data: PartnerCreateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PartnerCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const member = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      const identifiers = validatePartnerIdentifiers(data, locale);
      if (!identifiers.success) {
        return identifiers;
      }
      const parent = await validateParent(
        db,
        data.parentId,
        data.companyId,
        null,
        data.addressType ?? PartnerAddressType.CONTACT,
        locale,
      );
      if (!parent.success) {
        return parent;
      }
      const pricing = await validatePricingReferences(
        db,
        data.companyId,
        data,
        locale,
      );
      if (!pricing.success) {
        return pricing;
      }

      const isChild = Boolean(data.parentId);
      // A new top-level contact is a customer unless it is created as a vendor.
      const isCustomer =
        data.isCustomer ?? (!isChild && data.isVendor !== true);
      const row = await db.transaction(async (tx) => {
        const [created] = await tx
          .insert(contactPartners)
          .values({
            ...partnerPatch(data),
            companyId: data.companyId,
            name: data.name.trim(),
            kind:
              data.kind ?? (isChild ? PartnerKind.PERSON : PartnerKind.COMPANY),
            addressType: data.addressType ?? PartnerAddressType.CONTACT,
            isCustomer,
            isVendor: data.isVendor ?? false,
          })
          .returning();
        if (created) {
          await saveInvoiceAddress(tx, created, data);
          if (created.isVendor) {
            await linkSupplierBills(tx, created);
          }
        }
        return created;
      });
      if (!row) {
        return fail({
          message: t("errors.server.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      logger.info("Contact partner created", {
        partnerId: row.id,
        companyId: row.companyId,
      });
      return success({ partner: partnerSummary(row) });
    } catch (error) {
      const parsed = parseError(error);
      if (isDuplicateCodeError(parsed)) {
        return partnerConflict(data.code ?? null, locale);
      }
      logger.error("Failed to create contact partner", parsed);
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
