/**
 * Lightweight WebSocket JWT and session verification.
 *
 * Kept separate from AuthRepository so the first authenticated WS handshake
 * does not synchronously evaluate lead provisioning, UserRepository, or
 * public-document modules on the WS proxy event loop.
 */
import "server-only";

import { and, eq, inArray } from "drizzle-orm";
import { jwtVerify } from "jose/jwt/verify";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import { repeatDatabaseCall } from "next-vibe/database/repeat-call";
import { scopedTranslation } from "next-vibe/identity/auth/i18n";
import { identityEnv } from "next-vibe/identity/env";
import { accountLeadOrder, userLeadLinks } from "next-vibe/identity/lead/db";

import type { CountryLanguage } from "../../core/i18n/core/config";
import type { EndpointLogger } from "../../logger/types";
import {
  filterUserPermissionRoles,
  UserRole,
  UserRoleDB,
  type UserRoleValue,
} from "../roles/enum";
import {
  checkSessionActivity,
  liveSessionCondition,
} from "../session/activity";
import { type Session, sessions } from "../session/db";
import { userRoles, users } from "../user/db";
import type { JwtPrivatePayloadType } from "./types";

type WsSessionActivity = Pick<Session, "id" | "kind" | "lastUsedAt">;
const wsSessionActivity = new WeakMap<
  JwtPrivatePayloadType,
  WsSessionActivity
>();

/** Register the session behind a ticket, which may have ended since issuance. */
export async function registerTicketSession(
  user: JwtPrivatePayloadType,
  sessionId: string,
): Promise<boolean> {
  const [session] = await db
    .select({
      id: sessions.id,
      kind: sessions.kind,
      lastUsedAt: sessions.lastUsedAt,
    })
    .from(sessions)
    .where(
      and(
        eq(sessions.id, sessionId),
        eq(sessions.userId, user.id),
        liveSessionCondition(new Date()),
      ),
    );
  if (!session) {
    return false;
  }
  if (session.kind === "interactive") {
    wsSessionActivity.set(user, session);
  }
  return true;
}

/** Called for an authorized subscription, never for a transport heartbeat. */
export async function recordWsSessionActivity(
  user: JwtPrivatePayloadType,
): Promise<boolean> {
  const session = wsSessionActivity.get(user);
  return !session || (await checkSessionActivity(session, true)) === "valid";
}

let cachedSecretKey: Uint8Array | null = null;

function getSecretKey(): Uint8Array {
  cachedSecretKey ??= new TextEncoder().encode(identityEnv.JWT_SECRET_KEY);
  return cachedSecretKey;
}

export async function verifyWsJwt(
  token: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<JwtPrivatePayloadType>> {
  try {
    const { payload } = await jwtVerify<JwtPrivatePayloadType>(
      token,
      getSecretKey(),
      { algorithms: ["HS256"] },
    );

    if (!payload.id || typeof payload.id !== "string") {
      logger.debug("Invalid JWT token payload structure");
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("errors.invalid_token_signature"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    if (!payload.leadId || typeof payload.leadId !== "string") {
      logger.debug("Invalid JWT token payload structure");
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("errors.invalid_token_signature"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    if (!payload.roles || !Array.isArray(payload.roles)) {
      logger.debug("Invalid JWT token payload structure");
      const { t } = scopedTranslation.scopedT(locale);
      return fail({
        message: t("errors.invalid_token_signature"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    return success({
      isPublic: false,
      id: payload.id,
      leadId: payload.leadId,
      roles: payload.roles,
    });
  } catch (error) {
    logger.debug("Error verifying JWT token", {
      error: parseError(error),
    });
    const { t } = scopedTranslation.scopedT(locale);
    return fail({
      message: t("errors.invalid_token_signature_detail", {
        error: parseError(error).message,
      }),
      errorType: ErrorResponseTypes.UNAUTHORIZED,
    });
  }
}

/**
 * Account gate for server-to-server query tokens (connectors, self-hub
 * sockets). Those JWTs are minted without a browser session row, so the
 * session lookup does not apply, but a deleted, deactivated or banned account
 * must not keep realtime access until its token expires.
 */
export async function checkWsAccountAccess(
  userId: string,
  logger: EndpointLogger,
): Promise<"active" | "inactive" | "unavailable"> {
  const startedAt = performance.now();
  try {
    const [userRow] = await db
      .select({ isBanned: users.isBanned, isActive: users.isActive })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);
    return userRow?.isActive && !userRow.isBanned ? "active" : "inactive";
  } catch (error) {
    logger.error("Error checking WS token account", {
      ...databaseFailureDiagnostics(
        error instanceof Error ? error : parseError(error),
      ),
      elapsedMs: Math.round(performance.now() - startedAt),
    });
    return "unavailable";
  }
}

export async function activeWsAccounts(
  userIds: string[],
): Promise<Set<string>> {
  const rows = await db
    .select({ id: users.id })
    .from(users)
    .where(
      and(
        inArray(users.id, userIds),
        eq(users.isActive, true),
        eq(users.isBanned, false),
      ),
    );
  return new Set(rows.map(({ id }) => id));
}

/** Which of these sessions still exist and have not expired. */
export async function liveWsSessions(
  sessionIds: string[],
): Promise<Set<string>> {
  if (sessionIds.length === 0) {
    return new Set();
  }
  const rows = await db
    .select({ id: sessions.id })
    .from(sessions)
    .where(
      and(inArray(sessions.id, sessionIds), liveSessionCondition(new Date())),
    );
  return new Set(rows.map(({ id }) => id));
}

/** The live session behind a token, for a socket opened with a ticket. */
export async function findWsSessionId(
  token: string,
  userId: string,
): Promise<string | undefined> {
  const [row] = await db
    .select({ id: sessions.id })
    .from(sessions)
    .where(
      and(
        eq(sessions.token, token),
        eq(sessions.userId, userId),
        liveSessionCondition(new Date()),
      ),
    )
    .limit(1);
  return row?.id;
}

/**
 * The session's account, plus its id so an open socket can be rechecked. Null
 * means no live session; "unavailable" means the lookup failed and says nothing
 * about the session, so the caller must not treat the person as a guest.
 */
export async function validateWsSession(
  token: string,
  userId: string,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<
  { user: JwtPrivatePayloadType; sessionId: string } | "unavailable" | null
> {
  try {
    // Account, session and canonical lead are small indexed lookups. Keep
    // them on one checkout so reconnects do not repeatedly join the request
    // pool queue, and read the account and session in the same snapshot.
    const accountLead = db
      .select({ leadId: userLeadLinks.leadId, userId: userLeadLinks.userId })
      .from(userLeadLinks)
      .where(eq(userLeadLinks.userId, userId))
      .orderBy(...accountLeadOrder)
      .limit(1)
      .as("account_lead");
    const liveSession = db
      .select({
        id: sessions.id,
        userId: sessions.userId,
        kind: sessions.kind,
        lastUsedAt: sessions.lastUsedAt,
      })
      .from(sessions)
      .where(
        and(
          eq(sessions.token, token),
          eq(sessions.userId, userId),
          liveSessionCondition(new Date()),
        ),
      )
      .limit(1)
      .as("live_session");
    const rows = await repeatDatabaseCall(
      "websocket session",
      () =>
        db
          .select({
            sessionId: liveSession.id,
            kind: liveSession.kind,
            lastUsedAt: liveSession.lastUsedAt,
            leadId: accountLead.leadId,
            role: userRoles.role,
          })
          .from(liveSession)
          .innerJoin(users, eq(users.id, liveSession.userId))
          .leftJoin(accountLead, eq(accountLead.userId, users.id))
          .leftJoin(userRoles, eq(userRoles.userId, users.id))
          .where(and(eq(users.isActive, true), eq(users.isBanned, false))),
      logger,
    );
    const session = rows[0];
    if (!session) {
      logger.debug("No live session for an active account", { userId });
      return null;
    }

    if (!session.leadId) {
      // Rare fallback: account has no linked lead yet; delegate provisioning.
      const { AuthRepository } = await import("./repository");
      const user = await AuthRepository.validateSession(
        token,
        userId,
        locale,
        logger,
        false,
      );
      if (!user) {
        return null;
      }
      if (session.kind === "interactive") {
        wsSessionActivity.set(user, {
          id: session.sessionId,
          kind: session.kind,
          lastUsedAt: session.lastUsedAt,
        });
      }
      return { user, sessionId: session.sessionId };
    }

    const allowedRoles: readonly UserRoleValue[] = UserRoleDB;
    const roles: UserRoleValue[] = [UserRole.CUSTOMER];
    for (const { role: candidate } of rows) {
      if (
        candidate &&
        allowedRoles.includes(candidate) &&
        !roles.includes(candidate)
      ) {
        roles.push(candidate);
      }
    }

    const user: JwtPrivatePayloadType = {
      isPublic: false,
      id: userId,
      leadId: session.leadId,
      roles: filterUserPermissionRoles(roles),
    };
    if (session.kind === "interactive") {
      wsSessionActivity.set(user, {
        id: session.sessionId,
        kind: session.kind,
        lastUsedAt: session.lastUsedAt,
      });
    }
    return { user, sessionId: session.sessionId };
  } catch (error) {
    logger.error(
      "Error validating user session",
      databaseFailureDiagnostics(
        error instanceof Error ? error : parseError(error),
      ),
    );
    return "unavailable";
  }
}
