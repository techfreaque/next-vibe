/**
 * Sales Dashboard Repository
 * Counts and totals for one company's quotes and sales orders. Without a
 * company it opens the caller's first company by name, like the order list.
 */

import "server-only";

import { and, asc, count, desc, eq, gte, inArray, ne, sql } from "drizzle-orm";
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

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { crmOpportunities, crmStages } from "@/crm/db";
import { OpportunityStatus } from "@/crm/enum";
import { scopedTranslation as crmTranslation } from "@/crm/i18n";
import { stageDisplayName } from "@/crm/stage/shared/stages";
import { canManageCompanyDocuments } from "@/finance/document-company-scope";
import { paymentEstimates } from "@/payment/db";
import { EstimateStatus } from "@/payment/enum";

import { salesOrders } from "../db";
import { SalesInvoiceStatus, SalesOrderStatus } from "../enum";
import { salesByMonth } from "../sale/register";
import type {
  SalesDashboardRequestOutput,
  SalesDashboardResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

const WRITE_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
  CompanyMemberRole.MEMBER,
];

const RECENT_LIMIT = 8;

type RecentRow = SalesDashboardResponseOutput["recent"][number];
type QueueOrder = NonNullable<
  SalesDashboardResponseOutput["workQueue"]
>["drafts"][number];

async function salesQueue(
  companyId: string,
  locale: CountryLanguage,
  canInvoice: boolean,
): Promise<SalesDashboardResponseOutput["workQueue"]> {
  const requestScope = and(
    eq(crmOpportunities.companyId, companyId),
    eq(crmOpportunities.status, OpportunityStatus.OPEN),
  );
  const orderScope = eq(salesOrders.companyId, companyId);
  const draftScope = and(
    orderScope,
    eq(salesOrders.status, SalesOrderStatus.DRAFT),
  );
  const invoiceScope = and(
    orderScope,
    inArray(salesOrders.invoiceStatus, [
      SalesInvoiceStatus.TO_INVOICE,
      SalesInvoiceStatus.PARTIALLY_INVOICED,
    ]),
    ne(salesOrders.status, SalesOrderStatus.CANCELLED),
  );
  const orderRows = async (
    scope: typeof draftScope,
  ): Promise<(Omit<QueueOrder, "date"> & { date: Date })[]> =>
    db
      .select({
        id: salesOrders.id,
        number: salesOrders.orderNumber,
        customer: contactPartners.name,
        currency: salesOrders.currency,
        total: salesOrders.total,
        date: salesOrders.orderDate,
        status: salesOrders.status,
        invoiceStatus: salesOrders.invoiceStatus,
      })
      .from(salesOrders)
      .innerJoin(
        contactPartners,
        and(
          eq(contactPartners.id, salesOrders.partnerId),
          eq(contactPartners.companyId, companyId),
        ),
      )
      .where(scope)
      .orderBy(asc(salesOrders.orderDate), asc(salesOrders.id))
      .limit(5);
  const [requests, [requestCount], drafts, [draftCount], toInvoice] =
    await Promise.all([
      db
        .select({
          id: crmOpportunities.id,
          title: crmOpportunities.title,
          customer: sql<
            string | null
          >`coalesce(${contactPartners.name}, ${crmOpportunities.companyName}, ${crmOpportunities.contactName})`,
          name: crmStages.name,
          nameKey: crmStages.nameKey,
          currency: crmOpportunities.currency,
          value: crmOpportunities.expectedRevenue,
          estimateId: crmOpportunities.estimateId,
        })
        .from(crmOpportunities)
        .innerJoin(
          crmStages,
          and(
            eq(crmStages.id, crmOpportunities.stageId),
            eq(crmStages.companyId, companyId),
          ),
        )
        .leftJoin(
          contactPartners,
          and(
            eq(contactPartners.id, crmOpportunities.partnerId),
            eq(contactPartners.companyId, companyId),
          ),
        )
        .where(requestScope)
        .orderBy(
          asc(crmOpportunities.expectedCloseDate),
          asc(crmOpportunities.createdAt),
          asc(crmOpportunities.id),
        )
        .limit(5),
      db.select({ value: count() }).from(crmOpportunities).where(requestScope),
      orderRows(draftScope),
      db.select({ value: count() }).from(salesOrders).where(draftScope),
      orderRows(invoiceScope),
    ]);
  const { t } = crmTranslation.scopedT(locale);
  return {
    canInvoice,
    requestCount: requestCount?.value ?? 0,
    draftCount: draftCount?.value ?? 0,
    requests: requests.map(({ name, nameKey, value, ...row }) => ({
      ...row,
      stage: stageDisplayName({ name, nameKey }, t),
      value: value === null ? null : Number(value),
    })),
    drafts: drafts.map(({ date, ...row }) => ({
      ...row,
      date: date.toISOString(),
    })),
    toInvoice: toInvoice.map(({ date, ...row }) => ({
      ...row,
      date: date.toISOString(),
    })),
  };
}

export class SalesDashboardRepository {
  static async getDashboard(
    userId: string,
    data: SalesDashboardRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SalesDashboardResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      let companyId = data.companyId;
      if (!companyId) {
        const [first] = await db
          .select({ companyId: companyMembers.companyId })
          .from(companyMembers)
          .innerJoin(companies, eq(companies.id, companyMembers.companyId))
          .where(
            and(
              eq(companyMembers.userId, userId),
              eq(companyMembers.isActive, true),
              eq(companies.isActive, true),
            ),
          )
          .orderBy(asc(companies.name))
          .limit(1);
        if (!first) {
          return success({
            selectedCompanyId: null,
            canWrite: false,
            openQuoteCount: 0,
            toDeliverCount: 0,
            toInvoiceCount: 0,
            confirmedThisMonthCount: 0,
            moneyByCurrency: [],
            salesByMonth: [],
            recent: [],
          });
        }
        companyId = first.companyId;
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
          message: t("get.errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const now = new Date();
      const monthStart = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1),
      );
      const orderScope = eq(salesOrders.companyId, companyId);
      const quoteScope = eq(paymentEstimates.companyId, companyId);
      const openQuote = inArray(paymentEstimates.status, [
        EstimateStatus.DRAFT,
        EstimateStatus.SENT,
      ]);
      const soldThisMonth = and(
        inArray(salesOrders.status, [
          SalesOrderStatus.CONFIRMED,
          SalesOrderStatus.PARTIALLY_DELIVERED,
          SalesOrderStatus.DELIVERED,
        ]),
        gte(salesOrders.confirmedAt, monthStart),
      );

      const [
        company,
        orderCounts,
        quoteValues,
        yearMonths,
        orders,
        quotes,
        workQueue,
      ] = await Promise.all([
        db
          .select({ currency: companies.currency })
          .from(companies)
          .where(eq(companies.id, companyId))
          .limit(1),
        db
          .select({
            toDeliver:
              sql<number>`count(*) filter (where ${inArray(salesOrders.status, [SalesOrderStatus.CONFIRMED, SalesOrderStatus.PARTIALLY_DELIVERED])})`.mapWith(
                Number,
              ),
            toInvoice:
              sql<number>`count(*) filter (where ${and(inArray(salesOrders.invoiceStatus, [SalesInvoiceStatus.TO_INVOICE, SalesInvoiceStatus.PARTIALLY_INVOICED]), ne(salesOrders.status, SalesOrderStatus.CANCELLED))})`.mapWith(
                Number,
              ),
            confirmedThisMonth:
              sql<number>`count(*) filter (where ${soldThisMonth})`.mapWith(
                Number,
              ),
          })
          .from(salesOrders)
          .where(orderScope),
        db
          .select({
            currency: paymentEstimates.currency,
            count: sql<number>`count(*)`.mapWith(Number),
            amount:
              sql<number>`coalesce(sum(${paymentEstimates.total}),0)`.mapWith(
                Number,
              ),
          })
          .from(paymentEstimates)
          .where(and(quoteScope, openQuote))
          .groupBy(paymentEstimates.currency),
        salesByMonth(db, {
          companyId,
          from: `${now.getUTCFullYear()}-01-01`,
          until: `${now.getUTCFullYear() + 1}-01-01`,
        }),
        db
          .select({
            id: salesOrders.id,
            number: salesOrders.orderNumber,
            customer: contactPartners.name,
            createdAt: salesOrders.createdAt,
            currency: salesOrders.currency,
            total: salesOrders.total,
          })
          .from(salesOrders)
          .leftJoin(
            contactPartners,
            eq(contactPartners.id, salesOrders.partnerId),
          )
          .where(orderScope)
          .orderBy(desc(salesOrders.createdAt), desc(salesOrders.id))
          .limit(RECENT_LIMIT),
        db
          .select({
            id: paymentEstimates.id,
            number: paymentEstimates.estimateNumber,
            partnerName: contactPartners.name,
            customerName: paymentEstimates.customerName,
            createdAt: paymentEstimates.createdAt,
            currency: paymentEstimates.currency,
            total: paymentEstimates.total,
          })
          .from(paymentEstimates)
          .leftJoin(
            contactPartners,
            eq(contactPartners.id, paymentEstimates.partnerId),
          )
          .where(quoteScope)
          .orderBy(desc(paymentEstimates.createdAt), desc(paymentEstimates.id))
          .limit(RECENT_LIMIT),
        salesQueue(
          companyId,
          locale,
          canManageCompanyDocuments(access.data.role),
        ),
      ]);

      const recent: RecentRow[] = [
        ...orders.map((row) => ({
          id: row.id,
          kind: "order" as const,
          number: row.number,
          customer: row.customer,
          createdAt: row.createdAt,
          currency: row.currency,
          total: row.total,
        })),
        ...quotes.map((row) => ({
          id: row.id,
          kind: "quote" as const,
          number: row.number,
          customer: row.partnerName ?? row.customerName,
          createdAt: row.createdAt,
          currency: row.currency,
          total: row.total,
        })),
      ]
        .toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
        .slice(0, RECENT_LIMIT)
        .map(({ createdAt, ...row }) => ({
          ...row,
          date: createdAt.toISOString(),
        }));

      // Sold this month = every channel's net sales (sales register), not
      // confirmed orders: an order is sold once it is invoiced or paid.
      const thisMonth = now.toISOString().slice(0, 7);
      const monthValues = yearMonths
        .filter((row) => row.month === thisMonth)
        .map((row) => ({ currency: row.currency, amount: row.total }));
      const companyCurrency = company[0]?.currency;
      const currencies = [
        ...new Set([
          ...(companyCurrency ? [companyCurrency] : []),
          ...quoteValues.map((row) => row.currency),
          ...monthValues.map((row) => row.currency),
        ]),
      ].toSorted();

      return success({
        selectedCompanyId: companyId,
        canWrite: WRITE_ROLES.includes(access.data.role),
        openQuoteCount: quoteValues.reduce((sum, row) => sum + row.count, 0),
        toDeliverCount: orderCounts[0]?.toDeliver ?? 0,
        toInvoiceCount: orderCounts[0]?.toInvoice ?? 0,
        confirmedThisMonthCount: orderCounts[0]?.confirmedThisMonth ?? 0,
        moneyByCurrency: currencies.map((currency) => ({
          currency,
          openQuotes:
            quoteValues.find((row) => row.currency === currency)?.amount ?? 0,
          salesThisMonth:
            monthValues.find((row) => row.currency === currency)?.amount ?? 0,
        })),
        salesByMonth: yearMonths,
        workQueue,
        recent,
      });
    } catch (error) {
      logger.error("Failed to load sales dashboard", parseError(error));
      return fail({
        message: t("get.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
