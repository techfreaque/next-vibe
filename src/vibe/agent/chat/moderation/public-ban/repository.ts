import "server-only";

import {
  and,
  arrayContains,
  desc,
  eq,
  gt,
  isNull,
  or,
  type SQL,
} from "drizzle-orm";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isAgentPlatform, type Platform } from "next-vibe/platforms/platforms";

import { readLinkedPoolAccountIds } from "@/credits/anti-farming/related-pool";
import { findAliasAccounts } from "@/user/public/signup/email-guard";

import { chatPublicBans } from "./db";
import type {
  PublicBanCreateInput,
  PublicBanHistory,
  PublicBanResult,
} from "./definition";
import { PublicBanActor, type PublicBanReasonValue } from "./enum";
import type { PublicBanT } from "./i18n";
import { revokePublicFolderSubscriptions } from "./revocation";

export class PublicBanRepository {
  private static isActive(now: Date): SQL | undefined {
    return and(
      isNull(chatPublicBans.liftedAt),
      or(isNull(chatPublicBans.until), gt(chatPublicBans.until, now)),
    );
  }

  static async activeReason(
    accountId: string,
    logger: EndpointLogger,
    t: PublicBanT,
  ): Promise<ResponseType<typeof PublicBanReasonValue | null>> {
    try {
      const [ban] = await db
        .select({ reason: chatPublicBans.reason })
        .from(chatPublicBans)
        .where(
          and(
            arrayContains(chatPublicBans.accountIds, [accountId]),
            this.isActive(new Date()),
          ),
        )
        .orderBy(desc(chatPublicBans.bannedAt), desc(chatPublicBans.id))
        .limit(1);
      return success(ban?.reason ?? null);
    } catch (error) {
      return this.databaseFailure(
        error instanceof Error ? error : undefined,
        logger,
        t,
      );
    }
  }

  static async history(
    accountId: string,
    logger: EndpointLogger,
    t: PublicBanT,
  ): Promise<ResponseType<PublicBanHistory>> {
    try {
      const bans = await db
        .select()
        .from(chatPublicBans)
        .where(arrayContains(chatPublicBans.accountIds, [accountId]))
        .orderBy(desc(chatPublicBans.bannedAt), desc(chatPublicBans.id));
      const now = new Date();
      return success({
        bans: bans.map((ban) => ({
          ...ban,
          active:
            ban.liftedAt === null && (ban.until === null || ban.until > now),
        })),
      });
    } catch (error) {
      return this.databaseFailure(
        error instanceof Error ? error : undefined,
        logger,
        t,
      );
    }
  }

  static async ban(
    data: PublicBanCreateInput,
    actor: JwtPrivatePayloadType,
    platform: Platform,
    logger: EndpointLogger,
    t: PublicBanT,
  ): Promise<ResponseType<PublicBanResult>> {
    try {
      const applied = await db.transaction(async (tx) => {
        const [account] = await tx
          .select({ email: users.email })
          .from(users)
          .where(eq(users.id, data.accountId))
          .for("no key update");
        if (!account) {
          return fail({
            message: t("errors.notFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }

        const now = new Date();
        if (data.until && !(data.until > now)) {
          return fail({
            message: t("errors.validation"),
            errorType: ErrorResponseTypes.INVALID_PARAMETER_ERROR,
          });
        }

        const accountIds = [data.accountId];
        if (data.includeLinkedAccounts) {
          const aliases = await findAliasAccounts(
            account.email,
            data.accountId,
            tx,
          );
          const poolAccounts = await readLinkedPoolAccountIds(
            data.accountId,
            tx,
          );
          accountIds.push(...aliases.map(({ id }) => id), ...poolAccounts);
        }
        const targets = [...new Set(accountIds)].toSorted();
        const [existing] = await tx
          .select({ id: chatPublicBans.id })
          .from(chatPublicBans)
          .where(
            and(
              eq(chatPublicBans.subjectId, data.accountId),
              eq(chatPublicBans.reason, data.reason),
              eq(chatPublicBans.note, data.note),
              eq(chatPublicBans.accountIds, targets),
              data.until
                ? eq(chatPublicBans.until, data.until)
                : isNull(chatPublicBans.until),
              this.isActive(now),
            ),
          )
          .limit(1);
        if (existing) {
          return success({ id: existing.id, revoke: [] });
        }

        const [ban] = await tx
          .insert(chatPublicBans)
          .values({
            subjectId: data.accountId,
            accountIds: targets,
            reason: data.reason,
            note: data.note,
            until: data.until,
            bannedAt: now,
            bannedById: actor.id,
            bannedByRole: isAgentPlatform(platform)
              ? PublicBanActor.AI_MODERATOR
              : PublicBanActor.ADMIN,
          })
          .returning({ id: chatPublicBans.id });
        return ban
          ? success({ id: ban.id, revoke: targets })
          : fail({
              message: t("errors.server"),
              errorType: ErrorResponseTypes.DATABASE_ERROR,
            });
      });
      if (!applied.success) {
        return applied;
      }
      if (applied.data.revoke.length > 0) {
        revokePublicFolderSubscriptions(applied.data.revoke, actor, logger);
      }
      return success({ id: applied.data.id });
    } catch (error) {
      return this.databaseFailure(
        error instanceof Error ? error : undefined,
        logger,
        t,
      );
    }
  }

  static async lift(
    banId: string,
    actorId: string,
    platform: Platform,
    logger: EndpointLogger,
    t: PublicBanT,
  ): Promise<ResponseType<PublicBanResult>> {
    try {
      const [updated] = await db
        .update(chatPublicBans)
        .set({
          liftedAt: new Date(),
          liftedById: actorId,
          liftedByRole: isAgentPlatform(platform)
            ? PublicBanActor.AI_MODERATOR
            : PublicBanActor.ADMIN,
        })
        .where(
          and(eq(chatPublicBans.id, banId), isNull(chatPublicBans.liftedAt)),
        )
        .returning({ id: chatPublicBans.id });
      if (updated) {
        return success(updated);
      }
      const [existing] = await db
        .select({ id: chatPublicBans.id })
        .from(chatPublicBans)
        .where(eq(chatPublicBans.id, banId));
      return existing
        ? success(existing)
        : fail({
            message: t("errors.notFound"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
    } catch (error) {
      return this.databaseFailure(
        error instanceof Error ? error : undefined,
        logger,
        t,
      );
    }
  }

  private static databaseFailure(
    error: Error | undefined,
    logger: EndpointLogger,
    t: PublicBanT,
  ): ErrorResponseType {
    logger.error(
      "Public-folder moderation database operation failed",
      parseError(error),
    );
    return fail({
      message: t("errors.server"),
      errorType: ErrorResponseTypes.DATABASE_ERROR,
    });
  }
}
