import "server-only";

import { and, count, eq } from "drizzle-orm";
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
import { contactPartners } from "@/contacts/db";

import { purchaseRfqVendors } from "../../../db";
import { RfqStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { isCompanyVendor, sourcingCompany } from "../../../server";
import { findRfq } from "../../server";
import type { RfqInviteRequest, RfqInviteResponse } from "./definition";

export class RfqInviteRepository {
  static async invite(
    rfqId: string,
    data: RfqInviteRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RfqInviteResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const owner = await findRfq(db, rfqId, false);
      if (!owner || (data.companyId && data.companyId !== owner.companyId)) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const company = await sourcingCompany(
        userId,
        owner.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      return await db.transaction(async (tx) => {
        const rfq = await findRfq(tx, rfqId, true);
        if (!rfq || rfq.status !== RfqStatus.OPEN) {
          return fail({
            message: t("errors.rfqClosed"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        if (
          !(await isCompanyVendor(tx, rfq.companyId, userId, data.vendorId))
        ) {
          return fail({
            message: t("errors.vendorInvalid"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        await tx
          .insert(purchaseRfqVendors)
          .values({
            rfqId: rfq.id,
            companyId: rfq.companyId,
            vendorId: data.vendorId,
          })
          .onConflictDoNothing();
        const [vendor] = await tx
          .select({ name: contactPartners.name })
          .from(contactPartners)
          .where(eq(contactPartners.id, data.vendorId))
          .limit(1);
        const [invited] = await tx
          .select({ total: count() })
          .from(purchaseRfqVendors)
          .where(and(eq(purchaseRfqVendors.rfqId, rfq.id)));
        logger.info("Supplier invited to a request for quotation", {
          rfqId: rfq.id,
        });
        return success({
          vendorName: vendor?.name ?? "",
          invited: invited?.total ?? 0,
        });
      });
    } catch (error) {
      logger.error("Failed to invite a supplier", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
