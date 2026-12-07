import "server-only";

import {
  and,
  asc,
  count,
  eq,
  inArray,
  lte,
  notInArray,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";

import { journalEntries, journalEntryLines } from "../../db";
import { JournalEntryStatus, JournalSourceType, LineType } from "../../enum";
import { validateJournalLines } from "../../shared/journal-validation";
import {
  findOpenPeriod,
  haveCompanyAccounts,
  type LedgerTransaction,
  lockLedgerCompany,
  nextJournalEntryNumber,
} from "../../shared/ledger-write";
import { journalAccrualInstallments, journalAccrualSchedules } from "./db";
import type { AccrualRunOutcome, AccrualScheduleKind } from "./enum";
import { scopedTranslation } from "./i18n";
import { currentYearMonth } from "./math";

export {
  addMonths,
  buildInstallmentPlan,
  currentYearMonth,
  endOfMonthDate,
  formatCents,
  parseAmountToCents,
  type PlannedInstallment,
  splitAmountIntoInstallments,
} from "./math";

export interface AccrualRunItem {
  companyId: string;
  scheduleId: string;
  scheduleNumber: string;
  scheduleName: string;
  kind: AccrualScheduleKind;
  installmentId: string;
  installmentIndex: number;
  periodMonth: string;
  postingDate: string;
  amount: string;
  currency: string;
  outcome: AccrualRunOutcome;
  journalEntryId: string | null;
  journalEntryNumber: string | null;
  error: string | null;
}

export interface AccrualRunSummary {
  asOfMonth: string;
  preview: boolean;
  processedCount: number;
  postedCount: number;
  previewCount: number;
  skippedCount: number;
  failedCount: number;
  completedScheduleCount: number;
  items: AccrualRunItem[];
}

export async function nextAccrualScheduleNumber(
  tx: LedgerTransaction,
  companyId: string,
  year: number,
): Promise<string> {
  const prefix = `ACC-${year}-`;
  const [result] = await tx
    .select({
      sequence: sql<string>`coalesce(max(substring(${journalAccrualSchedules.scheduleNumber} from '[0-9]+$')::bigint), 0)`,
    })
    .from(journalAccrualSchedules)
    .where(
      and(
        eq(journalAccrualSchedules.companyId, companyId),
        sql`${journalAccrualSchedules.scheduleNumber} ~ ${`^${prefix}[0-9]{1,15}$`}`,
      ),
    );
  const next = BigInt(result?.sequence ?? "0") + BigInt(1);
  return `${prefix}${next.toString().padStart(4, "0")}`;
}

function parseUtcIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(value);
  if (!match) {
    return null;
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    !Number.isFinite(date.getTime()) ||
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

export async function runDueAccrualInstallments(params: {
  companyId?: string;
  scheduleId?: string;
  asOfMonth?: string;
  dryRun: boolean;
  onlyAutoPost: boolean;
  postedByUserId?: string;
  logger: EndpointLogger;
  locale: CountryLanguage;
}): Promise<AccrualRunSummary> {
  const { t } = scopedTranslation.scopedT(params.locale);
  const asOfMonth = params.asOfMonth ?? currentYearMonth();

  const items: AccrualRunItem[] = [];
  let postedCount = 0;
  let previewCount = 0;
  let skippedCount = 0;
  let failedCount = 0;
  let completedScheduleCount = 0;

  let targetCompanyIds: string[];
  if (params.companyId) {
    const [activeCompany] = await db
      .select({ id: companies.id })
      .from(companies)
      .where(
        and(eq(companies.id, params.companyId), eq(companies.isActive, true)),
      );
    targetCompanyIds = activeCompany ? [activeCompany.id] : [];
  } else {
    const rows = await db
      .selectDistinct({ companyId: journalAccrualSchedules.companyId })
      .from(journalAccrualSchedules)
      .innerJoin(companies, eq(companies.id, journalAccrualSchedules.companyId))
      .where(
        and(
          eq(companies.isActive, true),
          eq(journalAccrualSchedules.status, "ACTIVE"),
          eq(journalAccrualSchedules.autoPost, true),
          params.scheduleId
            ? eq(journalAccrualSchedules.id, params.scheduleId)
            : undefined,
        ),
      );
    targetCompanyIds = rows.map((row) => row.companyId);
  }

  for (const targetCompanyId of targetCompanyIds) {
    if (params.dryRun) {
      await db.transaction(async (tx) => {
        const schedules = await tx
          .select()
          .from(journalAccrualSchedules)
          .where(
            and(
              eq(journalAccrualSchedules.companyId, targetCompanyId),
              eq(journalAccrualSchedules.status, "ACTIVE"),
              params.onlyAutoPost
                ? eq(journalAccrualSchedules.autoPost, true)
                : undefined,
              params.scheduleId
                ? eq(journalAccrualSchedules.id, params.scheduleId)
                : undefined,
            ),
          )
          .orderBy(asc(journalAccrualSchedules.scheduleNumber));

        if (schedules.length === 0) {
          return;
        }
        const scheduleById = new Map(schedules.map((s) => [s.id, s]));
        const dueInstallments = await tx
          .select()
          .from(journalAccrualInstallments)
          .where(
            and(
              eq(journalAccrualInstallments.companyId, targetCompanyId),
              inArray(journalAccrualInstallments.scheduleId, [
                ...scheduleById.keys(),
              ]),
              eq(journalAccrualInstallments.status, "PENDING"),
              lte(journalAccrualInstallments.periodMonth, asOfMonth),
            ),
          )
          .orderBy(
            asc(journalAccrualInstallments.periodMonth),
            asc(journalAccrualInstallments.scheduleId),
            asc(journalAccrualInstallments.installmentIndex),
          );

        for (const inst of dueInstallments) {
          const schedule = scheduleById.get(inst.scheduleId);
          if (!schedule) {
            continue;
          }
          const postingDateObj = parseUtcIsoDate(inst.postingDate);
          const accountsOk =
            schedule.debitAccountId !== schedule.creditAccountId &&
            (await haveCompanyAccounts(tx, targetCompanyId, [
              schedule.debitAccountId,
              schedule.creditAccountId,
            ]));
          const openPeriod = postingDateObj
            ? await findOpenPeriod(tx, targetCompanyId, postingDateObj)
            : undefined;

          if (!accountsOk) {
            failedCount += 1;
            items.push({
              companyId: targetCompanyId,
              scheduleId: schedule.id,
              scheduleNumber: schedule.scheduleNumber,
              scheduleName: schedule.name,
              kind: schedule.kind,
              installmentId: inst.id,
              installmentIndex: inst.installmentIndex,
              periodMonth: inst.periodMonth,
              postingDate: inst.postingDate,
              amount: inst.amount,
              currency: schedule.currency,
              outcome: "FAILED",
              journalEntryId: null,
              journalEntryNumber: null,
              error: t("errors.invalidAccounts"),
            });
          } else if (!openPeriod) {
            failedCount += 1;
            items.push({
              companyId: targetCompanyId,
              scheduleId: schedule.id,
              scheduleNumber: schedule.scheduleNumber,
              scheduleName: schedule.name,
              kind: schedule.kind,
              installmentId: inst.id,
              installmentIndex: inst.installmentIndex,
              periodMonth: inst.periodMonth,
              postingDate: inst.postingDate,
              amount: inst.amount,
              currency: schedule.currency,
              outcome: "FAILED",
              journalEntryId: null,
              journalEntryNumber: null,
              error: t("errors.periodClosed"),
            });
          } else {
            previewCount += 1;
            items.push({
              companyId: targetCompanyId,
              scheduleId: schedule.id,
              scheduleNumber: schedule.scheduleNumber,
              scheduleName: schedule.name,
              kind: schedule.kind,
              installmentId: inst.id,
              installmentIndex: inst.installmentIndex,
              periodMonth: inst.periodMonth,
              postingDate: inst.postingDate,
              amount: inst.amount,
              currency: schedule.currency,
              outcome: "PREVIEW",
              journalEntryId: null,
              journalEntryNumber: null,
              error: null,
            });
          }
        }
      });
      continue;
    }

    await db.transaction(async (tx) => {
      const company = await lockLedgerCompany(tx, targetCompanyId);
      if (!company) {
        return;
      }

      const schedules = await tx
        .select()
        .from(journalAccrualSchedules)
        .where(
          and(
            eq(journalAccrualSchedules.companyId, targetCompanyId),
            eq(journalAccrualSchedules.status, "ACTIVE"),
            params.onlyAutoPost
              ? eq(journalAccrualSchedules.autoPost, true)
              : undefined,
            params.scheduleId
              ? eq(journalAccrualSchedules.id, params.scheduleId)
              : undefined,
          ),
        )
        .orderBy(asc(journalAccrualSchedules.scheduleNumber));

      if (schedules.length === 0) {
        return;
      }
      const scheduleById = new Map(schedules.map((s) => [s.id, s]));

      const dueInstallments = await tx
        .select()
        .from(journalAccrualInstallments)
        .where(
          and(
            eq(journalAccrualInstallments.companyId, targetCompanyId),
            inArray(journalAccrualInstallments.scheduleId, [
              ...scheduleById.keys(),
            ]),
            eq(journalAccrualInstallments.status, "PENDING"),
            lte(journalAccrualInstallments.periodMonth, asOfMonth),
          ),
        )
        .orderBy(
          asc(journalAccrualInstallments.periodMonth),
          asc(journalAccrualInstallments.scheduleId),
          asc(journalAccrualInstallments.installmentIndex),
        )
        .for("update");

      const touchedScheduleIds = new Set<string>();
      const companyCurrency = (company.currency ?? "EUR").toUpperCase();

      for (const inst of dueInstallments) {
        const schedule = scheduleById.get(inst.scheduleId);
        if (!schedule) {
          continue;
        }
        if (inst.status !== "PENDING" || inst.journalEntryId !== null) {
          skippedCount += 1;
          items.push({
            companyId: targetCompanyId,
            scheduleId: schedule.id,
            scheduleNumber: schedule.scheduleNumber,
            scheduleName: schedule.name,
            kind: schedule.kind,
            installmentId: inst.id,
            installmentIndex: inst.installmentIndex,
            periodMonth: inst.periodMonth,
            postingDate: inst.postingDate,
            amount: inst.amount,
            currency: schedule.currency,
            outcome: "SKIPPED",
            journalEntryId: inst.journalEntryId,
            journalEntryNumber: null,
            error: null,
          });
          continue;
        }

        const accountsOk =
          schedule.debitAccountId !== schedule.creditAccountId &&
          (await haveCompanyAccounts(tx, targetCompanyId, [
            schedule.debitAccountId,
            schedule.creditAccountId,
          ]));
        if (!accountsOk) {
          const message = t("errors.invalidAccounts");
          await tx
            .update(journalAccrualInstallments)
            .set({ lastError: message })
            .where(eq(journalAccrualInstallments.id, inst.id));
          failedCount += 1;
          items.push({
            companyId: targetCompanyId,
            scheduleId: schedule.id,
            scheduleNumber: schedule.scheduleNumber,
            scheduleName: schedule.name,
            kind: schedule.kind,
            installmentId: inst.id,
            installmentIndex: inst.installmentIndex,
            periodMonth: inst.periodMonth,
            postingDate: inst.postingDate,
            amount: inst.amount,
            currency: schedule.currency,
            outcome: "FAILED",
            journalEntryId: null,
            journalEntryNumber: null,
            error: message,
          });
          continue;
        }

        const postingDateObj = parseUtcIsoDate(inst.postingDate);
        const openPeriod = postingDateObj
          ? await findOpenPeriod(tx, targetCompanyId, postingDateObj)
          : undefined;
        if (!postingDateObj || !openPeriod) {
          const message = t("errors.periodClosed");
          await tx
            .update(journalAccrualInstallments)
            .set({ lastError: message })
            .where(eq(journalAccrualInstallments.id, inst.id));
          failedCount += 1;
          items.push({
            companyId: targetCompanyId,
            scheduleId: schedule.id,
            scheduleNumber: schedule.scheduleNumber,
            scheduleName: schedule.name,
            kind: schedule.kind,
            installmentId: inst.id,
            installmentIndex: inst.installmentIndex,
            periodMonth: inst.periodMonth,
            postingDate: inst.postingDate,
            amount: inst.amount,
            currency: schedule.currency,
            outcome: "FAILED",
            journalEntryId: null,
            journalEntryNumber: null,
            error: message,
          });
          continue;
        }

        const numericAmount = Number(inst.amount);
        const currency = schedule.currency.toUpperCase();
        const lineIssue = validateJournalLines(
          [
            { type: LineType.DEBIT, amount: numericAmount, currency },
            { type: LineType.CREDIT, amount: numericAmount, currency },
          ],
          companyCurrency,
        );
        if (lineIssue) {
          const message = t("errors.invalidAmount");
          await tx
            .update(journalAccrualInstallments)
            .set({ lastError: message })
            .where(eq(journalAccrualInstallments.id, inst.id));
          failedCount += 1;
          items.push({
            companyId: targetCompanyId,
            scheduleId: schedule.id,
            scheduleNumber: schedule.scheduleNumber,
            scheduleName: schedule.name,
            kind: schedule.kind,
            installmentId: inst.id,
            installmentIndex: inst.installmentIndex,
            periodMonth: inst.periodMonth,
            postingDate: inst.postingDate,
            amount: inst.amount,
            currency,
            outcome: "FAILED",
            journalEntryId: null,
            journalEntryNumber: null,
            error: message,
          });
          continue;
        }

        const entryNumber = await nextJournalEntryNumber(
          tx,
          targetCompanyId,
          postingDateObj,
        );
        const now = new Date();
        const sourceType =
          schedule.kind === "DEFERRED_REVENUE"
            ? JournalSourceType.REVENUE_RECOGNITION
            : JournalSourceType.MANUAL;

        const [entry] = await tx
          .insert(journalEntries)
          .values({
            companyId: targetCompanyId,
            periodId: openPeriod.id,
            entryNumber,
            date: postingDateObj,
            description: `${schedule.scheduleNumber} (${inst.installmentIndex}/${schedule.installmentCount}): ${schedule.description}`,
            memo: `${schedule.evidenceReference} · ${inst.periodMonth}`,
            status: JournalEntryStatus.POSTED,
            postedAt: now,
            postedByUserId: params.postedByUserId ?? null,
            sourceType,
            sourceId: inst.id,
            updatedAt: now,
          })
          .returning({
            id: journalEntries.id,
            entryNumber: journalEntries.entryNumber,
          });

        if (!entry) {
          failedCount += 1;
          items.push({
            companyId: targetCompanyId,
            scheduleId: schedule.id,
            scheduleNumber: schedule.scheduleNumber,
            scheduleName: schedule.name,
            kind: schedule.kind,
            installmentId: inst.id,
            installmentIndex: inst.installmentIndex,
            periodMonth: inst.periodMonth,
            postingDate: inst.postingDate,
            amount: inst.amount,
            currency,
            outcome: "FAILED",
            journalEntryId: null,
            journalEntryNumber: null,
            error: t("errors.server.description"),
          });
          continue;
        }

        await tx.insert(journalEntryLines).values([
          {
            journalEntryId: entry.id,
            accountId: schedule.debitAccountId,
            type: LineType.DEBIT,
            amount: numericAmount,
            currency,
            functionalAmount: numericAmount,
            functionalCurrency: companyCurrency,
            exchangeRate: 1,
            description: schedule.name,
            sortOrder: 0,
          },
          {
            journalEntryId: entry.id,
            accountId: schedule.creditAccountId,
            type: LineType.CREDIT,
            amount: numericAmount,
            currency,
            functionalAmount: numericAmount,
            functionalCurrency: companyCurrency,
            exchangeRate: 1,
            description: schedule.name,
            sortOrder: 1,
          },
        ]);

        await tx
          .update(journalAccrualInstallments)
          .set({
            status: "POSTED",
            journalEntryId: entry.id,
            lastError: null,
            postedByUserId: params.postedByUserId ?? null,
            postedAt: now,
          })
          .where(eq(journalAccrualInstallments.id, inst.id));

        touchedScheduleIds.add(schedule.id);
        postedCount += 1;
        items.push({
          companyId: targetCompanyId,
          scheduleId: schedule.id,
          scheduleNumber: schedule.scheduleNumber,
          scheduleName: schedule.name,
          kind: schedule.kind,
          installmentId: inst.id,
          installmentIndex: inst.installmentIndex,
          periodMonth: inst.periodMonth,
          postingDate: inst.postingDate,
          amount: inst.amount,
          currency,
          outcome: "POSTED",
          journalEntryId: entry.id,
          journalEntryNumber: entry.entryNumber,
          error: null,
        });
      }

      for (const touchedScheduleId of touchedScheduleIds) {
        const [remainingRow] = await tx
          .select({ count: count() })
          .from(journalAccrualInstallments)
          .where(
            and(
              eq(journalAccrualInstallments.scheduleId, touchedScheduleId),
              notInArray(journalAccrualInstallments.status, [
                "POSTED",
                "SKIPPED",
              ]),
            ),
          );
        if ((remainingRow?.count ?? 0) === 0) {
          await tx
            .update(journalAccrualSchedules)
            .set({ status: "COMPLETED", updatedAt: new Date() })
            .where(eq(journalAccrualSchedules.id, touchedScheduleId));
          completedScheduleCount += 1;
        }
      }
    });
  }

  params.logger.info("Journal accrual run finished", {
    asOfMonth,
    dryRun: params.dryRun,
    onlyAutoPost: params.onlyAutoPost,
    processedCount: items.length,
    postedCount,
    previewCount,
    failedCount,
    completedScheduleCount,
  });

  return {
    asOfMonth,
    preview: params.dryRun,
    processedCount: items.length,
    postedCount,
    previewCount,
    skippedCount,
    failedCount,
    completedScheduleCount,
    items,
  };
}
