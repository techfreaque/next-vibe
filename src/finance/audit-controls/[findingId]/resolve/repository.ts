import "server-only";

import { and, eq } from "drizzle-orm";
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

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { auditControlFindings } from "../../db";
import { scopedTranslation } from "../../i18n";
import { toFindingDto } from "../../shared/findings";
import type {
  AuditControlsResolveRequest,
  AuditControlsResolveResponse,
} from "./definition";

export class AuditControlsResolveRepository {
  /**
   * Moves a finding to another review status. The note is mandatory for every
   * transition, reopening included. `resolvedByUserId` and `resolvedAt` always
   * record the actor and time of the latest transition.
   */
  static async resolve(
    findingId: string,
    data: AuditControlsResolveRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AuditControlsResolveResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const note = data.resolutionNote.trim();
      if (note.length < 3 || note.length > 2000) {
        return fail({
          message: t("errors.noteRequired"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      // Resolve the company before any lock so RBAC rejects outsiders cleanly.
      let targetCompanyId: string;
      if (data.companyId) {
        targetCompanyId = data.companyId;
      } else {
        const [ref] = await db
          .select({ companyId: auditControlFindings.companyId })
          .from(auditControlFindings)
          .where(eq(auditControlFindings.id, findingId));
        if (!ref) {
          return fail({
            message: t("errors.findingNotFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }
        targetCompanyId = ref.companyId;
      }

      const auth = await CompanyAuthRepository.requireMember(
        userId,
        targetCompanyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      return await db.transaction(
        async (tx): Promise<ResponseType<AuditControlsResolveResponse>> => {
          await lockLedgerCompany(tx, targetCompanyId);
          const [finding] = await tx
            .select()
            .from(auditControlFindings)
            .where(
              and(
                eq(auditControlFindings.id, findingId),
                eq(auditControlFindings.companyId, targetCompanyId),
              ),
            )
            .for("update");
          if (!finding) {
            return fail({
              message: t("errors.findingNotFound"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }
          const requiresReviewedVersion =
            finding.ruleCode === "SUPPLIER_IBAN_CHANGE" &&
            data.status === "RESOLVED_VALID";
          if (
            (requiresReviewedVersion || data.expectedUpdatedAt !== undefined) &&
            data.expectedUpdatedAt !== finding.updatedAt.toISOString()
          ) {
            return fail({
              message: t("errors.conflict.description"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
          if (finding.status === data.status) {
            return fail({
              message: t("errors.noChange"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const now = new Date();
          const [updated] = await tx
            .update(auditControlFindings)
            .set({
              status: data.status,
              resolutionNote: note,
              resolvedByUserId: userId,
              resolvedAt: now,
              updatedAt: now,
            })
            .where(eq(auditControlFindings.id, finding.id))
            .returning();
          if (!updated) {
            return fail({
              message: t("errors.server.description"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }

          logger.info("Audit control finding status changed", {
            findingId: finding.id,
            companyId: targetCompanyId,
            from: finding.status,
            to: updated.status,
            userId,
          });

          return success({
            finding: toFindingDto(updated, t, locale),
            previousStatus: finding.status,
          });
        },
      );
    } catch (error) {
      logger.error("Error resolving audit control finding", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
