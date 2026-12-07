import "server-only";

import { and, asc, desc, eq, gt, inArray, sql } from "drizzle-orm";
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
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

import { accountNodes, journalEntries, journalEntryLines } from "../../db";
import { JournalEntryStatus, LineType } from "../../enum";
import { canWriteJournal } from "../../journal/templates/access";
import { accountingProvisionEvents, accountingProvisions } from "../db";
import { scopedTranslation } from "../i18n";
import {
  buildBadDebtAgingTiers,
  computeBadDebtAgingSuggestion,
  computeRemainingProvisionCents,
  todayIsoDate,
} from "../model";
import type {
  ProvisionsListRequest,
  ProvisionsListResponse,
} from "./definition";

export class ProvisionsListRepository {
  static async list(
    data: ProvisionsListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProvisionsListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      const [company] = await db
        .select({ id: companies.id, currency: companies.currency })
        .from(companies)
        .where(
          and(eq(companies.id, data.companyId), eq(companies.isActive, true)),
        );
      if (!company) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const [filteredRows, allCompanyRows] = await Promise.all([
        db
          .select()
          .from(accountingProvisions)
          .where(
            and(
              eq(accountingProvisions.companyId, data.companyId),
              data.kind ? eq(accountingProvisions.kind, data.kind) : undefined,
              data.status
                ? eq(accountingProvisions.status, data.status)
                : undefined,
            ),
          )
          .orderBy(
            desc(accountingProvisions.effectiveDate),
            desc(accountingProvisions.createdAt),
            desc(accountingProvisions.id),
          ),
        db
          .select({
            currency: accountingProvisions.currency,
            status: accountingProvisions.status,
            originalAmountCents: accountingProvisions.originalAmountCents,
            releasedAmountCents: accountingProvisions.releasedAmountCents,
            utilizedAmountCents: accountingProvisions.utilizedAmountCents,
            provisionAccountId: accountingProvisions.provisionAccountId,
          })
          .from(accountingProvisions)
          .where(eq(accountingProvisions.companyId, data.companyId)),
      ]);

      // Load events for filtered provisions
      const provisionIds = filteredRows.map((row) => row.id);
      const eventRows =
        provisionIds.length > 0
          ? await db
              .select({
                id: accountingProvisionEvents.id,
                provisionId: accountingProvisionEvents.provisionId,
                eventType: accountingProvisionEvents.eventType,
                eventDate: accountingProvisionEvents.eventDate,
                amountCents: accountingProvisionEvents.amountCents,
                counterAccountId: accountingProvisionEvents.counterAccountId,
                journalEntryId: accountingProvisionEvents.journalEntryId,
                journalEntryNumber: journalEntries.entryNumber,
                notes: accountingProvisionEvents.notes,
                idempotencyKey: accountingProvisionEvents.idempotencyKey,
                createdAt: accountingProvisionEvents.createdAt,
              })
              .from(accountingProvisionEvents)
              .innerJoin(
                journalEntries,
                eq(journalEntries.id, accountingProvisionEvents.journalEntryId),
              )
              .where(
                inArray(accountingProvisionEvents.provisionId, provisionIds),
              )
              .orderBy(
                asc(accountingProvisionEvents.eventDate),
                asc(accountingProvisionEvents.createdAt),
              )
          : [];

      const accountIds = [
        ...new Set([
          ...filteredRows.flatMap((row) => [
            row.expenseAccountId,
            row.provisionAccountId,
          ]),
          ...eventRows
            .map((evt) => evt.counterAccountId)
            .filter((id): id is string => id !== null),
        ]),
      ];

      const accountRows =
        accountIds.length > 0
          ? await db
              .select({
                id: accountNodes.id,
                code: accountNodes.code,
                name: accountNodes.name,
              })
              .from(accountNodes)
              .where(inArray(accountNodes.id, accountIds))
          : [];
      const accountMap = new Map(accountRows.map((a) => [a.id, a]));

      const eventsByProvision = new Map<
        string,
        ProvisionsListResponse["provisions"][number]["events"]
      >();
      for (const evt of eventRows) {
        const counterAcc = evt.counterAccountId
          ? accountMap.get(evt.counterAccountId)
          : undefined;
        const bucket = eventsByProvision.get(evt.provisionId) ?? [];
        bucket.push({
          id: evt.id,
          eventType: evt.eventType,
          eventDate: evt.eventDate,
          amountCents: evt.amountCents,
          counterAccountId: evt.counterAccountId,
          counterAccountCode: counterAcc?.code ?? null,
          counterAccountName: counterAcc?.name ?? null,
          journalEntryId: evt.journalEntryId,
          journalEntryNumber: evt.journalEntryNumber,
          notes: evt.notes,
          idempotencyKey: evt.idempotencyKey,
          createdAt: evt.createdAt.toISOString(),
        });
        eventsByProvision.set(evt.provisionId, bucket);
      }

      // Compute GL reconciliation by currency
      const reconciliationMap = new Map<
        string,
        {
          currency: string;
          activeCount: number;
          draftCount: number;
          totalOriginalCents: number;
          totalReleasedCents: number;
          totalUtilizedCents: number;
          totalRemainingCents: number;
          glPostedNetCreditCents: number;
          varianceCents: number;
        }
      >();
      const allProvisionAccountIds = new Set<string>();

      for (const row of allCompanyRows) {
        const currency = row.currency.toUpperCase();
        allProvisionAccountIds.add(row.provisionAccountId);
        const bucket = reconciliationMap.get(currency) ?? {
          currency,
          activeCount: 0,
          draftCount: 0,
          totalOriginalCents: 0,
          totalReleasedCents: 0,
          totalUtilizedCents: 0,
          totalRemainingCents: 0,
          glPostedNetCreditCents: 0,
          varianceCents: 0,
        };
        if (row.status === "DRAFT") {
          bucket.draftCount += 1;
        } else {
          const remaining = computeRemainingProvisionCents(
            row.originalAmountCents,
            row.releasedAmountCents,
            row.utilizedAmountCents,
          );
          if (remaining > 0) {
            bucket.activeCount += 1;
          }
          bucket.totalOriginalCents += row.originalAmountCents;
          bucket.totalReleasedCents += row.releasedAmountCents;
          bucket.totalUtilizedCents += row.utilizedAmountCents;
          bucket.totalRemainingCents += remaining;
        }
        reconciliationMap.set(currency, bucket);
      }

      if (allProvisionAccountIds.size > 0) {
        const glRows = await db
          .select({
            currency: journalEntryLines.currency,
            netCredit: sql<string>`coalesce(sum(case when ${journalEntryLines.type} = ${LineType.CREDIT} then ${journalEntryLines.amount} else -${journalEntryLines.amount} end), 0)`,
          })
          .from(journalEntryLines)
          .innerJoin(
            journalEntries,
            eq(journalEntries.id, journalEntryLines.journalEntryId),
          )
          .where(
            and(
              eq(journalEntries.companyId, data.companyId),
              eq(journalEntries.status, JournalEntryStatus.POSTED),
              inArray(journalEntryLines.accountId, [...allProvisionAccountIds]),
            ),
          )
          .groupBy(journalEntryLines.currency);

        for (const glRow of glRows) {
          const currency = glRow.currency.toUpperCase();
          const glCents = Math.round(Number(glRow.netCredit) * 100);
          const bucket = reconciliationMap.get(currency) ?? {
            currency,
            activeCount: 0,
            draftCount: 0,
            totalOriginalCents: 0,
            totalReleasedCents: 0,
            totalUtilizedCents: 0,
            totalRemainingCents: 0,
            glPostedNetCreditCents: 0,
            varianceCents: 0,
          };
          bucket.glPostedNetCreditCents = glCents;
          reconciliationMap.set(currency, bucket);
        }
      }

      const reconciliationByCurrency = [...reconciliationMap.values()]
        .map((row) => ({
          ...row,
          varianceCents: row.glPostedNetCreditCents - row.totalRemainingCents,
        }))
        .toSorted((a, b) => a.currency.localeCompare(b.currency));

      // Optional AR aging bad-debt allowance preview using src/finance/document-balance.ts
      // Scoped strictly to a single currency (defaulting to company functional currency)
      // so cross-currency amounts are never summed together.
      let agingPreview: ProvisionsListResponse["agingPreview"] = null;
      if (data.includeAgingPreview) {
        const asOfDate = data.asOfDate ?? todayIsoDate();
        const agingCurrency = (
          data.currency ??
          company.currency ??
          "EUR"
        ).toUpperCase();
        const balanceParts = getInvoiceOpenBalanceParts(db, data.companyId);
        const openInvoiceRows = await db
          .select({
            invoiceId: paymentInvoices.id,
            invoiceNumber: sql<
              string | null
            >`coalesce(${paymentInvoices.invoiceNumber}, case when ${paymentInvoices.invoiceSequenceNumber} is not null then 'INV-' || ${paymentInvoices.invoiceSequenceNumber}::text else null end)`,
            counterpartyName: sql<
              string | null
            >`case when jsonb_typeof(${paymentInvoices.metadata}->'customerName') = 'string' then nullif(trim(${paymentInvoices.metadata}->>'customerName'), '') end`,
            dueDate: paymentInvoices.dueDate,
            currency: paymentInvoices.currency,
            openAmountCents:
              sql<number>`round(${balanceParts.openAmount} * 100)`.mapWith(
                Number,
              ),
          })
          .from(paymentInvoices)
          .leftJoin(balanceParts.payments, balanceParts.paymentJoin)
          .leftJoin(balanceParts.credits, balanceParts.creditJoin)
          .where(
            and(
              eq(paymentInvoices.companyId, data.companyId),
              eq(paymentInvoices.status, InvoiceStatus.OPEN),
              gt(paymentInvoices.amount, "0"),
            ),
          )
          .orderBy(asc(paymentInvoices.dueDate), asc(paymentInvoices.id));

        const tiers = buildBadDebtAgingTiers({
          tier91To180RatePercent: data.tier91To180RatePercent,
          tier181To365RatePercent: data.tier181To365RatePercent,
          tierOver365RatePercent: data.tierOver365RatePercent,
        });

        agingPreview = computeBadDebtAgingSuggestion(
          openInvoiceRows.map((row) => ({
            invoiceId: row.invoiceId,
            invoiceNumber: row.invoiceNumber,
            counterpartyName: row.counterpartyName,
            dueDate: row.dueDate,
            currency: row.currency,
            openAmountCents: row.openAmountCents,
          })),
          asOfDate,
          tiers,
          agingCurrency,
        );
      }

      const provisions = filteredRows.map((row) => {
        const expenseAcc = accountMap.get(row.expenseAccountId);
        const provisionAcc = accountMap.get(row.provisionAccountId);
        const events = eventsByProvision.get(row.id) ?? [];
        const lastEvent = events.length > 0 ? events[events.length - 1] : null;
        const remainingAmountCents = computeRemainingProvisionCents(
          row.originalAmountCents,
          row.releasedAmountCents,
          row.utilizedAmountCents,
        );

        return {
          id: row.id,
          companyId: row.companyId,
          provisionNumber: row.provisionNumber,
          kind: row.kind,
          status: row.status,
          title: row.title,
          description: row.description,
          basisSummary: row.basisSummary,
          counterpartyName: row.counterpartyName,
          sourceDocumentRef: row.sourceDocumentRef,
          currency: row.currency,
          originalAmountCents: row.originalAmountCents,
          releasedAmountCents: row.releasedAmountCents,
          utilizedAmountCents: row.utilizedAmountCents,
          remainingAmountCents,
          expenseAccountId: row.expenseAccountId,
          expenseAccountCode: expenseAcc?.code ?? row.expenseAccountId,
          expenseAccountName: expenseAcc?.name ?? "",
          provisionAccountId: row.provisionAccountId,
          provisionAccountCode: provisionAcc?.code ?? row.provisionAccountId,
          provisionAccountName: provisionAcc?.name ?? "",
          effectiveDate: row.effectiveDate,
          reviewDate: row.reviewDate,
          eventCount: events.length,
          lastEventDate: lastEvent?.eventDate ?? null,
          lastEventType: lastEvent?.eventType ?? null,
          events,
          createdAt: row.createdAt.toISOString(),
          updatedAt: row.updatedAt.toISOString(),
        };
      });

      return success({
        scopeCompanyId: data.companyId,
        canWrite: canWriteJournal(auth.data.role),
        total: provisions.length,
        reconciliationByCurrency,
        provisions,
        agingPreview,
      });
    } catch (error) {
      logger.error("Error listing provisions", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
