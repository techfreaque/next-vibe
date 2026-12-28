import "server-only";

import { and, between, desc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";

import { type TaxWithholdingRecord, taxWithholdingRecords } from "../../db";
import { WithholdingDirection, WithholdingStatus } from "../../enum";
import { toRecordView } from "../../record-view";
import { intlFail, loadIntlTaxCompany } from "../../shared";
import type {
  WithholdingListRequest,
  WithholdingListResponse,
} from "./definition";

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
      const year = data.year ?? new Date().getUTCFullYear();
      const rows = await db
        .select()
        .from(taxWithholdingRecords)
        .where(
          and(
            eq(taxWithholdingRecords.companyId, data.companyId),
            between(
              taxWithholdingRecords.paymentDate,
              `${year}-01-01`,
              `${year}-12-31`,
            ),
          ),
        )
        .orderBy(desc(taxWithholdingRecords.paymentDate))
        .limit(5000);
      const withheld = rows.filter(
        (row) => row.direction === WithholdingDirection.WITHHELD,
      );
      const suffered = rows.filter(
        (row) => row.direction === WithholdingDirection.SUFFERED,
      );
      return success({
        records: rows.map(toRecordView),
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
