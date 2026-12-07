/**
 * Partner List Repository
 * Company-scoped address book with search, role/status/kind filters and paging.
 */

import "server-only";

import {
  and,
  asc,
  count,
  eq,
  ilike,
  inArray,
  isNull,
  or,
  sql,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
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
import { documentPage, documentSearchPattern } from "@/finance/document-list";

import { contactPartners } from "../../db";
import { PartnerRoleFilter, PartnerStatusFilter } from "../../enum";
import { scopedTranslation } from "../../i18n";
import type {
  PartnerListRequestOutput,
  PartnerListResponseOutput,
} from "./definition";

const writerRoles = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
  CompanyMemberRole.MEMBER,
];

export class PartnerListRepository {
  static async listPartners(
    userId: string,
    data: PartnerListRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PartnerListResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const memberships = await db
        .select({
          companyId: companyMembers.companyId,
          role: companyMembers.role,
        })
        .from(companyMembers)
        .innerJoin(companies, eq(companies.id, companyMembers.companyId))
        .where(
          and(
            eq(companyMembers.userId, userId),
            eq(companyMembers.isActive, true),
            eq(companies.isActive, true),
            data.companyId ? eq(companies.id, data.companyId) : undefined,
          ),
        );
      if (memberships.length === 0) {
        if (data.companyId) {
          return fail({
            message: t("errors.forbidden.title"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        return success({
          total: 0,
          ...documentPage(0, data.page, data.pageSize),
          selectedCompanyId: null,
          canCreate: false,
          partners: [],
        });
      }

      const companyIds = memberships.map((row) => row.companyId);
      const parent = alias(contactPartners, "parent_partner");
      const pattern = data.search
        ? documentSearchPattern(data.search)
        : undefined;
      const where = and(
        inArray(contactPartners.companyId, companyIds),
        data.status === PartnerStatusFilter.ACTIVE
          ? eq(contactPartners.isActive, true)
          : data.status === PartnerStatusFilter.ARCHIVED
            ? eq(contactPartners.isActive, false)
            : undefined,
        data.role === PartnerRoleFilter.CUSTOMER
          ? eq(contactPartners.isCustomer, true)
          : data.role === PartnerRoleFilter.VENDOR
            ? eq(contactPartners.isVendor, true)
            : undefined,
        data.kind ? eq(contactPartners.kind, data.kind) : undefined,
        data.topLevelOnly ? isNull(contactPartners.parentId) : undefined,
        pattern
          ? or(
              ilike(contactPartners.name, pattern),
              ilike(contactPartners.code, pattern),
              ilike(contactPartners.email, pattern),
              ilike(contactPartners.vatNumber, pattern),
              ilike(contactPartners.city, pattern),
              ilike(parent.name, pattern),
            )
          : undefined,
      );

      const [totalRow] = await db
        .select({ value: count() })
        .from(contactPartners)
        .leftJoin(parent, eq(parent.id, contactPartners.parentId))
        .where(where);
      const total = totalRow?.value ?? 0;
      const pagination = documentPage(total, data.page, data.pageSize);
      const rows = await db
        .select({
          id: contactPartners.id,
          companyId: contactPartners.companyId,
          name: contactPartners.name,
          parentId: contactPartners.parentId,
          parentName: parent.name,
          kind: contactPartners.kind,
          addressType: contactPartners.addressType,
          code: contactPartners.code,
          email: contactPartners.email,
          phone: contactPartners.phone,
          city: contactPartners.city,
          country: contactPartners.country,
          vatNumber: contactPartners.vatNumber,
          isCustomer: contactPartners.isCustomer,
          isVendor: contactPartners.isVendor,
          isActive: contactPartners.isActive,
          customerPaymentTermsDays: contactPartners.customerPaymentTermsDays,
          tags: contactPartners.tags,
          createdAt: contactPartners.createdAt,
        })
        .from(contactPartners)
        .leftJoin(parent, eq(parent.id, contactPartners.parentId))
        .where(where)
        // Companies first by name, their people and addresses right after.
        .orderBy(
          asc(sql`lower(coalesce(${parent.name}, ${contactPartners.name}))`),
          sql`${contactPartners.parentId} nulls first`,
          asc(contactPartners.name),
          asc(contactPartners.id),
        )
        .limit(data.pageSize)
        .offset((pagination.currentPage - 1) * data.pageSize);

      const selectedCompanyId =
        data.companyId ??
        (companyIds.length === 1 ? (companyIds[0] ?? null) : null);
      const selectedRole = memberships.find(
        (row) => row.companyId === selectedCompanyId,
      )?.role;
      return success({
        total,
        ...pagination,
        selectedCompanyId,
        canCreate: selectedRole
          ? writerRoles.some((role) => role === selectedRole)
          : memberships.some((row) =>
              writerRoles.some((role) => role === row.role),
            ),
        partners: rows,
      });
    } catch (error) {
      logger.error("Failed to list contact partners", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
