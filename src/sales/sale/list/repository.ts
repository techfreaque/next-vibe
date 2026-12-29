/**
 * Sales Register List Repository
 * Pages one company's sales and refunds from the single sales sources; without
 * a company it opens the caller's first company by name, like the order list.
 */

import "server-only";

import { and, asc, count, desc, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { documentPage } from "@/finance/document-list";
import { PaymentProvider } from "@/payment/enum";

import { SaleKind, SaleKindDB, SalesChannel, SalesChannelDB } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  salesRegister,
  type SalesRegisterFilter,
  salesRegisterWhere,
} from "../shared/register";
import type {
  SalesRegisterRequestOutput,
  SalesRegisterResponseOutput,
} from "./definition";

/** Provider brand names: proper nouns, the same in every language. */
const PROVIDER_BRANDS: Record<string, string> = {
  [PaymentProvider.STRIPE]: "Stripe",
  [PaymentProvider.WHOP]: "Whop",
  [PaymentProvider.NOWPAYMENTS]: "NOWPayments",
};

/** The day after an inclusive YYYY-MM-DD, as an exclusive bound. */
function dayAfter(day: string): string {
  const next = new Date(`${day}T00:00:00.000Z`);
  next.setUTCDate(next.getUTCDate() + 1);
  return next.toISOString().slice(0, 10);
}

/** First active company of the caller by name, null when none. */
export async function firstMemberCompany(
  userId: string,
): Promise<string | null> {
  const [first] = await db
    .select({ companyId: companyMembers.companyId })
    .from(companyMembers)
    .innerJoin(companies, eq(companies.id, companyMembers.companyId))
    .where(
      and(
        eq(companyMembers.userId, userId),
        activeCompanyOperationsMembership(),
        eq(companies.isActive, true),
      ),
    )
    .orderBy(asc(companies.name))
    .limit(1);
  return first?.companyId ?? null;
}

const channelOf = (value: string): (typeof SalesChannelDB)[number] =>
  SalesChannelDB.find((channel) => channel === value) ?? SalesChannel.INVOICE;
const kindOf = (value: string): (typeof SaleKindDB)[number] =>
  SaleKindDB.find((kind) => kind === value) ?? SaleKind.SALE;

export class SalesRegisterRepository {
  static async listSales(
    userId: string,
    data: SalesRegisterRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SalesRegisterResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const pageSize = data.pageSize;
    try {
      const companyId = data.companyId ?? (await firstMemberCompany(userId));
      if (!companyId) {
        return success({
          selectedCompanyId: null,
          total: 0,
          ...documentPage(0, data.page, pageSize),
          totals: [],
          sales: [],
        });
      }
      const access = await CompanyAuthRepository.requireMember(
        userId,
        companyId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!access.success) {
        return fail({
          message: t("list.errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const filter: SalesRegisterFilter = {
        companyId,
        from: data.from,
        until: data.to ? dayAfter(data.to) : undefined,
        channel: data.channel,
        kind: data.kind,
        search: data.search,
      };
      const rows = salesRegister(db, filter);
      const where = salesRegisterWhere(rows, filter);
      const totals = await db
        .select({
          currency: rows.currency,
          count: count(),
          amount: sql<number>`coalesce(sum(${rows.total}::numeric), 0)`.mapWith(
            Number,
          ),
        })
        .from(rows)
        .where(where)
        .groupBy(rows.currency)
        .orderBy(rows.currency);
      const total = totals.reduce((sum, row) => sum + row.count, 0);
      const pagination = documentPage(total, data.page, pageSize);
      const page = await db
        .select()
        .from(rows)
        .where(where)
        .orderBy(desc(rows.day), desc(rows.number), desc(rows.id))
        .limit(pageSize)
        .offset((pagination.currentPage - 1) * pageSize);

      return success({
        selectedCompanyId: companyId,
        total,
        ...pagination,
        totals: totals.map((row) => ({
          currency: row.currency,
          amount: Math.round(row.amount * 100) / 100,
        })),
        sales: page.map((row) => ({
          id: row.id,
          source: row.source,
          day: row.day,
          number: row.number,
          customerName: row.customerName,
          channel: channelOf(row.channel),
          provider: row.provider
            ? (PROVIDER_BRANDS[row.provider] ?? null)
            : null,
          kind: kindOf(row.kind),
          currency: row.currency,
          total: Number(row.total),
        })),
      });
    } catch (error) {
      logger.error("Failed to list sales", parseError(error));
      return fail({
        message: t("list.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
