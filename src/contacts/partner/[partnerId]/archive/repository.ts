/**
 * Partner Archive Repository
 * Archiving never deletes: quotes, invoices and bills keep their partner.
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
import { syncVendorFromPartner } from "@/purchasing/vendor/partner-sync";

import { contactPartners } from "../../../db";
import { scopedTranslation } from "../../../i18n";
import { requirePartnerAccess } from "../../shared";
import { partnerSummary } from "../../write";
import type {
  PartnerArchiveRequestOutput,
  PartnerArchiveResponseOutput,
} from "./definition";

export class PartnerArchiveRepository {
  static async archivePartner(
    userId: string,
    partnerId: string,
    data: PartnerArchiveRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PartnerArchiveResponseOutput>> {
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
      return await db.transaction(async (tx) => {
        const [row] = await tx
          .update(contactPartners)
          .set({ isActive: data.restore, updatedAt: new Date() })
          .where(eq(contactPartners.id, access.data.partner.id))
          .returning();
        if (!row) {
          return fail({
            message: t("errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        await syncVendorFromPartner(tx, row);
        logger.info(
          data.restore
            ? "Contact partner restored"
            : "Contact partner archived",
          { partnerId: row.id },
        );
        return success({ partner: partnerSummary(row) });
      });
    } catch (error) {
      logger.error("Failed to archive contact partner", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
