/**
 * Project Create Repository
 * MEMBER and up open projects; the PROJECT dimension is created in the same
 * transaction when asked for.
 */

import "server-only";

import { eq } from "drizzle-orm";
import {
  type CountryLanguage,
  CurrenciesArr,
} from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";

import { projects } from "../../db";
import { ProjectBillingMode } from "../../enum";
import {
  projectsServerError,
  requireProjectsMember,
} from "../../shared/access";
import {
  ensureProjectDimension,
  prepareProjectValues,
  projectSummaryColumns,
} from "../shared/write";
import type {
  ProjectCreateRequestOutput,
  ProjectCreateResponseOutput,
} from "./definition";

export class ProjectCreateRepository {
  static async createProject(
    data: ProjectCreateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ProjectCreateResponseOutput>> {
    try {
      const member = await requireProjectsMember(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      return await db.transaction(async (tx) => {
        const prepared = await prepareProjectValues(
          tx,
          data.companyId,
          null,
          data,
          locale,
        );
        if (!prepared.success) {
          return prepared;
        }
        const values = prepared.data;
        const name = data.name.trim();
        const [company] = await tx
          .select({ currency: companies.currency })
          .from(companies)
          .where(eq(companies.id, data.companyId))
          .limit(1);
        const dimensionId = data.createDimension
          ? await ensureProjectDimension(
              tx,
              data.companyId,
              name,
              values.code ?? null,
              userId,
            )
          : null;
        const [created] = await tx
          .insert(projects)
          .values({
            ...values,
            companyId: data.companyId,
            name,
            billingMode:
              values.billingMode ?? ProjectBillingMode.TIME_AND_MATERIALS,
            currency: values.currency ?? currencyOf(company?.currency),
            dimensionId,
            createdByUserId: userId,
          })
          .returning(projectSummaryColumns);
        if (!created) {
          return projectsServerError(locale);
        }
        logger.info("Project created", {
          projectId: created.id,
          companyId: data.companyId,
        });
        return success({ project: created });
      });
    } catch (error) {
      logger.error("Failed to create project", parseError(error));
      return projectsServerError(locale);
    }
  }
}

function currencyOf(
  value: string | null | undefined,
): (typeof CurrenciesArr)[number] {
  return CurrenciesArr.find((currency) => currency === value) ?? "EUR";
}
