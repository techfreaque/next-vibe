import "server-only";

import { and, between, desc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  collectionSummaryResult,
  openCollectionSummary,
} from "next-vibe/dataflow/dashboard/collection-summary";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { formatCents } from "@/chart-of-accounts/provisions/model";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { type TaxWithholdingRecord, taxWithholdingRecords } from "../../db";
import { WithholdingDirection, WithholdingStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { intlFail, loadIntlTaxCompany } from "../../shared/company";
import type {
  WithholdingListRequest,
  WithholdingListResponse,
} from "./definition";
import definition, { WITHHOLDING_ALIAS } from "./definition";

function sumByCurrency(
  rows: readonly TaxWithholdingRecord[],
): { currency: string; amountCents: number }[] {
  const totals = new Map<string, number>();
  for (const row of rows) {
    totals.set(
      row.currency,
      (totals.get(row.currency) ?? 0) + row.withheldCents,
    );
  }
  return [...totals.entries()]
    .filter(([, amountCents]) => amountCents !== 0)
    .map(([currency, amountCents]) => ({ currency, amountCents }));
}

export class WithholdingListRepository {
  /** The list and the summary people can arrange above it. */
  static async open(
    data: WithholdingListRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<WithholdingListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    return await openCollectionSummary({
      read: () => this.list(data, user.id, logger, locale),
      responseSchema: definition.GET.responseSchema,
      request: data,
      alias: WITHHOLDING_ALIAS,
      title: t("withholdingList.title"),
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
        ...(data.year === undefined ? {} : { year: data.year }),
        ...(data.direction === undefined ? {} : { direction: data.direction }),
        ...(data.status === undefined ? {} : { status: data.status }),
      },
      logger,
      result: (list) => {
        const kinds = ["toRemit", "remitted", "creditable"] as const;
        return collectionSummaryResult({
          locale,
          labels: Object.fromEntries(
            kinds.map((kind) => [kind, t(`fields.${kind}`)]),
          ),
          amounts: {
            scope: "all",
            cells: Object.fromEntries(
              kinds
                .filter((kind) => list[kind].length > 0)
                .map((kind) => [
                  kind,
                  {
                    scope: "all",
                    sums: list[kind].map(({ currency, amountCents }) => ({
                      currency,
                      amount: formatCents(amountCents),
                    })),
                  },
                ]),
            ),
          },
        });
      },
    });
  }

  static async list(
    data: WithholdingListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<WithholdingListResponse>> {
    try {
      const company = await loadIntlTaxCompany(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const rows = await db
        .select()
        .from(taxWithholdingRecords)
        .where(
          and(
            eq(taxWithholdingRecords.companyId, data.companyId),
            data.year
              ? between(
                  taxWithholdingRecords.paymentDate,
                  `${data.year}-01-01`,
                  `${data.year}-12-31`,
                )
              : undefined,
          ),
        )
        .orderBy(desc(taxWithholdingRecords.paymentDate))
        .limit(5000);
      const withheld = rows.filter(
        (row) => row.direction === WithholdingDirection.WITHHELD,
      );
      const suffered = rows.filter(
        (row) =>
          row.direction === WithholdingDirection.SUFFERED &&
          row.status !== WithholdingStatus.CANCELLED,
      );
      return success({
        scopeCompanyId: data.companyId,
        canWrite: company.data.canWrite,
        openCount: rows.filter((row) => row.status === WithholdingStatus.OPEN)
          .length,
        records: rows
          .filter(
            (row) =>
              (!data.direction || row.direction === data.direction) &&
              (!data.status || row.status === data.status),
          )
          .map((row) => ({
            id: row.id,
            payeeName: row.payeeName,
            counterpartyCountry: formatCountryDisplayName(
              row.counterpartyCountry,
              locale,
            ),
            direction: row.direction,
            incomeType: row.incomeType,
            paymentDate: row.paymentDate,
            dueDate: row.dueDate,
            currency: row.currency,
            grossAmount: formatCents(row.grossCents),
            withheldAmount: formatCents(row.withheldCents),
            status: row.status,
          })),
        toRemit: sumByCurrency(
          withheld.filter((row) => row.status === WithholdingStatus.OPEN),
        ),
        remitted: sumByCurrency(
          withheld.filter((row) => row.status === WithholdingStatus.REMITTED),
        ),
        creditable: sumByCurrency(suffered),
      });
    } catch (error) {
      logger.error("Withholding register failed", parseError(error));
      return intlFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
