/**
 * API Keys Repository - create / list / revoke the caller's own keys.
 * Every query is scoped by userId: one user can never see or revoke another's key.
 */

import "server-only";

import { and, count, desc, eq, isNull } from "drizzle-orm";
import { coreClientEnv } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type {
  ApiKeyDeleteResponseOutput,
  ApiKeyPatchResponseOutput,
} from "./[id]/definition";
import { buildApiUnlockUrl, getApiAccessPrices } from "./access";
import { API_KEY_MAX_ACTIVE } from "./constants";
import { userApiKeys } from "./db";
import type {
  ApiKeysGetResponseOutput,
  ApiKeysPostResponseOutput,
} from "./definition";
import { apiKeysEnv } from "./env";
import type { ApiKeysT } from "./i18n";
import { effectiveBurstLimit, generateApiKey, resetRateLimit } from "./keys";
import { isPaidUser } from "./paid";
import { spendPeriodResetsAt, spentThisPeriod } from "./spend";

/** Public base URL of the OpenAI-compatible API, derived from the request. */
export function buildApiBaseUrl(
  request: Request | undefined,
  locale: CountryLanguage,
): string {
  return `${buildPublicOrigin(request)}/api/${locale}/v1`;
}

/** Public origin the caller reached us on (proxy-aware), app URL without one. */
export function buildPublicOrigin(request: Request | undefined): string {
  const forwardedHost = request?.headers.get("x-forwarded-host");
  const forwardedProto = request?.headers.get("x-forwarded-proto") ?? "https";
  return forwardedHost
    ? `${forwardedProto}://${forwardedHost}`
    : request
      ? new URL(request.url).origin
      : // CLI / MCP / in-process calls have no request: use the public app URL
        // so printed snippets stay copy-pasteable.
        coreClientEnv.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "");
}

export class ApiKeysRepository {
  static async list(
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    request: Request | undefined,
    t: ApiKeysT,
  ): Promise<ResponseType<ApiKeysGetResponseOutput>> {
    try {
      const rows = await db
        .select({
          id: userApiKeys.id,
          name: userApiKeys.name,
          keyPrefix: userApiKeys.keyPrefix,
          lastUsedAt: userApiKeys.lastUsedAt,
          createdAt: userApiKeys.createdAt,
          revokedAt: userApiKeys.revokedAt,
          rateLimitPerMinute: userApiKeys.rateLimitPerMinute,
          monthlySpendLimit: userApiKeys.monthlySpendLimit,
          spendPeriod: userApiKeys.spendPeriod,
          spendInPeriod: userApiKeys.spendInPeriod,
          spentTotal: userApiKeys.spentTotal,
        })
        .from(userApiKeys)
        .where(
          and(eq(userApiKeys.userId, user.id), isNull(userApiKeys.revokedAt)),
        )
        .orderBy(desc(userApiKeys.createdAt));
      const now = new Date();
      return success({
        baseUrl: buildApiBaseUrl(request, locale),
        isPaid: await isPaidUser(user.id),
        spendResetsAt: spendPeriodResetsAt(now),
        keys: rows.map(({ spendPeriod, spendInPeriod, ...row }) => ({
          ...row,
          rateLimitPerMinute: effectiveBurstLimit(row.rateLimitPerMinute),
          spentThisMonth: spentThisPeriod({ spendPeriod, spendInPeriod }, now),
        })),
      });
    } catch (error) {
      logger.error("Failed to list API keys", parseError(error));
      return fail({
        message: t("errors.server.detail", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Creates a key. The plaintext is returned here and never again. */
  static async create(
    user: JwtPrivatePayloadType,
    name: string,
    monthlySpendLimit: number | null,
    locale: CountryLanguage,
    logger: EndpointLogger,
    request: Request | undefined,
    t: ApiKeysT,
  ): Promise<ResponseType<ApiKeysPostResponseOutput>> {
    try {
      // Keys are for paying accounts only (any plan or any credit purchase),
      // on every surface. /v1 also answers 402 for unpaid keys (gate.ts).
      if (!(await isPaidUser(user.id))) {
        return fail({
          message: t("create.errors.paidRequired", {
            subPrice: getApiAccessPrices(locale).subPrice,
            url: buildApiUnlockUrl(buildPublicOrigin(request), locale),
          }),
          errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        });
      }
      const [active] = await db
        .select({ n: count() })
        .from(userApiKeys)
        .where(
          and(eq(userApiKeys.userId, user.id), isNull(userApiKeys.revokedAt)),
        );
      if ((active?.n ?? 0) >= API_KEY_MAX_ACTIVE) {
        return fail({
          message: t("create.errors.limit", { max: API_KEY_MAX_ACTIVE }),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const generated = generateApiKey();
      const [row] = await db
        .insert(userApiKeys)
        .values({
          userId: user.id,
          name,
          keyPrefix: generated.keyPrefix,
          hashedKey: generated.hashedKey,
          rateLimitPerMinute: apiKeysEnv.API_KEY_BURST_LIMIT_PER_MINUTE,
          monthlySpendLimit,
        })
        .returning({ id: userApiKeys.id });
      if (!row) {
        return fail({
          message: t("errors.server.detail", { error: "insert" }),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      logger.info("API key created", {
        userId: user.id,
        keyId: row.id,
        monthlySpendLimit,
      });
      return success({
        key: generated.plaintext,
        id: row.id,
        keyPrefix: generated.keyPrefix,
      });
    } catch (error) {
      logger.error("Failed to create API key", parseError(error));
      return fail({
        message: t("errors.server.detail", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Sets (or with null, removes) a key's monthly spend cap. Only the owner
   * can; unknown, foreign or revoked ids are 404. Takes effect on the next
   * call: the gate reads the key row on every request.
   */
  static async setSpendLimit(
    user: JwtPrivatePayloadType,
    keyId: string,
    monthlySpendLimit: number | null,
    logger: EndpointLogger,
    t: ApiKeysT,
  ): Promise<ResponseType<ApiKeyPatchResponseOutput>> {
    try {
      const updated = await db
        .update(userApiKeys)
        .set({ monthlySpendLimit })
        .where(
          and(
            eq(userApiKeys.id, keyId),
            eq(userApiKeys.userId, user.id),
            isNull(userApiKeys.revokedAt),
          ),
        )
        .returning({ id: userApiKeys.id });
      if (updated.length === 0) {
        return fail({
          message: t("limit.errors.notFound.detail"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      logger.info("API key spend cap set", {
        userId: user.id,
        keyId,
        monthlySpendLimit,
      });
      return success({
        message:
          monthlySpendLimit === null
            ? t("limit.response.cleared")
            : t("limit.response.set"),
      });
    } catch (error) {
      logger.error("Failed to set API key spend cap", parseError(error));
      return fail({
        message: t("errors.server.detail", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Revokes (soft) a key. Only the owner can; unknown/foreign ids are 404. */
  static async revoke(
    user: JwtPrivatePayloadType,
    keyId: string,
    logger: EndpointLogger,
    t: ApiKeysT,
  ): Promise<ResponseType<ApiKeyDeleteResponseOutput>> {
    try {
      const revoked = await db
        .update(userApiKeys)
        .set({ revokedAt: new Date() })
        .where(
          and(
            eq(userApiKeys.id, keyId),
            eq(userApiKeys.userId, user.id),
            isNull(userApiKeys.revokedAt),
          ),
        )
        .returning({ id: userApiKeys.id });
      if (revoked.length === 0) {
        return fail({
          message: t("revoke.errors.notFound.detail"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      resetRateLimit(keyId);
      logger.info("API key revoked", { userId: user.id, keyId });
      return success({ message: t("revoke.response.message") });
    } catch (error) {
      logger.error("Failed to revoke API key", parseError(error));
      return fail({
        message: t("errors.server.detail", {
          error: parseError(error).message,
        }),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}
