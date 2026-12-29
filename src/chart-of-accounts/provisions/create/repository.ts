import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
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

import { templateAccountLabel } from "@/chart-of-accounts/templates/labels";
import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { accountNodes } from "../../db";
import { lockJournalWriteCompany } from "../../journal/create/authorization";
import {
  haveCompanyAccounts,
  type LedgerTransaction,
} from "../../shared/ledger-write";
import { accountingProvisions } from "../db";
import { CURRENCY_CODE_REGEX } from "../enum";
import { scopedTranslation } from "../i18n";
import { parseIsoCalendarDate } from "../model";
import type {
  ProvisionsCreateRequest,
  ProvisionsCreateResponse,
} from "./definition";

async function nextProvisionNumber(
  tx: LedgerTransaction,
  companyId: string,
  year: number,
): Promise<string> {
  const prefix = `PRV-${year}-`;
  const [result] = await tx
    .select({
      sequence: sql<string>`coalesce(max(substring(${accountingProvisions.provisionNumber} from '[0-9]+$')::bigint), 0)`,
    })
    .from(accountingProvisions)
    .where(
      and(
        eq(accountingProvisions.companyId, companyId),
        sql`${accountingProvisions.provisionNumber} ~ ${`^${prefix}[0-9]{1,15}$`}`,
      ),
    );
  const next = BigInt(result?.sequence ?? "0") + BigInt(1);
  return `${prefix}${next.toString().padStart(4, "0")}`;
}

export class ProvisionsCreateRepository {
  static async create(
    data: ProvisionsCreateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProvisionsCreateResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      if (data.expenseAccountId === data.provisionAccountId) {
        return fail({
          message: t("errors.sameAccounts"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      if (
        !Number.isSafeInteger(data.originalAmountCents) ||
        data.originalAmountCents <= 0
      ) {
        return fail({
          message: t("errors.invalidAmount"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const effectiveDateObj = parseIsoCalendarDate(data.effectiveDate);
      if (!effectiveDateObj) {
        return fail({
          message: t("errors.invalidDate"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const normalizedReviewDate =
        data.reviewDate && data.reviewDate.trim().length > 0
          ? data.reviewDate.trim()
          : null;
      if (normalizedReviewDate) {
        const reviewDateObj = parseIsoCalendarDate(normalizedReviewDate);
        if (!reviewDateObj) {
          return fail({
            message: t("errors.invalidDate"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (reviewDateObj.getTime() < effectiveDateObj.getTime()) {
          return fail({
            message: t("errors.reviewBeforeEffective"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
      }

      return await db.transaction(
        async (tx): Promise<ResponseType<ProvisionsCreateResponse>> => {
          const company = await lockJournalWriteCompany(
            tx,
            data.companyId,
            userId,
          );
          if (!company) {
            return fail({
              message: t("errors.forbidden.description"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }

          const accountsValid = await haveCompanyAccounts(tx, data.companyId, [
            data.expenseAccountId,
            data.provisionAccountId,
          ]);
          if (!accountsValid) {
            return fail({
              message: t("errors.invalidAccounts"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const companyCurrency = (company.currency ?? "EUR").toUpperCase();
          const currency = data.currency
            ? data.currency.trim().toUpperCase()
            : companyCurrency;
          if (!CURRENCY_CODE_REGEX.test(currency)) {
            return fail({
              message: t("errors.invalidCurrency"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          const provisionNumber = await nextProvisionNumber(
            tx,
            data.companyId,
            effectiveDateObj.getUTCFullYear(),
          );

          const [created] = await tx
            .insert(accountingProvisions)
            .values({
              companyId: data.companyId,
              provisionNumber,
              kind: data.kind,
              status: "DRAFT",
              title: data.title.trim(),
              description: data.description?.trim() || null,
              basisSummary: data.basisSummary.trim(),
              counterpartyName: data.counterpartyName?.trim() || null,
              sourceDocumentRef: data.sourceDocumentRef?.trim() || null,
              currency,
              originalAmountCents: data.originalAmountCents,
              releasedAmountCents: 0,
              utilizedAmountCents: 0,
              expenseAccountId: data.expenseAccountId,
              provisionAccountId: data.provisionAccountId,
              effectiveDate: data.effectiveDate,
              reviewDate: normalizedReviewDate,
              createdByUserId: userId,
            })
            .returning();

          if (!created) {
            return fail({
              message: t("errors.server.description"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }

          const accountRows = await tx
            .select({
              id: accountNodes.id,
              code: accountNodes.code,
              name: accountNodes.name,
              country: companies.country,
            })
            .from(accountNodes)
            .innerJoin(companies, eq(companies.id, accountNodes.companyId))
            .where(
              inArray(accountNodes.id, [
                created.expenseAccountId,
                created.provisionAccountId,
              ]),
            );
          const accountById = new Map(accountRows.map((row) => [row.id, row]));
          const expenseAcc = accountById.get(created.expenseAccountId);
          const provisionAcc = accountById.get(created.provisionAccountId);

          logger.info("Draft provision created", {
            provisionId: created.id,
            provisionNumber: created.provisionNumber,
            kind: created.kind,
            companyId: data.companyId,
            originalAmountCents: created.originalAmountCents,
            currency: created.currency,
            userId,
          });

          return success({
            id: created.id,
            companyIdOut: created.companyId,
            provisionNumber: created.provisionNumber,
            kindOut: created.kind,
            status: created.status,
            titleOut: created.title,
            descriptionOut: created.description,
            basisSummaryOut: created.basisSummary,
            counterpartyNameOut: created.counterpartyName,
            sourceDocumentRefOut: created.sourceDocumentRef,
            currencyOut: created.currency,
            originalAmountCentsOut: created.originalAmountCents,
            releasedAmountCents: created.releasedAmountCents,
            utilizedAmountCents: created.utilizedAmountCents,
            remainingAmountCents: created.originalAmountCents,
            expenseAccountIdOut: created.expenseAccountId,
            expenseAccountCode: expenseAcc?.code ?? created.expenseAccountId,
            expenseAccountName: expenseAcc
              ? templateAccountLabel(
                  expenseAcc.country,
                  expenseAcc.code,
                  expenseAcc.name,
                  locale,
                )
              : "",
            provisionAccountIdOut: created.provisionAccountId,
            provisionAccountCode:
              provisionAcc?.code ?? created.provisionAccountId,
            provisionAccountName: provisionAcc
              ? templateAccountLabel(
                  provisionAcc.country,
                  provisionAcc.code,
                  provisionAcc.name,
                  locale,
                )
              : "",
            effectiveDateOut: created.effectiveDate,
            reviewDateOut: created.reviewDate,
            createdAt: created.createdAt.toISOString(),
          });
        },
      );
    } catch (error) {
      logger.error("Error creating provision", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
