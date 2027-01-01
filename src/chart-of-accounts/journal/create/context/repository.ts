import "server-only";

import { and, asc, desc, eq, notInArray } from "drizzle-orm";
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

import { companies } from "@/companies/db";
import { CompanyAuthRepository } from "@/companies/repository";

import { TECHNICAL_ACCOUNT_CODES } from "../../../account/technical-accounts";
import { accountingPeriods, accountNodes } from "../../../db";
import { PeriodStatus } from "../../../enum";
import { findOpenPeriod } from "../../../shared/ledger-write";
import { templateAccountLabel } from "../../../templates/labels";
import {
  canWriteJournal,
  journalTemplateReadRole,
} from "../../templates/access";
import { scopedTranslation } from "../../templates/i18n";
import type { JournalDraftContextResult } from "./definition";

export class JournalDraftContextRepository {
  static async get(
    companyId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<JournalDraftContextResult>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        companyId,
        journalTemplateReadRole,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      const [company] = await db
        .select({
          name: companies.name,
          country: companies.country,
          currency: companies.currency,
        })
        .from(companies)
        .where(and(eq(companies.id, companyId), eq(companies.isActive, true)));
      if (!company) {
        return fail({
          message: t("errors.forbidden"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      // The form offers existing periods only: a new year has to be one first.
      await findOpenPeriod(db, companyId, new Date());
      const [accounts, periods] = await Promise.all([
        db
          .select({
            id: accountNodes.id,
            code: accountNodes.code,
            name: accountNodes.name,
            type: accountNodes.type,
            subtype: accountNodes.subtype,
          })
          .from(accountNodes)
          .where(
            and(
              eq(accountNodes.companyId, companyId),
              eq(accountNodes.isActive, true),
              eq(accountNodes.isPostable, true),
              notInArray(accountNodes.code, TECHNICAL_ACCOUNT_CODES),
            ),
          )
          .orderBy(asc(accountNodes.sortOrder), asc(accountNodes.code)),
        db
          .select({
            id: accountingPeriods.id,
            name: accountingPeriods.name,
            startDate: accountingPeriods.startDate,
            endDate: accountingPeriods.endDate,
          })
          .from(accountingPeriods)
          .where(
            and(
              eq(accountingPeriods.companyId, companyId),
              eq(accountingPeriods.status, PeriodStatus.OPEN),
            ),
          )
          .orderBy(
            desc(accountingPeriods.startDate),
            asc(accountingPeriods.id),
          ),
      ]);

      return success({
        scopeCompanyId: companyId,
        name: company.name,
        currency: (company.currency ?? "EUR").toUpperCase(),
        canWrite: canWriteJournal(auth.data.role),
        accounts: accounts.map((account) => ({
          ...account,
          name: templateAccountLabel(
            company.country,
            account.code,
            account.name,
            locale,
          ),
        })),
        periods,
      });
    } catch (error) {
      logger.error("Error loading journal draft settings", parseError(error));
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
