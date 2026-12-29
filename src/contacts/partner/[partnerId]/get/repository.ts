/**
 * Partner Get Repository
 */

import "server-only";

import { and, asc, count, desc, eq, inArray, ne, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { readSupportTicketActivity } from "@/crm/activity/shared/support-tickets";
import { crmOpportunities, crmStages } from "@/crm/db";
import { OpportunityStatus } from "@/crm/enum";
import { scopedTranslation as crmTranslation } from "@/crm/i18n";
import { stageDisplayName } from "@/crm/stage/shared/stages";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import {
  documentEmailDeliveries,
  paymentBills,
  paymentEstimates,
  paymentInvoices,
} from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { termNameFor } from "@/payment/payment-terms/shared";
import {
  salesOrderInvoices,
  salesOrderLines,
  salesOrders,
  salesPricelists,
} from "@/sales/db";
import { SalesOrderInvoiceKind } from "@/sales/enum";
import {
  OPEN_ORDER_STATUSES,
  quantityStillToBill,
  salesLineAmounts,
} from "@/sales/order/shared/orders";

import { contactPartners } from "../../../db";
import { scopedTranslation } from "../../../i18n";
import { requirePartnerAccess } from "../../shared/checks";
import { readPartnerInvoiceBalances } from "../../shared/invoice-balances";
import type { PartnerGetResponseOutput } from "./definition";

const writerRoles = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
  CompanyMemberRole.MEMBER,
];

async function contactWorkspace(
  companyId: string,
  partnerId: string,
  locale: CountryLanguage,
): Promise<PartnerGetResponseOutput["workspace"]> {
  const invoiceScope = and(
    eq(paymentInvoices.companyId, companyId),
    eq(paymentInvoices.partnerId, partnerId),
  );
  const orderScope = and(
    eq(salesOrders.companyId, companyId),
    eq(salesOrders.partnerId, partnerId),
  );
  const { openAmount, payments, credits, paymentJoin, creditJoin } =
    getInvoiceOpenBalanceParts(db, companyId);
  const overdue =
    sql<boolean>`(${paymentInvoices.status} = ${InvoiceStatus.OPEN} AND coalesce(${paymentInvoices.dueDate} < CURRENT_DATE, false) AND ${openAmount} > 0)`.mapWith(
      Boolean,
    );
  const [
    orders,
    [orderCount],
    invoices,
    openByCurrency,
    pendingLines,
    downPayments,
    requests,
    mail,
  ] = await Promise.all([
    db
      .select({
        id: salesOrders.id,
        number: salesOrders.orderNumber,
        currency: salesOrders.currency,
        amount: salesOrders.total,
        status: salesOrders.status,
        createdAt: salesOrders.createdAt,
      })
      .from(salesOrders)
      .where(orderScope)
      .orderBy(desc(salesOrders.createdAt), desc(salesOrders.id))
      .limit(5),
    db.select({ value: count() }).from(salesOrders).where(orderScope),
    db
      .select({
        id: paymentInvoices.id,
        number: sql<string>`coalesce(${paymentInvoices.invoiceNumber}, ${paymentInvoices.providerInvoiceId})`,
        currency: paymentInvoices.currency,
        amount: sql<number>`${paymentInvoices.amount}`.mapWith(Number),
        openAmount:
          sql<number>`case when ${paymentInvoices.status} = ${InvoiceStatus.OPEN} then ${openAmount} else 0 end`.mapWith(
            Number,
          ),
        overdue,
        status: paymentInvoices.status,
        dueDate: paymentInvoices.dueDate,
        createdAt: paymentInvoices.createdAt,
      })
      .from(paymentInvoices)
      .leftJoin(payments, paymentJoin)
      .leftJoin(credits, creditJoin)
      .where(invoiceScope)
      .orderBy(
        desc(overdue),
        desc(paymentInvoices.createdAt),
        desc(paymentInvoices.id),
      )
      .limit(5),
    readPartnerInvoiceBalances([companyId], [partnerId]),
    db
      .select({
        orderId: salesOrders.id,
        currency: salesOrders.currency,
        line: salesOrderLines,
      })
      .from(salesOrders)
      .innerJoin(salesOrderLines, eq(salesOrderLines.orderId, salesOrders.id))
      .where(
        and(
          orderScope,
          inArray(salesOrders.status, OPEN_ORDER_STATUSES),
          sql`${salesOrderLines.quantity} > ${salesOrderLines.quantityInvoiced} + ${salesOrderLines.quantityReturned}`,
        ),
      ),
    db
      .select({
        orderId: salesOrders.id,
        gross: sql<number>`sum(${paymentInvoices.amount})`.mapWith(Number),
      })
      .from(salesOrders)
      .innerJoin(
        salesOrderInvoices,
        eq(salesOrderInvoices.orderId, salesOrders.id),
      )
      .innerJoin(
        paymentInvoices,
        eq(paymentInvoices.id, salesOrderInvoices.invoiceId),
      )
      .where(
        and(
          orderScope,
          inArray(salesOrders.status, OPEN_ORDER_STATUSES),
          eq(salesOrderInvoices.kind, SalesOrderInvoiceKind.DOWN_PAYMENT),
          ne(paymentInvoices.status, InvoiceStatus.VOID),
        ),
      )
      .groupBy(salesOrders.id),
    db
      .select({
        id: crmOpportunities.id,
        title: crmOpportunities.title,
        name: crmStages.name,
        nameKey: crmStages.nameKey,
      })
      .from(crmOpportunities)
      .innerJoin(
        crmStages,
        and(
          eq(crmOpportunities.stageId, crmStages.id),
          eq(crmStages.companyId, companyId),
        ),
      )
      .where(
        and(
          eq(crmOpportunities.companyId, companyId),
          eq(crmOpportunities.partnerId, partnerId),
          eq(crmOpportunities.status, OpportunityStatus.OPEN),
        ),
      )
      .orderBy(desc(crmOpportunities.updatedAt), desc(crmOpportunities.id))
      .limit(5),
    db
      .select({
        id: documentEmailDeliveries.id,
        invoiceId: paymentInvoices.id,
        subject: documentEmailDeliveries.subject,
        sentAt: documentEmailDeliveries.sentAt,
        sent: sql<boolean>`${documentEmailDeliveries.status} = 'sent'`.mapWith(
          Boolean,
        ),
      })
      .from(documentEmailDeliveries)
      .innerJoin(
        paymentInvoices,
        eq(documentEmailDeliveries.documentId, paymentInvoices.id),
      )
      .where(
        and(
          invoiceScope,
          eq(documentEmailDeliveries.companyId, companyId),
          eq(documentEmailDeliveries.documentType, "invoice"),
        ),
      )
      .orderBy(
        desc(documentEmailDeliveries.sentAt),
        desc(documentEmailDeliveries.id),
      )
      .limit(5),
  ]);
  const ordersToBill = new Map<string, { currency: string; amount: number }>();
  for (const { orderId, currency, line } of pendingLines) {
    const amounts = salesLineAmounts(
      { ...line, quantity: quantityStillToBill(line) },
      currency,
    );
    if (amounts) {
      const current = ordersToBill.get(orderId);
      ordersToBill.set(orderId, {
        currency,
        amount: (current?.amount ?? 0) + amounts.lineTotal + amounts.taxAmount,
      });
    }
  }
  const advanceByOrder = new Map(
    downPayments.map(({ orderId, gross }) => [orderId, gross]),
  );
  const toBill = new Map<string, number>();
  for (const [orderId, { currency, amount }] of ordersToBill) {
    const remaining = Math.max(0, amount - (advanceByOrder.get(orderId) ?? 0));
    if (remaining > 0) {
      toBill.set(currency, (toBill.get(currency) ?? 0) + remaining);
    }
  }
  const { t } = crmTranslation.scopedT(locale);
  return {
    orderCount: orderCount?.value ?? 0,
    openByCurrency: openByCurrency.get(partnerId) ?? [],
    toBillByCurrency: [...toBill].map(([currency, amount]) => ({
      currency,
      amount,
    })),
    orders,
    invoices,
    requests: requests.map(({ id, title, name, nameKey }) => ({
      id,
      title,
      stage: stageDisplayName({ name, nameKey }, t),
    })),
    mail,
  };
}

export class PartnerGetRepository {
  static async getPartner(
    user: JwtPrivatePayloadType,
    partnerId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PartnerGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await requirePartnerAccess(
        user.id,
        partnerId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
        db,
      );
      if (!access.success) {
        return access;
      }
      const { partner, member } = access.data;

      const [[company], [parent], children, [quotes], [invoices], [bills]] =
        await Promise.all([
          db
            .select({ name: companies.name })
            .from(companies)
            .where(eq(companies.id, partner.companyId))
            .limit(1),
          partner.parentId
            ? db
                .select({ name: contactPartners.name })
                .from(contactPartners)
                .where(eq(contactPartners.id, partner.parentId))
                .limit(1)
            : Promise.resolve([]),
          db
            .select({
              id: contactPartners.id,
              kind: contactPartners.kind,
              addressType: contactPartners.addressType,
              name: contactPartners.name,
              jobTitle: contactPartners.jobTitle,
              email: contactPartners.email,
              phone: contactPartners.phone,
              addressLine1: contactPartners.addressLine1,
              postalCode: contactPartners.postalCode,
              city: contactPartners.city,
              country: contactPartners.country,
              isActive: contactPartners.isActive,
            })
            .from(contactPartners)
            .where(
              and(
                eq(contactPartners.parentId, partner.id),
                eq(contactPartners.companyId, partner.companyId),
              ),
            )
            .orderBy(
              asc(contactPartners.addressType),
              asc(contactPartners.name),
            ),
          db
            .select({ value: count() })
            .from(paymentEstimates)
            .where(
              and(
                eq(paymentEstimates.partnerId, partner.id),
                eq(paymentEstimates.companyId, partner.companyId),
              ),
            ),
          db
            .select({ value: count() })
            .from(paymentInvoices)
            .where(
              and(
                eq(paymentInvoices.partnerId, partner.id),
                eq(paymentInvoices.companyId, partner.companyId),
              ),
            ),
          partner.isVendor
            ? db
                .select({ value: count() })
                .from(paymentBills)
                .where(
                  and(
                    eq(paymentBills.vendorId, partner.id),
                    eq(paymentBills.companyId, partner.companyId),
                  ),
                )
            : Promise.resolve([]),
        ]);

      const [pricelist] = partner.pricelistId
        ? await db
            .select({ name: salesPricelists.name })
            .from(salesPricelists)
            .where(
              and(
                eq(salesPricelists.id, partner.pricelistId),
                eq(salesPricelists.companyId, partner.companyId),
              ),
            )
        : [];
      const [
        customerTermsName,
        vendorTermsName,
        supportTickets,
        workspace,
        [deals],
      ] = await Promise.all([
        termNameFor(db, partner.customerPaymentTermsId, locale),
        termNameFor(db, partner.vendorPaymentTermsId, locale),
        readSupportTicketActivity(db, user, partner.companyId, partner.id),
        contactWorkspace(partner.companyId, partner.id, locale),
        db
          .select({ value: count() })
          .from(crmOpportunities)
          .where(
            and(
              eq(crmOpportunities.partnerId, partner.id),
              eq(crmOpportunities.companyId, partner.companyId),
            ),
          ),
      ]);

      return success({
        ...partner,
        pricelistName: pricelist?.name ?? null,
        customerPaymentTermsName: customerTermsName,
        vendorPaymentTermsName: vendorTermsName,
        companyName: company?.name ?? null,
        parentName: parent?.name ?? null,
        children,
        supportTickets,
        workspace,
        dealCount: deals?.value ?? 0,
        quoteCount: quotes?.value ?? 0,
        invoiceCount: invoices?.value ?? 0,
        billCount: bills?.value ?? 0,
        vendorId: partner.isVendor ? partner.id : null,
        canEdit: writerRoles.some((role) => role === member.role),
      });
    } catch (error) {
      logger.error("Failed to load contact partner", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
