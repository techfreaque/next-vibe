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

import { canWriteJournal } from "@/chart-of-accounts/journal/templates/access";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { auditControlFindings } from "../db";
import { scopedTranslation } from "../i18n";
import { toFindingDto } from "../shared/findings";
import type { AuditFindingRecord } from "./definition";

export class AuditFindingRepository {
  static async get(
    findingId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AuditFindingRecord>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [row] = await db
        .select()
        .from(auditControlFindings)
        .where(eq(auditControlFindings.id, findingId))
        .limit(1);
      const auth =
        row &&
        (await CompanyAuthRepository.requireMember(
          userId,
          row.companyId,
          CompanyMemberRole.VIEWER,
          logger,
          locale,
        ));
      // A stranger learns nothing about which findings exist.
      if (!auth?.success) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      return success({
        canWrite: canWriteJournal(auth.data.role),
        finding: toFindingDto(row, t, locale),
      });
    } catch (error) {
      logger.error("Error loading an audit finding", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
