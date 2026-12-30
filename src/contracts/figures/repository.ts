import "server-only";

import { and, asc, eq, gte, inArray, isNull, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  numberColumn,
  textColumn,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";

import { contracts } from "../db";
import { ContractKind, ContractStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import { isoToday } from "../shared/logic";
import { contractCompany, contractFail } from "../shared/server";
import type {
  ContractFiguresRequest,
  ContractFiguresResponse,
} from "./definition";
import { priceCheckFigureKeys, priceCheckFigures } from "./price-check";

export class ContractFiguresRepository {
  static async read(
    data: ContractFiguresRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ContractFiguresResponse>> {
    try {
      const company = await contractCompany(
        userId,
        data.companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const priceCheck = data.figures?.some((key) =>
        priceCheckFigureKeys.has(key),
      )
        ? await priceCheckFigures(
            data,
            company.data.currency,
            userId,
            logger,
            locale,
          )
        : success({});
      if (
        !priceCheck.success ||
        !wantsFigure(data.figures, "monthlyOutgoingCosts")
      ) {
        return priceCheck;
      }

      const active = eq(contracts.status, ContractStatus.ACTIVE);
      const draft = eq(contracts.status, ContractStatus.DRAFT);
      const missing = isNull(contracts.monthlyAmount);
      const rows = await db
        .select({
          currency: contracts.currency,
          active: sql<
            string | null
          >`sum(${contracts.monthlyAmount}) filter (where ${active})`,
          draft: sql<
            string | null
          >`sum(${contracts.monthlyAmount}) filter (where ${draft})`,
          activeMissing:
            sql`count(*) filter (where ${active} and ${missing})`.mapWith(
              Number,
            ),
          draftMissing:
            sql`count(*) filter (where ${draft} and ${missing})`.mapWith(
              Number,
            ),
        })
        .from(contracts)
        .where(
          and(
            eq(contracts.companyId, company.data.id),
            eq(contracts.kind, ContractKind.VENDOR),
            inArray(contracts.status, [
              ContractStatus.ACTIVE,
              ContractStatus.DRAFT,
            ]),
            or(isNull(contracts.endDate), gte(contracts.endDate, isoToday())),
          ),
        )
        .groupBy(contracts.currency)
        .orderBy(asc(contracts.currency));

      const { t } = scopedTranslation.scopedT(locale);
      const currencies = new Intl.DisplayNames(toIntlLocale(locale), {
        type: "currency",
      });
      return success({
        ...priceCheck.data,
        monthlyOutgoingCosts: {
          kind: "records",
          columns: [
            textColumn("currencyName", t("fields.currency")),
            {
              ...numberColumn("active", t("figures.active")),
              currencyColumn: "currency",
            },
            {
              ...numberColumn("draft", t("figures.draft")),
              currencyColumn: "currency",
            },
            numberColumn("activeMissing", t("figures.activeMissing")),
            numberColumn("draftMissing", t("figures.draftMissing")),
          ],
          rows: rows.map((cells) => ({
            key: cells.currency,
            cells: {
              ...cells,
              currencyName: currencies.of(cells.currency) ?? cells.currency,
            },
          })),
          filteredTotal: rows.length,
          nextCursor: null,
        },
      });
    } catch (error) {
      logger.error("Failed to read contract figures", parseError(error));
      return contractFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
