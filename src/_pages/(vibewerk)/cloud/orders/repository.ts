import "server-only";

import { and, count, desc, eq, ilike, lt, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { contactPartners } from "@/contacts/db";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

import { vibewerkCloudDomains, vibewerkCloudOrders } from "../db";
import { scopedTranslation } from "../i18n";
import { instanceAddress } from "../shared/address";
import type { CloudOrdersRequest, CloudOrdersResponse } from "./definition";

/** Newest first. More than this is a reason to build pages. */
const LIMIT = 200;

export class CloudOrdersRepository {
  static async list(
    data: CloudOrdersRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CloudOrdersResponse>> {
    try {
      const pattern = data.search
        ? `%${data.search.replaceAll(/[\\%_]/g, String.raw`\$&`)}%`
        : null;
      const where = and(
        data.status ? eq(vibewerkCloudOrders.status, data.status) : undefined,
        pattern
          ? or(
              ilike(contactPartners.name, pattern),
              ilike(vibewerkCloudOrders.instanceName, pattern),
              ilike(vibewerkCloudDomains.domain, pattern),
            )
          : undefined,
      );
      const overdue = db
        .select({
          companyId: paymentInvoices.companyId,
          partnerId: paymentInvoices.partnerId,
          since: sql<Date>`min(${paymentInvoices.dueDate})`
            .mapWith(paymentInvoices.dueDate)
            .as("since"),
        })
        .from(paymentInvoices)
        .where(
          and(
            eq(paymentInvoices.status, InvoiceStatus.OPEN),
            lt(paymentInvoices.dueDate, new Date()),
          ),
        )
        .groupBy(paymentInvoices.companyId, paymentInvoices.partnerId)
        .as("overdue");
      const [rows, [{ total }]] = await Promise.all([
        db
          .select({
            order: vibewerkCloudOrders,
            companyName: contactPartners.name,
            instanceDomain: vibewerkCloudDomains.domain,
            assigneeName: users.publicName,
            assigneeEmail: users.email,
            overdueSince: overdue.since,
          })
          .from(vibewerkCloudOrders)
          .leftJoin(
            vibewerkCloudDomains,
            eq(vibewerkCloudDomains.companyId, vibewerkCloudOrders.companyId),
          )
          .innerJoin(
            contactPartners,
            eq(contactPartners.id, vibewerkCloudOrders.partnerId),
          )
          .leftJoin(users, eq(users.id, vibewerkCloudOrders.assigneeUserId))
          .leftJoin(
            overdue,
            and(
              eq(overdue.companyId, vibewerkCloudOrders.sellerCompanyId),
              eq(overdue.partnerId, vibewerkCloudOrders.partnerId),
            ),
          )
          .where(where)
          .orderBy(desc(vibewerkCloudOrders.createdAt))
          .limit(LIMIT),
        db
          .select({ total: count() })
          .from(vibewerkCloudOrders)
          .leftJoin(
            vibewerkCloudDomains,
            eq(vibewerkCloudDomains.companyId, vibewerkCloudOrders.companyId),
          )
          .innerJoin(
            contactPartners,
            eq(contactPartners.id, vibewerkCloudOrders.partnerId),
          )
          .where(where),
      ]);
      return success({
        orders: rows.map((row) => ({
          id: row.order.id,
          companyName: row.companyName,
          address:
            row.instanceDomain ?? instanceAddress(row.order.instanceName),
          status: row.order.status,
          paymentMethod: row.order.paymentMethod,
          assigneeName: row.assigneeName || row.assigneeEmail,
          createdAt: row.order.createdAt.toISOString(),
          overdueSince: row.overdueSince?.toISOString() ?? null,
        })),
        total,
      });
    } catch (error) {
      logger.error("Cloud orders could not be listed", parseError(error));
      return fail({
        message: scopedTranslation.scopedT(locale).t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
