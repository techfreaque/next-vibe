/** What waits for somebody: open periods, checks, expenses, missing postings. */

import "server-only";

import { and, count, eq } from "drizzle-orm";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { countFigure } from "next-vibe/dataflow/dashboard/figures";
import type { SenseResult } from "next-vibe/dataflow/views/contracts/schema";
import {
  formatDocDate,
  formatDocMonth,
} from "next-vibe/unified-ui/_shared/format-money";

import { CompanyMemberRole } from "@/companies/enum";
import { ExpenseReportScope } from "@/expenses/enum";
import { EXPENSE_REPORTS_ALIAS } from "@/expenses/report/list/constants";
import { ExpenseReportListRepository } from "@/expenses/report/list/repository";
import { scopedTranslation as auditTranslation } from "@/finance/audit-controls/i18n";
import { AuditControlsListRepository } from "@/finance/audit-controls/list/repository";

import { journalEntries } from "../db";
import { JournalEntryStatus } from "../enum";
import { ReviewIssue } from "../reports/posting-review/enum";
import { scopedTranslation as postingTranslation } from "../reports/posting-review/i18n";
import { POSTING_REVIEW_ALIAS } from "../reports/posting-review/layout";
import { PostingReviewRepository } from "../reports/posting-review/repository";
import { findOpenPeriod } from "../shared/ledger-write";
import type { FigureReader, Figures, Scope } from "./shared";

type Status = NonNullable<Figures["books"]>;
type ExpenseScope =
  | typeof ExpenseReportScope.TO_APPROVE
  | typeof ExpenseReportScope.TO_REIMBURSE;

export const reviewReaders: readonly FigureReader[] = [
  { figures: ["books"], read: readBooks },
  { figures: ["auditFindings"], read: readFindings },
  {
    figures: [
      "postingProblems",
      "postingMissingLines",
      "postingInvalidLegs",
      "postingInvoiceLinks",
      "postingBillLinks",
    ],
    read: readPostingProblems,
  },
  { figures: ["expensesToApprove"], read: readExpensesToApprove },
  { figures: ["expensesToReimburse"], read: readExpensesToReimburse },
];

async function readBooks({
  companyId,
  role,
  now,
  locale,
  t,
}: Scope): Promise<ResponseType<Figures>> {
  const [period, [drafts]] = await Promise.all([
    findOpenPeriod(db, companyId, now),
    db
      .select({ count: count() })
      .from(journalEntries)
      .where(
        and(
          eq(journalEntries.companyId, companyId),
          eq(journalEntries.status, JournalEntryStatus.DRAFT),
        ),
      ),
  ]);
  const data = { companyId };
  const canConfigure =
    role === CompanyMemberRole.OWNER || role === CompanyMemberRole.ADMIN;
  const items: Status["items"] = [
    period
      ? {
          key: "period",
          label: `${t("get.figures.books.currentPeriod")}: ${formatDocMonth(period.name, locale)}`,
          detail: `${formatDocDate(period.startDate, locale)} – ${formatDocDate(period.endDate, locale)}`,
          state: "ok",
          link: { tool: "coa-period-list", data },
        }
      : {
          key: "period",
          label: t("get.figures.books.noPeriod"),
          detail: t("get.figures.books.noPeriodHint"),
          state: "critical",
          link: {
            tool: canConfigure ? "coa-period-create" : "coa-period-list",
            data,
          },
        },
  ];
  if (drafts?.count) {
    items.push({
      key: "drafts",
      label: `${t("get.figures.books.drafts")}: ${drafts.count}`,
      state: "warning",
      link: {
        tool: "coa-journal-list",
        data: { companyId, status: JournalEntryStatus.DRAFT },
      },
    });
  }
  return success({
    books: {
      kind: "status",
      items,
      link: {
        tool: "coa-period-list",
        label: t("get.figures.books.reviewPeriods"),
        data,
      },
    },
  });
}

async function readFindings({
  companyId,
  user,
  logger,
  locale,
}: Scope): Promise<ResponseType<Figures>> {
  const status = "OPEN";
  const report = await AuditControlsListRepository.list(
    { companyId, status, page: 1, pageSize: 1 },
    user.id,
    logger,
    locale,
  );
  if (!report.success) {
    return report;
  }
  return success({
    auditFindings: report.data.profileConfigured
      ? countFigure(report.data.total, {
          better: "lower",
          link: {
            tool: "audit-controls-list",
            label: auditTranslation.scopedT(locale).t("list.title"),
            data: { companyId, status },
          },
        })
      : undefined,
  });
}

/** Documents without a booking and bookings that do not fit together. */
async function readPostingProblems({
  companyId,
  user,
  logger,
  locale,
}: Scope): Promise<ResponseType<Figures>> {
  const report = await PostingReviewRepository.review(
    { companyId, page: 1, pageSize: 1 },
    logger,
    user.id,
    locale,
  );
  if (!report.success) {
    return report;
  }
  const { t } = postingTranslation.scopedT(locale);
  const issue = (
    value: number,
    kind: (typeof ReviewIssue)[keyof typeof ReviewIssue],
  ): ReturnType<typeof countFigure> =>
    countFigure(value, {
      better: "lower",
      link: {
        tool: POSTING_REVIEW_ALIAS,
        label: t(kind),
        data: { companyId, kind },
      },
    });
  const { counts, matchedCount } = report.data;
  return success({
    postingProblems: countFigure(matchedCount, {
      better: "lower",
      link: {
        tool: POSTING_REVIEW_ALIAS,
        label: t("title"),
        data: { companyId },
      },
    }),
    postingMissingLines: issue(counts.missingLines, ReviewIssue.MISSING_LINES),
    postingInvalidLegs: issue(counts.invalidLegs, ReviewIssue.INVALID_LEGS),
    postingInvoiceLinks: issue(counts.invoiceLinks, ReviewIssue.INVOICE_LINK),
    postingBillLinks: issue(counts.billLinks, ReviewIssue.BILL_LINK),
  });
}

/** Counts what the list shows this person, so a tile never promises more. */
async function countExpenses(
  { companyId, user, logger, locale, t }: Scope,
  scope: ExpenseScope,
): Promise<ResponseType<Extract<SenseResult, { kind: "scalar" }>>> {
  const report = await ExpenseReportListRepository.listReports(
    { companyId, scope, page: 1, pageSize: 1 },
    user.id,
    logger,
    locale,
  );
  return report.success
    ? success(
        countFigure(report.data.total, {
          better: "lower",
          link: {
            tool: EXPENSE_REPORTS_ALIAS,
            label: t("get.figures.expensesToApprove.link"),
            data: { companyId, scope },
          },
        }),
      )
    : report;
}

async function readExpensesToApprove(
  scope: Scope,
): Promise<ResponseType<Figures>> {
  const found = await countExpenses(scope, ExpenseReportScope.TO_APPROVE);
  return found.success ? success({ expensesToApprove: found.data }) : found;
}

async function readExpensesToReimburse(
  scope: Scope,
): Promise<ResponseType<Figures>> {
  const found = await countExpenses(scope, ExpenseReportScope.TO_REIMBURSE);
  return found.success ? success({ expensesToReimburse: found.data }) : found;
}
