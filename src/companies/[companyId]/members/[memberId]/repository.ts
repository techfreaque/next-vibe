import { and, eq } from "drizzle-orm";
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

import { companyMembers } from "../../../db";
import { CompanyAuthRepository } from "../../../repository";
import { scopedTranslation } from "../list/i18n";
import type { MemberGetResponseOutput } from "./definition";
import { activeMemberScope, memberColumns } from "./shared/read";

export async function getCompanyMember(
  companyId: string,
  memberId: string,
  actorId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<MemberGetResponseOutput>> {
  const { t } = scopedTranslation.scopedT(locale);
  const notFound = (): ReturnType<typeof fail> =>
    fail({
      message: t("record.notFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  const actor = await CompanyAuthRepository.requireMember(
    actorId,
    companyId,
    null,
    logger,
    locale,
  );
  if (!actor.success) {
    return actor.errorType === ErrorResponseTypes.FORBIDDEN
      ? notFound()
      : actor;
  }
  try {
    const { email, name, role, joinedAt } = memberColumns;
    const [member] = await db
      .select({ email, name, role, joinedAt })
      .from(companyMembers)
      .innerJoin(users, eq(companyMembers.userId, users.id))
      .where(and(activeMemberScope(companyId), eq(companyMembers.id, memberId)))
      .limit(1);
    return member ? success(member) : notFound();
  } catch (error) {
    logger.error("Error reading company member", parseError(error));
    return fail({
      message: t("get.errors.server.title"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}
