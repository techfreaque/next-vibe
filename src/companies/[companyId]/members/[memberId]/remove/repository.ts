/**
 * Company Member Remove Repository
 * Removes a member while preserving the primary and last active owners.
 */

import { and, count, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companyMembers } from "../../../../db";
import {
  CompanyMemberRole,
  type CompanyMemberRoleValue,
} from "../../../../enum";
import { scopedTranslation } from "../../../../i18n";
import { CompanyAuthRepository } from "../../../../repository";
import { activeMemberScope, memberColumns } from "../shared/read";
import type { RemoveMemberResponseOutput } from "./definition";

export class RemoveMemberRepository {
  static async removeMember(
    companyId: string,
    memberId: string,
    callerId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
    expectedRole?: typeof CompanyMemberRoleValue,
  ): Promise<ResponseType<RemoveMemberResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      return await CompanyAuthRepository.withMemberMutation(
        callerId,
        companyId,
        CompanyMemberRole.ADMIN,
        logger,
        locale,
        async (tx, { caller, ownerUserId }) => {
          const targetScope = and(
            eq(companyMembers.id, memberId),
            activeMemberScope(companyId),
          );
          const { name, email, role, userId } = memberColumns;
          const [target] = await tx
            .select({ name, email, role, userId })
            .from(companyMembers)
            .innerJoin(users, eq(users.id, userId))
            .where(targetScope)
            .limit(1);

          if (!target) {
            return fail({
              message: t("removeMember.post.errors.notFound.title"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          if (expectedRole && target.role !== expectedRole) {
            return fail({
              message: t("removeMember.post.errors.unsavedChanges.title"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          if (
            target.role === CompanyMemberRole.OWNER &&
            caller.role !== CompanyMemberRole.OWNER
          ) {
            return fail({
              message: t("removeMember.post.errors.forbidden.title"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }

          if (target.role === CompanyMemberRole.OWNER) {
            const [ownerCount] = await tx
              .select({ cnt: count() })
              .from(companyMembers)
              .where(
                and(
                  eq(companyMembers.companyId, companyId),
                  eq(companyMembers.role, CompanyMemberRole.OWNER),
                  eq(companyMembers.isActive, true),
                ),
              );

            if ((ownerCount?.cnt ?? 0) <= 1) {
              return fail({
                message: t("removeMember.post.errors.conflict.title"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }
          }

          if (target.userId === ownerUserId) {
            return fail({
              message: t("removeMember.post.errors.forbidden.title"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }

          await tx
            .update(companyMembers)
            .set({ isActive: false, updatedAt: new Date() })
            .where(targetScope);

          return success({
            removedMemberId: memberId,
            name: target.name,
            email: target.email,
            role: target.role,
          });
        },
      );
    } catch (error) {
      logger.error("Error removing company member", parseError(error));
      return fail({
        message: t("removeMember.post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
