/**
 * Company Member Invite Repository
 * Looks up user by email, adds them to the company. The answer is the same
 * whether or not the email has an account (no account enumeration).
 */

import { eq } from "drizzle-orm";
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

import { companyMembers, selectCompanyMemberSchema } from "../../../db";
import type { CompanyMemberRoleDB } from "../../../enum";
import { CompanyMemberRole } from "../../../enum";
import { CompanyAuthRepository } from "../../../repository";
import type { MemberInviteRequestOutput } from "./definition";
import { scopedTranslation } from "./i18n";

export class MemberInviteRepository {
  static async inviteMember(
    companyId: string,
    callerId: string,
    data: MemberInviteRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<
    ResponseType<{
      result: {
        email: string;
        role: (typeof CompanyMemberRoleDB)[number];
      };
    }>
  > {
    const { t } = scopedTranslation.scopedT(locale);
    const role = selectCompanyMemberSchema.shape.role.safeParse(data.role);
    if (!role.success) {
      return fail({
        message: t("post.errors.validation.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    try {
      return await CompanyAuthRepository.withMemberMutation(
        callerId,
        companyId,
        role.data === CompanyMemberRole.OWNER
          ? CompanyMemberRole.OWNER
          : CompanyMemberRole.ADMIN,
        logger,
        locale,
        async (tx, { ownerUserId }) => {
          // Find user by email
          const [targetUser] = await tx
            .select({ id: users.id })
            .from(users)
            .where(eq(users.email, data.email))
            .limit(1);

          // Unknown email: answer exactly like a successful invite.
          if (
            !targetUser ||
            (data.expectedUserId && targetUser.id !== data.expectedUserId)
          ) {
            return success({ result: { email: data.email, role: role.data } });
          }

          if (
            targetUser.id === ownerUserId &&
            role.data !== CompanyMemberRole.OWNER
          ) {
            return fail({
              message: t("post.errors.forbidden.title"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }

          const [member] = await tx
            .insert(companyMembers)
            .values({
              companyId,
              userId: targetUser.id,
              role: role.data,
              invitedByUserId: callerId,
            })
            .onConflictDoUpdate({
              target: [companyMembers.companyId, companyMembers.userId],
              set: {
                role: role.data,
                isActive: true,
                invitedByUserId: callerId,
                updatedAt: new Date(),
              },
              setWhere: eq(companyMembers.isActive, false),
            })
            .returning({
              id: companyMembers.id,
              userId: companyMembers.userId,
              role: companyMembers.role,
            });

          if (!member) {
            return fail({
              message: t("post.errors.conflict.title"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          return success({
            result: { email: data.email, role: member.role },
          });
        },
      );
    } catch (error) {
      logger.error("Error inviting company member", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
