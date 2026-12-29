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

import { contactPartners } from "../../db";
import { scopedTranslation } from "../i18n";
import { VerificationListRepository } from "../list/repository";
import type { ContactChecks } from "./definition";

export class ContactChecksRepository {
  /** The latest result of every check of one contact. */
  static async get(
    partnerId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ContactChecks>> {
    const { t } = scopedTranslation.scopedT(locale);
    const missing = fail({
      message: t("errors.partnerNotFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    try {
      const [partner] = await db
        .select({
          companyId: contactPartners.companyId,
          name: contactPartners.name,
        })
        .from(contactPartners)
        .where(eq(contactPartners.id, partnerId))
        .limit(1);
      if (!partner?.companyId) {
        return missing;
      }
      const list = await VerificationListRepository.list(
        { companyId: partner.companyId, partnerId },
        userId,
        logger,
        locale,
      );
      if (!list.success) {
        // A stranger learns nothing about which contacts exist.
        return list.errorType.errorKey === ErrorResponseTypes.FORBIDDEN.errorKey
          ? missing
          : list;
      }
      return success({
        companyId: partner.companyId,
        partnerName: partner.name,
        results: list.data.items,
      });
    } catch (error) {
      logger.error("Contact checks could not be read", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
