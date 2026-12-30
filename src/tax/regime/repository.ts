import "server-only";

import { and, asc, eq, gt } from "drizzle-orm";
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
import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { restateSales } from "@/payment/accounting/restate-sales";

import { companyTaxRegimes } from "./db";
import type {
  CompanyRegimeRequest,
  CompanyRegimeResponse,
  RegimeReviewRequest,
  RegimeReviewResponse,
} from "./definition";
import { CompanyTaxRegime } from "./enum";
import { scopedTranslation } from "./i18n";
import { getCompanyTaxRegime } from "./policy";

export class CompanyTaxRegimeRepository {
  static async review(
    data: RegimeReviewRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<RegimeReviewResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        null,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }
      const day = data.asOf ?? new Date();
      const policy = await getCompanyTaxRegime(db, data.companyId, day);
      return success({
        canEdit:
          auth.data.role === CompanyMemberRole.OWNER ||
          auth.data.role === CompanyMemberRole.ADMIN,
        reviewedCompanyId: data.companyId,
        currentRegime: policy.code,
        effectiveOn: day.toISOString().slice(0, 10),
        legalNotice: policy.notice,
      });
    } catch (error) {
      logger.error("Could not read company VAT regime", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async set(
    data: CompanyRegimeRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CompanyRegimeResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      return await db.transaction(async (tx) => {
        await lockLedgerCompany(tx, data.companyId);
        const [member] = await tx
          .select({
            role: companyMembers.role,
            country: companies.country,
            currency: companies.currency,
          })
          .from(companyMembers)
          .innerJoin(companies, eq(companies.id, companyMembers.companyId))
          .where(
            and(
              eq(companyMembers.companyId, data.companyId),
              eq(companyMembers.userId, userId),
              activeCompanyOperationsMembership(),
              eq(companies.isActive, true),
            ),
          )
          .for("share");
        if (
          !member ||
          (member.role !== CompanyMemberRole.OWNER &&
            member.role !== CompanyMemberRole.ADMIN)
        ) {
          return fail({
            message: t("errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const countries = {
          [CompanyTaxRegime.STANDARD]: undefined,
          [CompanyTaxRegime.DE_SMALL_BUSINESS]: "DE",
          [CompanyTaxRegime.AT_SMALL_BUSINESS]: "AT",
          [CompanyTaxRegime.SK_NON_PAYER]: "SK",
          [CompanyTaxRegime.SK_REGISTERED_7]: "SK",
          [CompanyTaxRegime.SK_REGISTERED_7A]: "SK",
        };
        const jurisdiction = countries[data.election];
        if (jurisdiction && member.country?.toUpperCase() !== jurisdiction) {
          return fail({
            message: t("errors.validation.description"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const day = data.effectiveFrom.toISOString().slice(0, 10);
        const [later] = await tx
          .select({ from: companyTaxRegimes.effectiveFrom })
          .from(companyTaxRegimes)
          .where(
            and(
              eq(companyTaxRegimes.companyId, data.companyId),
              gt(companyTaxRegimes.effectiveFrom, day),
            ),
          )
          .orderBy(asc(companyTaxRegimes.effectiveFrom))
          .limit(1);
        const applied =
          data.restatePastSales &&
          !data.dryRun &&
          data.election === CompanyTaxRegime.STANDARD;
        // Sales issued without VAT in a period that is now taxed owe the VAT
        // inside their price. Say so, and book it when asked to.
        const restated =
          data.election === CompanyTaxRegime.STANDARD
            ? await restateSales(tx, {
                companyId: data.companyId,
                country: member.country,
                currency: member.currency,
                from: day,
                until: later?.from ?? null,
                dryRun: !applied,
                userId,
                logger,
              })
            : null;
        const pastSales =
          restated && (restated.documents > 0 || restated.blocked)
            ? { ...restated, applied: applied && !restated.blocked }
            : null;
        if (data.dryRun || (applied && restated?.blocked)) {
          return success({
            preview: true,
            pastSales,
            resultRegime: data.election,
            resultFrom: day,
            notice: null,
          });
        }
        const election = {
          companyId: data.companyId,
          regime: data.election,
          effectiveFrom: day,
          recordedBy: userId,
        };
        // An election that already has documents is only replaced together
        // with their VAT.
        const insert = tx.insert(companyTaxRegimes).values(election);
        await (applied
          ? insert.onConflictDoUpdate({
              target: [
                companyTaxRegimes.companyId,
                companyTaxRegimes.effectiveFrom,
              ],
              set: {
                regime: election.regime,
                recordedBy: userId,
                recordedAt: new Date(),
              },
            })
          : insert.onConflictDoNothing());
        const regime = await getCompanyTaxRegime(
          tx,
          data.companyId,
          data.effectiveFrom,
        );
        if (regime.code !== data.election) {
          return fail({
            message: t("conflict"),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }
        return success({
          preview: false,
          pastSales,
          resultRegime: regime.code,
          resultFrom: day,
          notice: regime.notice,
        });
      });
    } catch (error) {
      logger.error("Could not record company VAT regime", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
