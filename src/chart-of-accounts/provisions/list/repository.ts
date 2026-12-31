import "server-only";

import { and, desc, eq, inArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { openCollectionSummary } from "next-vibe/dataflow/dashboard/collection-summary";
import {
  moneyColumns,
  numberColumn,
  statusColumn,
  textColumn,
} from "next-vibe/dataflow/dashboard/figures";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { journalEntries, journalEntryLines } from "../../db";
import { JournalEntryStatus, LineType } from "../../enum";
import { canWriteJournal } from "../../journal/templates/access";
import { accountingProvisions } from "../db";
import { scopedTranslation } from "../i18n";
import { formatCents, setAsideCents } from "../model";
import type {
  ProvisionsListRequest,
  ProvisionsListResponse,
} from "./definition";
import definition, { PROVISIONS_ALIAS } from "./definition";

export class ProvisionsListRepository {
  /** The list and the summary people can arrange above it. */
  static async open(
    data: ProvisionsListRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProvisionsListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    return await openCollectionSummary({
      read: () => this.list(data, user.id, logger, locale),
      responseSchema: definition.GET.responseSchema,
      request: data,
      alias: PROVISIONS_ALIAS,
      title: t("list.title"),
      actor: { user, locale },
      companyId: (list) => list.scopeCompanyId,
      canShare: ({ scopeCompanyId: companyId }) =>
        CompanyAuthRepository.managesCompany(
          user.id,
          companyId,
          logger,
          locale,
        ),
      sourceParams: {
        ...(data.kind === undefined ? {} : { kind: data.kind }),
        ...(data.status === undefined ? {} : { status: data.status }),
      },
      logger,
      result: ({ reconciliationByCurrency }) => {
        const rows = reconciliationByCurrency.filter(
          (row) =>
            row.totalOriginalCents !== 0 || row.glPostedNetCreditCents !== 0,
        );
        return {
          kind: "records",
          columns: [
            textColumn("label", t("fields.currency")),
            ...moneyColumns("register", t("list.registerRemaining")),
            {
              ...numberColumn("ledger", t("list.glNetCredit")),
              currencyColumn: "currency",
            },
            statusColumn("difference", t("list.variance")),
          ],
          rows: rows.map((row) => ({
            key: row.currency,
            cells: {
              label: row.currency,
              register: formatCents(row.totalRemainingCents),
              currency: row.currency,
              ledger: formatCents(row.glPostedNetCreditCents),
              difference: formatMoney(
                formatCents(row.varianceCents),
                row.currency,
                locale,
              ),
            },
            tone: row.varianceCents === 0 ? "good" : "critical",
          })),
          filteredTotal: rows.length,
          nextCursor: null,
        };
      },
    });
  }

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
        .select({ id: companies.id })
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
          const remaining = setAsideCents(row);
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

      const provisions = filteredRows.map((row) => ({
        id: row.id,
        title: row.title,
        provisionNumber: row.provisionNumber,
        kind: row.kind,
        counterpartyName: row.counterpartyName,
        effectiveDate: row.effectiveDate,
        reviewDate: row.reviewDate,
        currency: row.currency,
        originalAmount: formatCents(row.originalAmountCents),
        remainingAmount: formatCents(setAsideCents(row)),
        status: row.status,
      }));

      return success({
        scopeCompanyId: data.companyId,
        canWrite: canWriteJournal(auth.data.role),
        total: provisions.length,
        draftCount: allCompanyRows.filter((row) => row.status === "DRAFT")
          .length,
        reconciliationByCurrency,
        provisions,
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
