/**
 * Company Member Update Role Repository
 * Only OWNER can change member roles
 */

import { and, eq, ne } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companyMembers } from "../../../../db";
import type { CompanyMemberRoleDB } from "../../../../enum";
import { CompanyMemberRole } from "../../../../enum";
import { scopedTranslation } from "../../../../i18n";
import { CompanyAuthRepository } from "../../../../repository";
import type { UpdateRoleRequestOutput } from "./definition";

export class UpdateRoleRepository {
  static async updateRole(
    companyId: string,
    memberId: string,
    callerId: string,
    data: UpdateRoleRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<
    ResponseType<{
      result: { memberId: string; role: (typeof CompanyMemberRoleDB)[number] };
    }>
  > {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      return await CompanyAuthRepository.withMemberMutation(
        callerId,
        companyId,
        CompanyMemberRole.OWNER,
        logger,
        locale,
        async (tx, { caller, ownerUserId }) => {
          const targetScope = and(
            eq(companyMembers.id, memberId),
            eq(companyMembers.companyId, companyId),
            eq(companyMembers.isActive, true),
          );
          if (data.role !== CompanyMemberRole.OWNER) {
            const [target] = await tx
              .select({ userId: companyMembers.userId })
              .from(companyMembers)
              .where(targetScope);

            if (target?.userId === ownerUserId) {
              return fail({
                message: t("updateRole.patch.errors.conflict.title"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }

            if (memberId === caller.id) {
              const [otherOwner] = await tx
                .select({ id: companyMembers.id })
                .from(companyMembers)
                .where(
                  and(
                    eq(companyMembers.companyId, companyId),
                    ne(companyMembers.id, caller.id),
                    eq(companyMembers.role, CompanyMemberRole.OWNER),
                    eq(companyMembers.isActive, true),
                  ),
                )
                .limit(1);
              if (!otherOwner) {
                return fail({
                  message: t("updateRole.patch.errors.conflict.title"),
                  errorType: ErrorResponseTypes.CONFLICT,
                });
              }
            }
          }

          const [updated] = await tx
            .update(companyMembers)
            .set({ role: data.role, updatedAt: new Date() })
            .where(targetScope)
            .returning({
              id: companyMembers.id,
              role: companyMembers.role,
            });

          if (!updated) {
            return fail({
              message: t("updateRole.patch.errors.notFound.title"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          return success({
            result: { memberId: updated.id, role: updated.role },
          });
        },
      );
    } catch (error) {
      logger.error("Error updating member role", parseError(error));
      return fail({
        message: t("updateRole.patch.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
