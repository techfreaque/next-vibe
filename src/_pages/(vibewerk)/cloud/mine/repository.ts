/** What a customer sees and pays, and where signing in leads. */

import "server-only";

import { and, asc, desc, eq, getTableColumns, inArray, or } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { readInvoiceOpenCents } from "@/payment/invoice/shared/online-checkout";
import { buildInvoiceViewUrl } from "@/payment/invoice/shared/view-token";

import {
  type CloudOrder,
  vibewerkCloudDomains,
  vibewerkCloudOrders,
} from "../db";
import { CloudOrderStatus, CloudPaymentMethod } from "../enum";
import { scopedTranslation } from "../i18n";
import { instanceAddress, instanceUrl } from "../shared/address";
import { openCloudCheckout } from "../shared/checkout";
import { readCloudOffer, readCloudPaymentMethods } from "../shared/offer";
import { advancePaidOrders } from "../shared/payment-progress";
import type {
  CloudInstance,
  CloudMineResponse,
  CloudPayRequest,
  CloudPayResponse,
} from "./definition";

type OwnOrder = CloudOrder & {
  companyName: string;
  instanceDomain: string | null;
};

/** Orders of every company the person works in, the newest first. */
async function ownOrders(userId: string): Promise<OwnOrder[]> {
  return db
    .select({
      ...getTableColumns(vibewerkCloudOrders),
      companyName: companies.name,
      instanceDomain: vibewerkCloudDomains.domain,
    })
    .from(vibewerkCloudOrders)
    .innerJoin(companies, eq(companies.id, vibewerkCloudOrders.companyId))
    .leftJoin(
      vibewerkCloudDomains,
      eq(vibewerkCloudDomains.companyId, vibewerkCloudOrders.companyId),
    )
    .innerJoin(
      companyMembers,
      and(
        eq(companyMembers.companyId, companies.id),
        eq(companyMembers.userId, userId),
        activeCompanyOperationsMembership(),
      ),
    )
    .where(eq(companies.isActive, true))
    .orderBy(desc(vibewerkCloudOrders.createdAt));
}

/** The invoice to pay now: the first one, later the oldest open month. */
async function openInvoice(
  order: Pick<
    CloudOrder,
    "invoiceId" | "partnerId" | "sellerCompanyId" | "status"
  >,
): Promise<{
  invoice: Pick<
    typeof paymentInvoices.$inferSelect,
    "id" | "status" | "currency" | "amount"
  >;
  openCents: number;
} | null> {
  if (
    order.status === CloudOrderStatus.REQUESTED ||
    order.status === CloudOrderStatus.ENDED
  ) {
    return null;
  }
  const candidates = await db
    .select({
      id: paymentInvoices.id,
      status: paymentInvoices.status,
      currency: paymentInvoices.currency,
      amount: paymentInvoices.amount,
    })
    .from(paymentInvoices)
    .where(
      and(
        eq(paymentInvoices.companyId, order.sellerCompanyId),
        or(
          and(
            eq(paymentInvoices.partnerId, order.partnerId),
            eq(paymentInvoices.status, InvoiceStatus.OPEN),
          ),
          order.invoiceId
            ? and(
                eq(paymentInvoices.id, order.invoiceId),
                eq(paymentInvoices.status, InvoiceStatus.DRAFT),
              )
            : undefined,
        ),
      ),
    )
    .orderBy(asc(paymentInvoices.dueDate));
  for (const invoice of candidates) {
    const openCents = await readInvoiceOpenCents(
      db,
      invoice,
      order.sellerCompanyId,
    );
    if (openCents > 0) {
      return { invoice, openCents };
    }
  }
  return null;
}

/** Issued invoices of an order, the newest first. */
async function issuedInvoices(
  order: Pick<CloudOrder, "partnerId" | "sellerCompanyId">,
): Promise<CloudInstance["invoices"]> {
  const rows = await db
    .select({
      id: paymentInvoices.id,
      number: paymentInvoices.invoiceNumber,
      date: paymentInvoices.invoiceDate,
      amount: paymentInvoices.amount,
      currency: paymentInvoices.currency,
      status: paymentInvoices.status,
    })
    .from(paymentInvoices)
    .where(
      and(
        eq(paymentInvoices.companyId, order.sellerCompanyId),
        eq(paymentInvoices.partnerId, order.partnerId),
        inArray(paymentInvoices.status, [
          InvoiceStatus.OPEN,
          InvoiceStatus.PAID,
        ]),
      ),
    )
    .orderBy(
      desc(paymentInvoices.invoiceDate),
      desc(paymentInvoices.createdAt),
    );
  return rows.map(({ status, amount, ...invoice }) => ({
    ...invoice,
    amount: Number(amount),
    paid: status === InvoiceStatus.PAID,
    url: buildInvoiceViewUrl(invoice.id),
  }));
}

export class CloudMineRepository {
  /** Where signing in leads: the one ready instance of the person, or null. */
  static async readSignInTarget(userId: string): Promise<string | null> {
    const ready = (await ownOrders(userId)).flatMap((order) =>
      order.status === CloudOrderStatus.READY && order.instanceDomain
        ? [order.instanceDomain]
        : [],
    );
    // With several companies the person picks one in the profile.
    return ready.length === 1 ? instanceUrl(ready[0]) : null;
  }

  static async readInstances(
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CloudMineResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (user.isPublic) {
      return fail({
        message: t("errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    try {
      await advancePaidOrders(logger, user.id);
      const orders = await ownOrders(user.id);
      const offer = orders.length > 0 ? await readCloudOffer(db) : null;
      const methods = offer
        ? await readCloudPaymentMethods(db, offer, logger)
        : [];
      const instances: CloudInstance[] = [];
      for (const order of orders) {
        const [due, invoices] =
          order.userId === user.id
            ? await Promise.all([openInvoice(order), issuedInvoices(order)])
            : [null, []];
        instances.push({
          id: order.id,
          companyName: order.companyName,
          status: order.status,
          paymentMethod: order.paymentMethod,
          address: order.instanceDomain ?? instanceAddress(order.instanceName),
          url:
            order.status === CloudOrderStatus.READY && order.instanceDomain
              ? instanceUrl(order.instanceDomain)
              : null,
          due: due && {
            amount: due.openCents / 100,
            currency: due.invoice.currency,
            methods: methods.filter(
              (method) => method !== CloudPaymentMethod.TRANSFER,
            ),
            invoiceUrl:
              due.invoice.status === InvoiceStatus.OPEN
                ? buildInvoiceViewUrl(due.invoice.id)
                : null,
          },
          invoices,
        });
      }
      return success({ instances });
    } catch (error) {
      logger.error("Own cloud instances could not be read", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async openPayment(
    user: JwtPayloadType,
    data: CloudPayRequest,
    headers: Headers | undefined,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CloudPayResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    if (user.isPublic) {
      return fail({
        message: t("errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    try {
      const [order] = await db
        .select()
        .from(vibewerkCloudOrders)
        .where(
          and(
            eq(vibewerkCloudOrders.id, data.orderId),
            eq(vibewerkCloudOrders.userId, user.id),
          ),
        );
      if (!order) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const due = await openInvoice(order);
      if (!due) {
        return fail({
          message: t("errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const checkout = await openCloudCheckout(
        due.invoice.id,
        data.paymentMethod,
        user.id,
        headers,
        logger,
        locale,
      );
      return checkout.success
        ? success({ paymentUrl: checkout.data.paymentUrl })
        : checkout;
    } catch (error) {
      logger.error("Cloud payment could not be opened", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
