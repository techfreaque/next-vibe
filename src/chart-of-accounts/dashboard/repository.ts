import "server-only";

import { count, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type {
  DashboardLink,
  DashboardNotice,
} from "next-vibe/dataflow/dashboard/schema";
import type { SenseLink } from "next-vibe/dataflow/views/contracts/schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation as assetTranslation } from "@/assets/i18n";
import { listWorkspaceMemberships } from "@/companies/_shared/workspace-company.repository";
import { proposeOpeningMonth } from "@/companies/[companyId]/onboard/first-period";
import { getCompanySetupCountry } from "@/companies/[companyId]/onboard/setup-country";
import { CompanyMemberRole } from "@/companies/enum";
import { COMPANIES_LIST_ALIAS } from "@/companies/list/constants";
import { CompanyAuthRepository } from "@/companies/repository";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import { VAT_RETURN_ALIAS } from "@/tax/vat-return/definition";

import { accountNodes } from "../db";
import { ACCOUNTING_FIGURES_ALIAS } from "../figures/constants";
import { bookedResultReaders } from "../figures/result";
import { EXPENSE_RECORD_ALIAS } from "../journal/expense/constants";
import { findOpenPeriod } from "../shared/ledger-write";
import { scopedTranslation as yearEndTranslation } from "../year-end/i18n";
import type {
  AccountingDashboardRequestOutput,
  AccountingDashboardResponseOutput,
} from "./definition";
import { type AccountingDashboardT, scopedTranslation } from "./i18n";
import { accountingDashboard } from "./layout";

interface Books {
  companyId: string;
  /** First and last day of the period that is open today. */
  period?: { from: string; to: string };
  canConfigure: boolean;
  canPost: boolean;
  booksReader: boolean;
  locale: CountryLanguage;
  t: AccountingDashboardT;
}

/** Opens the accounting overview of a company with the pages and buttons of a role. */
export class AccountingDashboardRepository {
  static async open(
    { companyId, period, editing }: AccountingDashboardRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AccountingDashboardResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const shared = {
      shipped: accountingDashboard,
      title: t("title"),
      actor: { user, locale },
      period,
      editing,
      logger,
    };
    try {
      const candidates = await listWorkspaceMemberships(user.id, companyId);
      const [company] = candidates;
      if (!company || (!companyId && candidates.length > 1)) {
        return companyId
          ? fail({
              message: t("get.errors.forbidden.title"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            })
          : await SenseDashboardRepository.open({
              ...shared,
              companyId: null,
              canShare: false,
              notice: {
                title: t("get.selectCompany.title"),
                message: t("get.selectCompany.message"),
                action: {
                  tool: COMPANIES_LIST_ALIAS,
                  label: t("get.selectCompany.action"),
                },
              },
            });
      }
      const access = await CompanyAuthRepository.requireBooksReader(
        user.id,
        company.id,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const { role } = access.data;
      const [openPeriod, [accounts]] = await Promise.all([
        findOpenPeriod(db, company.id, new Date()),
        // Archived accounts count: old books stay open.
        db
          .select({ count: count() })
          .from(accountNodes)
          .where(eq(accountNodes.companyId, company.id)),
      ]);
      const books: Books = {
        companyId: company.id,
        period: openPeriod && {
          from: isoDay(openPeriod.startDate),
          to: isoDay(openPeriod.endDate),
        },
        canConfigure:
          role === CompanyMemberRole.OWNER || role === CompanyMemberRole.ADMIN,
        canPost: canManageCompanyDocuments(role),
        booksReader: role === CompanyMemberRole.BOOKS_VIEWER,
        locale,
        t,
      };
      const hasBooks = (accounts?.count ?? 0) > 0;
      return await SenseDashboardRepository.open({
        ...shared,
        shipped: books.booksReader
          ? {
              ...accountingDashboard,
              sources: [ACCOUNTING_FIGURES_ALIAS],
              blocks: accountingDashboard.blocks.filter(
                ({ source }) =>
                  source.tool === ACCOUNTING_FIGURES_ALIAS &&
                  bookedResultReaders.some(({ figures }) =>
                    figures.some((figure) => figure === source.figure),
                  ),
              ),
            }
          : accountingDashboard,
        editing: !books.booksReader && editing,
        companyId: company.id,
        canShare: books.canConfigure,
        notice: hasBooks
          ? undefined
          : setupNotice(books, company.country ?? null),
        actions: hasBooks ? headerActions(books) : [],
        links: hasBooks ? pages(books) : [],
      });
    } catch (error) {
      logger.error("Error loading accounting dashboard", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

function setupNotice(
  { companyId, canConfigure, locale, t }: Books,
  companyCountry: string | null,
): DashboardNotice {
  const country = getCompanySetupCountry(companyCountry);
  return {
    title: t("get.setup.title"),
    message: t(canConfigure ? "get.setup.message" : "get.setup.askAdmin"),
    action:
      canConfigure && country
        ? {
            tool: "companies_companyId_onboard_POST",
            label: t("get.setup.action"),
            urlPathParams: { companyId },
            data: {
              country,
              openFirstPeriod: true,
              ...proposeOpeningMonth(locale),
            },
          }
        : undefined,
  };
}

function headerActions(books: Books): SenseLink[] {
  const { companyId, period, canConfigure, canPost, locale, t } = books;
  const data = { companyId };
  const actions: SenseLink[] = [profitLoss(books)];
  if (!books.booksReader) {
    actions.unshift({
      tool: "assets-list",
      label: assetTranslation.scopedT(locale).t("list.title"),
      data,
    });
  }
  if (canPost) {
    actions.push(journalExport(books), {
      tool: "coa-year-end",
      label: yearEndTranslation.scopedT(locale).t("title"),
      data,
    });
  }
  if (period && canPost) {
    actions.push(
      {
        tool: "coa-journal-create",
        label: t("get.actions.newEntry"),
        data,
      },
      {
        tool: EXPENSE_RECORD_ALIAS,
        label: t("get.actions.newExpense"),
        data,
      },
    );
  } else if (!period && canConfigure) {
    actions.push({
      tool: "coa-period-create",
      label: t("get.actions.createPeriod"),
      data,
    });
  }
  return actions;
}

function profitLoss({ companyId, period, t }: Books): DashboardLink {
  return {
    tool: "coa-profit-loss",
    label: t("get.links.profitLoss"),
    icon: "trending-up",
    data: { companyId, ...period },
  };
}

function journalExport({ companyId, period, t }: Books): DashboardLink {
  return {
    tool: "coa-journal-export",
    label: t("get.links.journalExport"),
    icon: "download",
    data: {
      companyId,
      ...(period ? { dateFrom: period.from, dateTo: period.to } : {}),
    },
  };
}

function pages(books: Books): DashboardLink[] {
  const { companyId, period, t } = books;
  const data = { companyId };
  const atPeriodEnd = {
    companyId,
    ...(period ? { asOfDate: period.to } : {}),
  };
  return [
    ...inGroup(t("get.groups.daily"), [
      {
        tool: "payment-bill-list",
        label: t("get.links.bills"),
        icon: "file-text",
        data,
      },
      {
        tool: "payment-invoice-list",
        label: t("get.links.invoices"),
        icon: "receipt",
        data,
      },
      {
        tool: "bank-statement-lines",
        label: t("get.links.bank"),
        icon: "wallet",
        data,
      },
      {
        tool: "coa-journal-list",
        booksReader: true,
        label: t("get.links.journalEntries"),
        icon: "pencil",
        data,
      },
      {
        tool: "coa-posting-review",
        label: t("get.links.postingReview"),
        icon: "shield",
        data,
      },
      {
        tool: "coa-period-list",
        booksReader: true,
        label: t("get.links.periods"),
        icon: "calendar",
        data,
      },
      {
        tool: "supplier-evidence",
        label: t("get.links.supplierEvidence"),
        icon: "briefcase",
        data,
      },
    ]),
    ...inGroup(t("get.groups.reports"), [
      { ...profitLoss(books), booksReader: true },
      {
        tool: "coa-trial-balance",
        booksReader: true,
        label: t("get.links.trialBalance"),
        icon: "bar-chart",
        data: atPeriodEnd,
      },
      {
        tool: "coa-balance-sheet",
        booksReader: true,
        label: t("get.links.balanceSheet"),
        icon: "scale",
        data: atPeriodEnd,
      },
      {
        tool: "coa-receivables-aging",
        label: t("get.links.receivablesAging"),
        icon: "clock",
        data,
      },
      {
        tool: "coa-payables-aging",
        label: t("get.links.payablesAging"),
        icon: "clock",
        data,
      },
      {
        tool: VAT_RETURN_ALIAS,
        label: t("get.links.vatReturn"),
        icon: "file-text",
        data,
      },
      {
        tool: "tax_report_GET",
        label: t("get.links.taxReport"),
        icon: "banknote",
        data,
      },
      {
        tool: "coa-statutory-statements",
        label: t("get.links.statutoryStatements"),
        icon: "file-text",
        data,
      },
    ]),
    ...inGroup(t("get.groups.setup"), [
      journalExport(books),
      {
        tool: "coa-account-list",
        booksReader: true,
        label: t("get.links.chartOfAccounts"),
        icon: "book-open",
        data,
      },
      {
        tool: "coa-exchange-rates",
        label: t("get.links.exchangeRates"),
        icon: "globe",
      },
      {
        tool: COMPANIES_LIST_ALIAS,
        label: t("get.links.companies"),
        icon: "building",
      },
    ]),
  ].flatMap(({ booksReader, ...link }) =>
    !books.booksReader || booksReader ? [link] : [],
  );
}

function inGroup(
  group: string,
  links: (DashboardLink & { booksReader?: true })[],
): (DashboardLink & { booksReader?: true })[] {
  return links.map((link) => ({ ...link, group }));
}

function isoDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}
