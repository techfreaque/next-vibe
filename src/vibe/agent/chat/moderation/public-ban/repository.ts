import "server-only";

import {
  and,
  arrayContains,
  desc,
  eq,
  gt,
  inArray,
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
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { userRoles, users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isAgentPlatform, type Platform } from "next-vibe/platforms/platforms";

import {
  readLinkedPoolAccountIds,
  readPoolLinkedAccountIds,
} from "@/credits/anti-farming/related-pool";
import { findAliasAccounts } from "@/user/public/signup/email-guard";
import { normalizeEmailForUniqueness } from "@/user/public/signup/email-identity";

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

  /**
   * Active bans that reach this account only through its link to the banned
   * one: a ban with linked accounts also covers accounts created later on the
   * same inbox or in the same confirmed pool. Admins stay out, they moderate.
   */
  private static async linkedBanIds(
    accountId: string,
    bans: { id: string; subjectId: string; bannedAt: Date }[],
  ): Promise<Set<string>> {
    if (bans.length === 0) {
      return new Set();
    }
    const [admin] = await db
      .select({ id: userRoles.id })
      .from(userRoles)
      .where(
        and(
          eq(userRoles.userId, accountId),
          eq(userRoles.role, UserPermissionRole.ADMIN),
        ),
      )
      .limit(1);
    if (admin) {
      return new Set();
    }
    const subjectIds = [...new Set(bans.map(({ subjectId }) => subjectId))];
    const accounts = await db
      .select({ id: users.id, email: users.email })
      .from(users)
      .where(inArray(users.id, [accountId, ...subjectIds]));
    const inbox = new Map(
      accounts.map(({ id, email }) => [id, normalizeEmailForUniqueness(email)]),
    );
    const ownInbox = inbox.get(accountId);
    const linked = new Set(
      subjectIds.filter((id) => ownInbox && inbox.get(id) === ownInbox),
    );
    const since = new Date(
      Math.min(...bans.map(({ bannedAt }) => bannedAt.getTime())),
    );
    for (const id of await readPoolLinkedAccountIds(
      accountId,
      subjectIds.filter((subjectId) => !linked.has(subjectId)),
      since,
    )) {
      linked.add(id);
    }
    return new Set(
      bans.filter(({ subjectId }) => linked.has(subjectId)).map(({ id }) => id),
    );
  }

  static async activeReason(
    accountId: string,
    logger: EndpointLogger,
    t: PublicBanT,
  ): Promise<ResponseType<typeof PublicBanReasonValue | null>> {
    try {
      const bans = await db
        .select({
          id: chatPublicBans.id,
          subjectId: chatPublicBans.subjectId,
          accountIds: chatPublicBans.accountIds,
          reason: chatPublicBans.reason,
          bannedAt: chatPublicBans.bannedAt,
        })
        .from(chatPublicBans)
        .where(
          and(
            or(
              arrayContains(chatPublicBans.accountIds, [accountId]),
              eq(chatPublicBans.includeLinkedAccounts, true),
            ),
            this.isActive(new Date()),
          ),
        )
        .orderBy(desc(chatPublicBans.bannedAt), desc(chatPublicBans.id));
      const direct = bans.find((ban) => ban.accountIds.includes(accountId));
      if (direct) {
        return success(direct.reason);
      }
      const linked = await this.linkedBanIds(accountId, bans);
      return success(bans.find(({ id }) => linked.has(id))?.reason ?? null);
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
      const linked = await this.linkedBanIds(
        accountId,
        await db
          .select({
            id: chatPublicBans.id,
            subjectId: chatPublicBans.subjectId,
            bannedAt: chatPublicBans.bannedAt,
          })
          .from(chatPublicBans)
          .where(
            and(
              eq(chatPublicBans.includeLinkedAccounts, true),
              this.isActive(new Date()),
            ),
          ),
      );
      const bans = await db
        .select()
        .from(chatPublicBans)
        .where(
          or(
            arrayContains(chatPublicBans.accountIds, [accountId]),
            inArray(chatPublicBans.id, [...linked]),
          ),
        )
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
              eq(
                chatPublicBans.includeLinkedAccounts,
                data.includeLinkedAccounts === true,
              ),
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
            includeLinkedAccounts: data.includeLinkedAccounts === true,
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
