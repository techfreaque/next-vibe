/**
 * Partner Bulk Update Repository
 * Runs the normal contact update once per selected contact, so every
 * contact gets its own company permission check and validation.
 */

import "server-only";

import { inArray } from "drizzle-orm";
import { runBulkEdit } from "next-vibe/core/definition/custom-columns";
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
import { scopedTranslation } from "../../i18n";
import { PartnerUpdateRepository } from "../[partnerId]/update/repository";
import type {
  PartnerBulkUpdateRequestOutput,
  PartnerBulkUpdateResponseOutput,
} from "./definition";

export class PartnerBulkUpdateRepository {
  static async bulkUpdate(
    userId: string,
    data: PartnerBulkUpdateRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PartnerBulkUpdateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const { ids, ...change } = data;
      const patch = Object.fromEntries(
        Object.entries(change).filter(([, value]) => value !== undefined),
      );
      if (Object.keys(patch).length === 0) {
        return fail({
          message: t("errors.bulkNoChange"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      // Platform account rows of the contact list have no contact record.
      const contacts = new Set(
        (
          await db
            .select({ id: contactPartners.id })
            .from(contactPartners)
            .where(inArray(contactPartners.id, ids))
        ).map(({ id }) => id),
      );
      const results = await runBulkEdit(ids, async (id) => {
        if (!contacts.has(id)) {
          return { success: false, message: t("errors.bulkNotContact") };
        }
        const updated = await PartnerUpdateRepository.updatePartner(
          userId,
          id,
          change,
          logger,
          locale,
        );
        return updated.success
          ? { success: true }
          : { success: false, message: updated.message };
      });
      const updated = results.filter((result) => result.ok).length;
      logger.info("Contacts bulk updated", {
        fields: Object.keys(patch).join(","),
        updated,
        failed: results.length - updated,
      });
      return success({
        updated,
        failed: results.length - updated,
        results,
      });
    } catch (error) {
      logger.error("Failed to bulk update contacts", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
