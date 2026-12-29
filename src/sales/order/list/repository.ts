/**
 * Sales Order List Repository
 * Pages one company's orders; without a company it opens the caller's first
 * company by name.
 */

import "server-only";

import { and, asc, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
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
import { contactPartners } from "@/contacts/db";

import { salesOrders } from "../../db";
import { SalesInvoiceStatus, SalesOrderStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import type {
  SalesOrderListRequestOutput,
  SalesOrderListResponseOutput,
} from "./definition";

const WRITE_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
  CompanyMemberRole.MEMBER,
];

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (match) => `\\${match}`);
}

export class SalesOrderListRepository {
  static async listOrders(
    userId: string,
    data: SalesOrderListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<SalesOrderListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const pageSize = data.pageSize;
    const empty = {
      selectedCompanyId: null,
      canWrite: false,
      total: 0,
      currentPage: 1,
      pageSizeApplied: pageSize,
      orders: [],
    };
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
              activeCompanyOperationsMembership(),
              eq(companies.isActive, true),
            ),
          )
          .orderBy(asc(companies.name))
          .limit(1);
        if (!first) {
          return success(empty);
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
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const conditions: (SQL | undefined)[] = [
        eq(salesOrders.companyId, companyId),
        data.status ? eq(salesOrders.status, data.status) : undefined,
        data.invoiceStatus
          ? eq(salesOrders.invoiceStatus, data.invoiceStatus)
          : undefined,
        data.partnerId ? eq(salesOrders.partnerId, data.partnerId) : undefined,
      ];
      const search = data.search?.trim();
      if (search) {
        const pattern = `%${escapeLike(search)}%`;
        conditions.push(
          or(
            ilike(salesOrders.orderNumber, pattern),
            ilike(salesOrders.customerReference, pattern),
            ilike(contactPartners.name, pattern),
          ),
        );
      }
      const where = and(...conditions);
      const [{ value: total }] = await db
        .select({ value: count() })
        .from(salesOrders)
        .innerJoin(
          contactPartners,
          eq(contactPartners.id, salesOrders.partnerId),
        )
        .where(where);
      const lastPage = Math.max(1, Math.ceil(total / pageSize));
      const currentPage = Math.min(data.page, lastPage);
      const rows = await db
        .select({
          id: salesOrders.id,
          orderNumber: salesOrders.orderNumber,
          partnerId: salesOrders.partnerId,
          partnerName: contactPartners.name,
          customerReference: salesOrders.customerReference,
          orderDate: salesOrders.orderDate,
          commitmentDate: salesOrders.commitmentDate,
          total: salesOrders.total,
          currency: salesOrders.currency,
          status: salesOrders.status,
          invoiceStatus: salesOrders.invoiceStatus,
        })
        .from(salesOrders)
        .innerJoin(
          contactPartners,
          eq(contactPartners.id, salesOrders.partnerId),
        )
        .where(where)
        .orderBy(desc(salesOrders.orderDate), desc(salesOrders.orderNumber))
        .limit(pageSize)
        .offset((currentPage - 1) * pageSize);

      const canWrite = WRITE_ROLES.includes(access.data.role);
      return success({
        selectedCompanyId: companyId,
        canWrite,
        total,
        currentPage,
        pageSizeApplied: pageSize,
        orders: rows.map((row) => {
          const draft = row.status === SalesOrderStatus.DRAFT;
          return {
            ...row,
            canConfirm: canWrite && draft,
            canInvoice:
              canWrite &&
              !draft &&
              row.status !== SalesOrderStatus.CANCELLED &&
              row.invoiceStatus === SalesInvoiceStatus.TO_INVOICE,
            canCancel:
              canWrite && (draft || row.status === SalesOrderStatus.CONFIRMED),
          };
        }),
      });
    } catch (error) {
      logger.error("Failed to list sales orders", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
