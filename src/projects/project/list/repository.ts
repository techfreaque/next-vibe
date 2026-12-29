/**
 * Project List Repository
 * Every member reads the list. Hours and money to invoice come from the
 * timesheets; voided invoices release their hours first.
 */

import "server-only";

import { and, asc, count, eq, ilike, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CustomFieldEntity } from "@/companies/custom-fields/enum";
import {
  customColumnsForList,
  customFieldFilterCondition,
} from "@/companies/custom-fields/repository";
import { contactPartners } from "@/contacts/db";
import { documentPage, documentSearchPattern } from "@/finance/document-list";
import { hrEmployees } from "@/hr/db";

import { projects } from "../../db";
import { ProjectsScope } from "../../enum";
import {
  canWriteProjects,
  linkedEmployeeId,
  numberOrNull,
  projectsServerError,
  resolveProjectsCompany,
} from "../../shared/access";
import {
  figuresFor,
  projectFigures,
  releaseVoidedEntries,
} from "../../shared/billing";
import { projectOverdue } from "../../shared/deadline";
import type {
  ProjectListRequestOutput,
  ProjectListResponseOutput,
} from "./definition";

export class ProjectListRepository {
  static async listProjects(
    data: ProjectListRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProjectListResponseOutput>> {
    try {
      const resolved = await resolveProjectsCompany(
        userId,
        data.companyId,
        logger,
        locale,
      );
      if (!resolved.success) {
        return resolved;
      }
      const member = resolved.data;
      if (!member) {
        return success({
          total: 0,
          ...documentPage(0, data.page, data.pageSize),
          selectedCompanyId: null,
          canWrite: false,
          customFields: [],
          projects: [],
        });
      }
      const companyId = member.companyId;
      await releaseVoidedEntries(db, companyId);
      const mine =
        data.scope === ProjectsScope.MINE
          ? await linkedEmployeeId(db, companyId, userId)
          : null;
      const pattern = data.search
        ? documentSearchPattern(data.search)
        : undefined;
      const customWhere = await customFieldFilterCondition(
        companyId,
        CustomFieldEntity.PROJECT,
        projects.id,
        data.customFilters,
      );
      const where = and(
        eq(projects.companyId, companyId),
        customWhere,
        data.onlyOverdue ? projectOverdue : undefined,
        data.scope === ProjectsScope.MINE
          ? mine
            ? or(
                eq(projects.managerEmployeeId, mine),
                eq(projects.createdByUserId, userId),
              )
            : eq(projects.createdByUserId, userId)
          : undefined,
        data.status ? eq(projects.status, data.status) : undefined,
        data.partnerId ? eq(projects.partnerId, data.partnerId) : undefined,
        data.managerEmployeeId
          ? eq(projects.managerEmployeeId, data.managerEmployeeId)
          : undefined,
        pattern
          ? or(
              ilike(projects.name, pattern),
              ilike(projects.code, pattern),
              ilike(contactPartners.name, pattern),
            )
          : undefined,
      );
      const [totalRow] = await db
        .select({ value: count() })
        .from(projects)
        .leftJoin(contactPartners, eq(contactPartners.id, projects.partnerId))
        .where(where);
      const total = totalRow?.value ?? 0;
      const pagination = documentPage(total, data.page, data.pageSize);
      const rows = await db
        .select({
          id: projects.id,
          name: projects.name,
          code: projects.code,
          status: projects.status,
          partnerId: projects.partnerId,
          partnerName: contactPartners.name,
          managerName: hrEmployees.name,
          billingMode: projects.billingMode,
          budgetHours: projects.budgetHours,
          currency: projects.currency,
          endDate: projects.endDate,
          overdue: projectOverdue,
        })
        .from(projects)
        .leftJoin(contactPartners, eq(contactPartners.id, projects.partnerId))
        .leftJoin(hrEmployees, eq(hrEmployees.id, projects.managerEmployeeId))
        .where(where)
        .orderBy(
          ...(data.onlyOverdue ? [asc(projects.endDate)] : []),
          asc(sql`lower(${projects.name})`),
          asc(projects.id),
        )
        .limit(data.pageSize)
        .offset((pagination.currentPage - 1) * data.pageSize);
      const figures = await projectFigures(
        db,
        companyId,
        rows.map((row) => row.id),
      );
      const custom = await customColumnsForList(
        companyId,
        CustomFieldEntity.PROJECT,
        rows.map((row) => row.id),
      );

      return success({
        total,
        ...pagination,
        selectedCompanyId: companyId,
        canWrite: canWriteProjects(member.role),
        customFields: custom.columns,
        projects: rows.map((row) => {
          const figure = figuresFor(figures, row.id);
          return {
            ...row,
            budgetHours: numberOrNull(row.budgetHours),
            hoursLogged: figure.hoursLogged,
            toInvoiceAmount: figure.toInvoiceAmount,
            custom: custom.valuesFor(row.id),
          };
        }),
      });
    } catch (error) {
      logger.error("Failed to list projects", parseError(error));
      return projectsServerError(locale);
    }
  }
}
