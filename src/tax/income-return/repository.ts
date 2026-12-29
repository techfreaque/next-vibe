import "server-only";

import { and, asc, desc, eq, gt, gte, lt, lte, sum } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isAgentPlatform, Platform } from "next-vibe/platforms/platforms";

import { companies } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { taxRecordEntries, taxRecordMethods } from "@/tax-records/db";
import { cashPeriod } from "@/tax-records/shared/period";

import { companyTaxRegimes } from "../regime/db";
import { CompanyTaxRegime } from "../regime/enum";
import {
  type CashSource,
  corporateWorksheet,
  personalWorksheet,
} from "./calculation";
import type definition from "./definition";
import { ReturnKind, Taxpayer } from "./enum";
import { scopedTranslation } from "./i18n";
import { type LedgerReader, loadIncomeLedger } from "./ledger";
import {
  type Blocker,
  evidenceMatchesScope,
  parseEvidence,
  type Worksheet,
  type WorksheetInput,
} from "./model";
import { incomeReturnForms, incomeReturnProfile } from "./profile";

async function loadCash(
  reader: LedgerReader,
  companyId: string,
  year: number,
  from: string,
  until: string,
  checkVatHistory: boolean,
): Promise<CashSource | null> {
  const [method] = await reader
    .select({
      method: taxRecordMethods.method,
      profileCountry: taxRecordMethods.profileCountry,
    })
    .from(taxRecordMethods)
    .where(
      and(
        eq(taxRecordMethods.companyId, companyId),
        eq(taxRecordMethods.year, year),
      ),
    )
    .limit(1);
  if (!method) {
    return null;
  }
  const totals = await reader
    .select({
      currency: taxRecordEntries.currency,
      classification: taxRecordEntries.classification,
      amount: sum(taxRecordEntries.amount),
    })
    .from(taxRecordEntries)
    .where(
      and(
        eq(taxRecordEntries.companyId, companyId),
        eq(taxRecordEntries.year, year),
        gte(taxRecordEntries.cashDate, from),
        lt(taxRecordEntries.cashDate, until),
      ),
    )
    .groupBy(taxRecordEntries.currency, taxRecordEntries.classification)
    .orderBy(
      asc(taxRecordEntries.currency),
      asc(taxRecordEntries.classification),
    );
  if (!checkVatHistory) {
    return { ...method, totals, vatHistory: null };
  }
  const [opening] = await reader
    .select({ regime: companyTaxRegimes.regime })
    .from(companyTaxRegimes)
    .where(
      and(
        eq(companyTaxRegimes.companyId, companyId),
        lte(companyTaxRegimes.effectiveFrom, from),
      ),
    )
    .orderBy(desc(companyTaxRegimes.effectiveFrom))
    .limit(1);
  const changes = await reader
    .select({ regime: companyTaxRegimes.regime })
    .from(companyTaxRegimes)
    .where(
      and(
        eq(companyTaxRegimes.companyId, companyId),
        gt(companyTaxRegimes.effectiveFrom, from),
        lt(companyTaxRegimes.effectiveFrom, until),
      ),
    );
  const observed = opening ? [opening, ...changes] : changes;
  const payer = observed.some(
    (entry) => entry.regime === CompanyTaxRegime.STANDARD,
  );
  const nonPayer = observed.some(
    (entry) => entry.regime !== CompanyTaxRegime.STANDARD,
  );
  const vatHistory =
    payer && nonPayer
      ? "partYear"
      : opening
        ? payer
          ? "fullYear"
          : "none"
        : payer
          ? "payerObserved"
          : null;
  return { ...method, totals, vatHistory };
}

const personalReview: Blocker[] = [
  "personalEmployment",
  "personalRentalRoyalties",
  "personalCapital",
  "personalOther",
  "personalForeignSpecial",
  "personalAllowances",
  "personalFiling",
];

export class IncomeReturnRepository {
  static async handle(
    input: typeof definition.POST.types.RequestOutput,
    user: JwtPayloadType,
    platform: Platform,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<{ worksheet: Worksheet }>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (
      user.isPublic ||
      isAgentPlatform(platform) ||
      platform === Platform.REMOTE_SKILL
    ) {
      return fail({
        message: t("errors.forbidden"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    const evidence = parseEvidence(input.evidence);
    if (!evidence.success) {
      return fail({
        message: t("errors.evidence"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const response = await this.prepare(
      { ...input, evidence: evidence.data },
      user.id,
      logger,
      locale,
    );
    return response.success ? success({ worksheet: response.data }) : response;
  }

  private static async prepare(
    input: WorksheetInput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<Worksheet>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      return await db.transaction(
        async (reader): Promise<ResponseType<Worksheet>> => {
          const membership = await CompanyAuthRepository.requireMember(
            userId,
            input.companyId,
            CompanyMemberRole.ACCOUNTANT,
            logger,
            locale,
            reader,
          );
          if (!membership.success) {
            return membership;
          }
          const [company] = await reader
            .select({
              id: companies.id,
              name: companies.name,
              type: companies.type,
              fiscalYearStart: companies.fiscalYearStart,
              country: companies.country,
              currency: companies.currency,
              ownerUserId: companies.ownerUserId,
            })
            .from(companies)
            .where(
              and(
                eq(companies.id, input.companyId),
                eq(companies.isActive, true),
              ),
            )
            .limit(1);
          const personal = input.taxpayer === Taxpayer.SELF;
          // A platform admin, accountant or delegated workspace owner cannot
          // open a natural person's worksheet through company membership alone.
          if (
            !company ||
            (personal &&
              (company.ownerUserId !== userId ||
                membership.data.role !== CompanyMemberRole.OWNER))
          ) {
            return fail({
              message: t("errors.forbidden"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }
          if (!evidenceMatchesScope(input)) {
            return fail({
              message: t("errors.invalid"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          const { from, until } = cashPeriod(input.year);
          const through = `${input.year}-12-31`;
          const { profile, statutory } = incomeReturnProfile(
            company.country,
            input.year,
          );
          const calendar = personal || company.fiscalYearStart === 1;
          const corporateConflict =
            !personal && company.type === CompanyType.INDIVIDUAL;
          const rules = calendar && !corporateConflict ? statutory : null;
          const blockers: Blocker[] = [];
          if (profile.country !== "SK") {
            blockers.push("unsupportedCountry");
          } else if (!statutory) {
            blockers.push("unsupportedYear");
          }
          if (corporateConflict) {
            blockers.push("corporateScope");
          }
          if (!calendar) {
            blockers.push("nonCalendar");
          }
          const form = rules ? (personal ? "DPFOBv25" : "DPPOv25") : null;
          const formSource = form ? incomeReturnForms[form] : null;
          if (form && input.returnKind !== ReturnKind.ORIGINAL) {
            if (!input.evidence?.previousReturn) {
              blockers.push("previousReturn");
            }
            blockers.push(
              input.returnKind === ReturnKind.CORRECTIVE
                ? "correctiveFiling"
                : "supplementaryFiling",
            );
          }
          const rows = personal
            ? personalWorksheet(
                rules,
                await loadCash(
                  reader,
                  company.id,
                  input.year,
                  from,
                  until,
                  rules !== null &&
                    input.evidence?.business?.expenses.method === "flat",
                ),
                input.evidence,
              )
            : corporateWorksheet(
                rules,
                await loadIncomeLedger(
                  reader,
                  company,
                  new Date(from),
                  new Date(until),
                  rules?.currency,
                ),
                input.evidence,
              );
          // The sources cover either one legal entity's books or one owner's
          // scoped company register. There is no authoritative statutory review,
          // legal identity record or full schedule/attachment source on this route.
          // XSD validation alone cannot close those gaps.
          return success({
            companyId: company.id,
            companyName: company.name,
            country: company.country,
            year: input.year,
            from,
            through,
            taxpayer: input.taxpayer,
            returnKind: input.returnKind,
            form,
            formUrl: formSource?.form ?? null,
            instructionsUrl: formSource?.instructions ?? null,
            lines: rows.lines,
            blockers: [
              ...blockers,
              ...rows.blockers,
              ...(form
                ? personal
                  ? personalReview
                  : (["corporateFiling"] satisfies Blocker[])
                : []),
            ],
            filingXml: null,
          });
        },
        { isolationLevel: "repeatable read", accessMode: "read only" },
      );
    } catch (error) {
      logger.error("Income return worksheet failed", parseError(error));
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
