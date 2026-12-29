/**
 * Chart of Accounts — Journal Reverse Repository
 * Creates a reversal entry with mirrored debit/credit lines
 */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { journalEntries } from "../../../db";
import { scopedTranslation } from "../../../i18n";
import { lockLedgerCompany } from "../../../shared/ledger-write";
import type { CoaJournalReverseRequestOutput } from "./definition";
import { reverseLockedEntry } from "./reverse-entry";

export class CoaJournalReverseRepository {
  static async reverseEntry(
    data: CoaJournalReverseRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<
    ResponseType<{ reversalEntryId: string; reversalEntryNumber: string }>
  > {
    try {
      const { t } = scopedTranslation.scopedT(locale);

      const [initialEntry] = await db
        .select({
          companyId: journalEntries.companyId,
        })
        .from(journalEntries)
        .where(eq(journalEntries.id, data.entryId));

      if (!initialEntry) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const authResult = await CompanyAuthRepository.requireMember(
        user.id,
        initialEntry.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }

      const result = await db.transaction(async (tx) => {
        const company = await lockLedgerCompany(tx, initialEntry.companyId);
        if (!company) {
          return fail({
            message: t("errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        return await reverseLockedEntry(tx, {
          entryId: data.entryId,
          reversalDate: data.reversalDate,
          userId: user.id,
          locale,
        });
      });

      if (result.success) {
        logger.info("Journal entry reversed", {
          originalEntryId: data.entryId,
          reversalEntryId: result.data.reversalEntryId,
          userId: user.id,
        });
      }

      return result;
    } catch (error) {
      logger.error("Error reversing journal entry", parseError(error));
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
