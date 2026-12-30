import { and, asc, count, eq, ilike, or } from "drizzle-orm";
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
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companyMembers } from "../../../db";
import { CompanyAuthRepository } from "../../../repository";
import { activeMemberScope, memberColumns } from "../[memberId]/shared/read";
import type {
  MembersListGetRequestOutput,
  MembersListGetResponseOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class MembersListRepository {
  static async listMembers(
    companyId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
    data: MembersListGetRequestOutput = {},
  ): Promise<ResponseType<MembersListGetResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const authResult = await CompanyAuthRepository.requireMember(
      userId,
      companyId,
      null,
      logger,
      locale,
    );
    if (!authResult.success) {
      return authResult;
    }

    try {
      const search = data.search?.trim().replaceAll(/[\\%_]/gu, "\\$&");
      const pattern = search ? `%${search}%` : undefined;
      const where = and(
        activeMemberScope(companyId),
        data.userId ? eq(companyMembers.userId, data.userId) : undefined,
        pattern
          ? or(ilike(users.publicName, pattern), ilike(users.email, pattern))
          : undefined,
      );
      const query = db
        .select({ ...memberColumns, companyId: companyMembers.companyId })
        .from(companyMembers)
        .innerJoin(users, eq(companyMembers.userId, users.id))
        .where(where)
        .orderBy(
          asc(users.publicName),
          asc(users.email),
          asc(companyMembers.id),
        );
      const pageSize = data.pageSize;
      // Existing assignee pickers still read the complete team when no page is requested.
      if (pageSize === undefined) {
        const members = await query;
        return success({
          members,
          total: members.length,
          pageSizeApplied: Math.max(1, members.length),
        });
      }
      const [members, [totals]] = await Promise.all([
        query.limit(pageSize).offset(((data.page ?? 1) - 1) * pageSize),
        db
          .select({ total: count() })
          .from(companyMembers)
          .innerJoin(users, eq(companyMembers.userId, users.id))
          .where(where),
      ]);
      return success({
        members,
        total: totals?.total ?? 0,
        pageSizeApplied: pageSize,
      });
    } catch (error) {
      logger.error("Error listing company members", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
