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

import { findLedgerReportCompany } from "../../../shared/report-currency";
import { financialRatioSnapshots } from "../db";
import { scopedTranslation } from "../i18n";
import { RATIO_FORMULA_VERSION } from "../model";
import { loadRatioHistory } from "../repository";
import type { RatioSnapshotRequest, RatioSnapshotResponse } from "./definition";

export class RatioSnapshotRepository {
  static async save(
    data: RatioSnapshotRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RatioSnapshotResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const member = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      const company = await findLedgerReportCompany(userId, data.companyId);
      if (!company) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const result = await db.transaction(async (tx) => {
        const history = await loadRatioHistory(
          tx,
          company,
          data.periodKind,
          data.periods,
          t("history.disclaimer"),
        );
        if (!history) {
          return null;
        }
        const saved: string[] = [];
        const kept: string[] = [];
        for (const period of history.periods) {
          if (period.span.partial || period.empty) {
            continue;
          }
          const values = {
            companyId: data.companyId,
            periodKind: data.periodKind,
            periodStart: period.span.start,
            periodEnd: period.span.end,
            formulaVersion: RATIO_FORMULA_VERSION,
            currency: history.currency,
            ratios: period.ratios,
            amounts: period.amounts,
            createdByUserId: userId,
          };
          const target = [
            financialRatioSnapshots.companyId,
            financialRatioSnapshots.periodKind,
            financialRatioSnapshots.periodEnd,
            financialRatioSnapshots.formulaVersion,
          ];
          const written = data.overwrite
            ? await tx
                .insert(financialRatioSnapshots)
                .values(values)
                .onConflictDoUpdate({
                  target,
                  set: {
                    ratios: values.ratios,
                    amounts: values.amounts,
                    currency: values.currency,
                    createdByUserId: userId,
                    createdAt: new Date(),
                  },
                })
                .returning({ id: financialRatioSnapshots.id })
            : await tx
                .insert(financialRatioSnapshots)
                .values(values)
                .onConflictDoNothing({ target })
                .returning({ id: financialRatioSnapshots.id });
          (written.length > 0 ? saved : kept).push(period.span.label);
        }
        return { saved, kept };
      });
      if (!result) {
        return fail({
          message: t("history.errors.mixedCurrencies"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      if (result.saved.length === 0 && result.kept.length === 0) {
        return fail({
          message: t("snapshot.errors.nothingComplete"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      return success({ ...result, formulaVersion: RATIO_FORMULA_VERSION });
    } catch (error) {
      logger.error("Failed to save ratio snapshots", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
