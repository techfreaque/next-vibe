/**
 * Supplier Credit Note List Repository
 * Pages one company's credit notes; without a company it opens the caller's
 * first company by name.
 */

import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  ilike,
  lt,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  collectionSummaryAmounts,
  collectionSummaryPeriod,
  collectionSummaryResult,
  openCollectionSummary,
} from "next-vibe/dataflow/dashboard/collection-summary";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import { CompanyAuthRepository } from "@/companies/repository";
import {
  getVendorCreditRemainingSubquery,
  vendorCreditRemaining,
} from "@/finance/document-balance";

import { vendorCreditNotes } from "../db";
import { VENDOR_CREDIT_LIST_ALIAS } from "../definition-shared";
import { VendorCreditStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  failWith,
  requireVendorCreditMember,
  VENDOR_CREDIT_WRITE_ROLES,
} from "../shared";
import type {
  VendorCreditListRequestOutput,
  VendorCreditListResponseOutput,
} from "./definition";
import summaryDefinition from "./definition";

function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (match) => `\\${match}`);
}

export class VendorCreditListRepository {
  static async openDashboard(
    data: VendorCreditListRequestOutput,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VendorCreditListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const actor = { user, locale };
    const range = collectionSummaryPeriod(data);

    return await openCollectionSummary({
      read: () =>
        VendorCreditListRepository.list(
          user.id,
          { ...data, range },
          logger,
          locale,
        ),
      responseSchema: summaryDefinition.GET.responseSchema,
      request: data,
      alias: VENDOR_CREDIT_LIST_ALIAS,
      title: t("list.title"),
      actor,
      companyId: (result) => result.selectedCompanyId ?? null,
      canShare: ({ selectedCompanyId: companyId }) =>
        CompanyAuthRepository.managesCompany(
          user.id,
          companyId,
          logger,
          locale,
        ),
      sourceParams: {
        ...(data.search === undefined ? {} : { search: data.search }),
        ...(data.status === undefined ? {} : { status: data.status }),
        ...(data.vendorId === undefined ? {} : { vendorId: data.vendorId }),
        ...(data.openOnly === undefined ? {} : { openOnly: data.openOnly }),
        ...(data.page === undefined ? {} : { page: data.page }),
        ...(data.pageSize === undefined ? {} : { pageSize: data.pageSize }),
      },
      logger,
      result: (result) =>
        collectionSummaryResult({
          locale,
          labels: {
            total: t("response.total"),
            remaining: t("response.remaining"),
          },
          range,
          amounts: collectionSummaryAmounts(result.notes, result.total, [
            { id: "total", currency: "currency" },
            { id: "remaining", currency: "currency" },
          ]),
        }),
    });
  }

  static async list(
    userId: string,
    data: VendorCreditListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<VendorCreditListResponseOutput>> {
    const pageSize = data.pageSize;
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
          return success({
            selectedCompanyId: null,
            canWrite: false,
            total: 0,
            currentPage: 1,
            pageSizeApplied: pageSize,
            notes: [],
          });
        }
        companyId = first.companyId;
      }
      const access = await requireVendorCreditMember(
        userId,
        companyId,
        false,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }

      const used = getVendorCreditRemainingSubquery(db, companyId);
      const remaining = sql<string>`case when ${vendorCreditNotes.status} = ${VendorCreditStatus.POSTED}
        then ${vendorCreditRemaining(used)} else 0 end`;
      const conditions: (SQL | undefined)[] = [
        eq(vendorCreditNotes.companyId, companyId),
        data.status ? eq(vendorCreditNotes.status, data.status) : undefined,
        data.vendorId
          ? eq(vendorCreditNotes.vendorId, data.vendorId)
          : undefined,
        data.openOnly
          ? and(
              eq(vendorCreditNotes.status, VendorCreditStatus.POSTED),
              sql`${vendorCreditRemaining(used)} > 0`,
            )
          : undefined,
      ];
      const search = data.search?.trim();
      if (search) {
        const pattern = `%${escapeLike(search)}%`;
        conditions.push(
          or(
            ilike(vendorCreditNotes.creditNoteNumber, pattern),
            ilike(vendorCreditNotes.supplierName, pattern),
            ilike(vendorCreditNotes.reason, pattern),
          ),
        );
      }
      const where = and(
        ...conditions,
        data.range
          ? gte(vendorCreditNotes.issueDate, data.range.from)
          : undefined,
        data.range ? lt(vendorCreditNotes.issueDate, data.range.to) : undefined,
      );
      const [counted] = await db
        .select({ value: count() })
        .from(vendorCreditNotes)
        .leftJoin(used, sql`${used.creditNoteId} = ${vendorCreditNotes.id}`)
        .where(where);
      const total = counted?.value ?? 0;
      const lastPage = Math.max(1, Math.ceil(total / pageSize));
      const currentPage = Math.min(data.page, lastPage);
      const rows = await db
        .select({
          id: vendorCreditNotes.id,
          creditNoteNumber: vendorCreditNotes.creditNoteNumber,
          supplierName: vendorCreditNotes.supplierName,
          issueDate: vendorCreditNotes.issueDate,
          total: vendorCreditNotes.total,
          remaining: remaining.mapWith(Number),
          currency: vendorCreditNotes.currency,
          status: vendorCreditNotes.status,
        })
        .from(vendorCreditNotes)
        .leftJoin(used, sql`${used.creditNoteId} = ${vendorCreditNotes.id}`)
        .where(where)
        .orderBy(
          desc(vendorCreditNotes.issueDate),
          desc(vendorCreditNotes.createdAt),
        )
        .limit(pageSize)
        .offset((currentPage - 1) * pageSize);

      return success({
        selectedCompanyId: companyId,
        canWrite: VENDOR_CREDIT_WRITE_ROLES.includes(access.data.role),
        total,
        currentPage,
        pageSizeApplied: pageSize,
        notes: rows,
      });
    } catch (error) {
      logger.error("Failed to list supplier credit notes", parseError(error));
      return failWith(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}
